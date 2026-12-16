import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, defer } from 'rxjs';
import { finalize, shareReplay, tap, timeout, map } from 'rxjs/operators';

export interface DatiOrariQuota {
  time: string[];
  [campo: string]: any;
}

export interface RispostaOpenMeteo {
  latitude?: number;
  longitude?: number;
  elevation?: number;
  hourly?: DatiOrariQuota;
  error?: boolean;
  reason?: string;
}

export interface LivelloQuota {
  pressione: number;
  quota: number | null;
  temperatura: number | null;
  rugiada: number | null;
  umidita: number | null;
  vento: number | null;
  direzione: number | null;
}

export const PRESSIONI_PROFILO = [1000, 975, 950, 925, 900, 850, 800, 700, 600, 500, 400, 300, 250, 200, 150, 100];
export const CAMPOLI_PROFILO = {latitudine: 41.735, longitudine: 13.684};
export const URL_PROFILO = 'https://api.open-meteo.com/v1/forecast';

export function parametriProfilo(latitudine: number, longitudine: number): HttpParams {
  const campi = PRESSIONI_PROFILO.flatMap(p => ['temperature', 'dew_point', 'relative_humidity', 'wind_speed', 'wind_direction', 'geopotential_height'].map(c => `${c}_${p}hPa`));
  return new HttpParams().set('latitude', String(latitudine)).set('longitude', String(longitudine))
    .set('hourly', campi.join(',')).set('timezone', 'Europe/Rome').set('temperature_unit', 'celsius')
    .set('wind_speed_unit', 'kmh').set('past_hours', '12').set('forecast_hours', '72');
}

const mcRomeHourFormatterV49 = new Intl.DateTimeFormat(
      'sv-SE',
      {
        timeZone: 'Europe/Rome',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        hourCycle: 'h23'
      }
    );

export function trovaOraCorrente(
    date: string[], adesso = new Date()
  ): number {


    const parti = mcRomeHourFormatterV49.formatToParts(adesso);

    const leggi = (tipo: string): string =>
      parti.find(p => p.type === tipo)?.value || '';

    const adessoLocale =
      leggi('year') + '-' +
      leggi('month') + '-' +
      leggi('day') + 'T' +
      leggi('hour') + ':00';

    let migliore = -1;

    for (let i = 0; i < date.length; i++) {
      if (date[i] <= adessoLocale) {
        migliore = i;
      } else {
        break;
      }
    }

    return migliore;
  }

export function valoreProfilo(
    risposta: RispostaOpenMeteo,
    campo: string,
    indice: number
  ): number | null {
    const valori =
      risposta?.hourly?.[campo];

    if (!Array.isArray(valori)) {
      return null;
    }

    const valore = valori[indice];

    if (
      typeof valore !== 'number' ||
      !Number.isFinite(valore)
    ) {
      return null;
    }

    return valore;
  }

export function livelliProfilo(risposta: RispostaOpenMeteo, indice: number): LivelloQuota[] {
    return PRESSIONI_PROFILO.map(pressione => {
      const suffisso = pressione + 'hPa';

      return {
        pressione: pressione,
        quota: valoreProfilo(risposta,
          'geopotential_height_' + suffisso,
          indice
        ),
        temperatura: valoreProfilo(risposta,
          'temperature_' + suffisso,
          indice
        ),
        rugiada: valoreProfilo(risposta,
          'dew_point_' + suffisso,
          indice
        ),
        umidita: valoreProfilo(risposta,
          'relative_humidity_' + suffisso,
          indice
        ),
        vento: valoreProfilo(risposta,
          'wind_speed_' + suffisso,
          indice
        ),
        direzione: valoreProfilo(risposta,
          'wind_direction_' + suffisso,
          indice
        )
      };
    });

}
export function statisticheProfilo(livelli: LivelloQuota[]) {
    const validi = livelli
      .filter(
        l =>
          l.quota !== null &&
          l.temperatura !== null
      )
      .sort(
        (a, b) => (a.quota as number) -
          (b.quota as number)
      );

    let zeroTermico: number | null = null;
    let temperaturaMinima: number | null = null;
    let temperaturaMassima: number | null = null;

    if (!validi.length) {
      return {zeroTermico, temperaturaMinima, temperaturaMassima};
    }

    const temperature = validi.map(
      l => l.temperatura as number
    );

    temperaturaMinima =
      Math.min(...temperature);

    temperaturaMassima =
      Math.max(...temperature);

    // Primo passaggio da temperatura positiva
    // a temperatura nulla o negativa.
    // Non viene estrapolato sotto il livello
    // di pressione più basso disponibile.
    for (let i = 0; i < validi.length - 1; i++) {
      const a = validi[i];
      const b = validi[i + 1];

      const ta = a.temperatura as number;
      const tb = b.temperatura as number;
      const za = a.quota as number;
      const zb = b.quota as number;

      if (ta === 0) {
        zeroTermico = za;
        break;
      }

      if (ta > 0 && tb <= 0) {
        const frazione = ta / (ta - tb);

        zeroTermico =
          za + (zb - za) * frazione;
        break;
      }
    }
    return {zeroTermico, temperaturaMinima, temperaturaMassima};
}

@Injectable({providedIn: 'root'})
export class ProfiloAtmosfericoService {
  private readonly http = inject(HttpClient);
  private readonly cache = new Map<string, {risposta: RispostaOpenMeteo; acquisito: number}>();
  private readonly inCorso = new Map<string, Observable<RispostaOpenMeteo>>();
  carica(lat: number, lon: number): Observable<RispostaOpenMeteo> {
    const params = parametriProfilo(lat, lon);
    const key = params.toString();
    return defer(() => {
      const attiva = this.inCorso.get(key);
      if (attiva) return attiva;
      const precedente = this.cache.get(key);
      if (precedente && Date.now() - precedente.acquisito < 30 * 60000) return of(precedente.risposta);
      const richiesta = this.http.get<RispostaOpenMeteo>(URL_PROFILO, {params}).pipe(
        timeout(25000),
        map(r => {
          if (r.error || !Array.isArray(r.hourly?.time) || !r.hourly!.time.length) throw new Error('Profilo Open-Meteo non valido');
          return r;
        }),
        tap(r => this.cache.set(key, {risposta: r, acquisito: Date.now()})),
        finalize(() => this.inCorso.delete(key)),
        shareReplay({bufferSize: 1, refCount: false})
      );
      this.inCorso.set(key, richiesta);
      return richiesta;
    });
  }
  acquisito(lat: number, lon: number): number | undefined {
    return this.cache.get(parametriProfilo(lat, lon).toString())?.acquisito;
  }
}
