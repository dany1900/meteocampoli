import { ProfiloAtmosfericoService, CAMPOLI_PROFILO, trovaOraCorrente, livelliProfilo, statisticheProfilo } from '../../service/profilo-atmosferico.service';
import { map } from 'rxjs/operators';
import { inject as mcPeriodicInject, NgZone as McPeriodicZone } from '@angular/core';
import { mcPeriodicTimer } from '../../service/meteo-periodic';
import {
  Component,
  Injectable,
  OnInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule, isPlatformBrowser } from '@angular/common';

import { HttpClient } from '@angular/common/http';

import { Subject, EMPTY, of } from 'rxjs';

import {
  catchError,
  exhaustMap,
  takeUntil,
  timeout,
  shareReplay
} from 'rxjs/operators';

/* =====================================================
   MODELLO STAZIONE ECOWITT
   ===================================================== */

interface StazioneEcowitt {

  id: string;

  nome: string;

  quotaM: number;

  temperatura: string;

  minima: string;

  massima: string;

  dewPoint?: string;

  umidita: string;

  pioggia: string;

  rainRate: string;

  vento: string;

  direzioneVento: string;

  rafficaOggi: string;

  pressione: string;

  aggiornamento: string;

  timestamp: number | null;

  minutiRitardo: number | null;

  stato: 'online' | 'ritardo' | 'offline';

  orarioMinima: string | null;

  orarioMassima: string | null;

  orarioRaffica: string | null;

  storicoDisponibile: boolean;

  numeroTemperatureStorico: number;

  numeroRafficheStorico: number;

  estremiEcowitt: boolean;

  estremiUfficialiDisponibili?: boolean;

  numeroMinimeUfficiali?: number;

  numeroMassimeUfficiali?: number;

  fonteMinima?: string | null;

  fonteMassima?: string | null;

  fonteRaffica?: string | null;

  dataEstremi: string;

  fonteEstremi?: string;

  pluviometro?: string;

  errore?: string | null;

  erroreStorico?: string | null;

  erroreEstremiUfficiali?: string | null;

}

/* =====================================================
   RISPOSTA BACKEND
   ===================================================== */

interface EcowittResponse {

  success: boolean;

  versione?: string;

  fonte: string;

  aggiornamentoServer: string;

  stazioniConfigurate: number;

  stazioniConDati: number;

  stazioniConEstremiUfficiali?: number;

  stazioni: StazioneEcowitt[];

}

/* =====================================================
   STICKER ECOWITT - METEO CAMPOLI

   Grafica 10.16 - Radiosondaggio Pratica di Mare
   Dew Point
   Aggiornamento automatico ogni minuto
   ===================================================== */

interface RadiosondaggioSticker {
  id: string;
  dataUtc: string | null;
  fonte: string | null;
  p850: { temperatura: number | null; quota?: number | null; dataUtc?: string | null } | null;
  p500: { temperatura: number | null; quota?: number | null; dataUtc?: string | null } | null;
  zeroTermicoM?: number | null;
  zeroTermicoFonte?: string | null;
  pressioneStimata?: boolean;
  riferimentoUtc?: string | null;
  tipoRiferimento?: string;
  obsoleto?: boolean;
}

interface ProfiloCampoli {
  dataLocale: string;
  p850: { temperatura: number | null; quota: number | null };
  p500: { temperatura: number | null; quota: number | null };
  zeroTermicoM: number | null;
}
interface RispostaProfiloCampoli {
  status: 'ok' | 'stale' | 'unavailable';
  profilo: ProfiloCampoli | null;
}

// Una sola sottoscrizione condivisa da tutte le istanze dello sticker.
// Cache in memoria condivisa nella stessa applicazione, non tra visitatori.
@Injectable({ providedIn: 'root' })
export class ProfiloCampoliStickerService {
  private readonly profili = mcPeriodicInject(ProfiloAtmosfericoService);
  private readonly zone = mcPeriodicInject(McPeriodicZone);
  readonly dati$ = mcPeriodicTimer(this.zone, 0, 5 * 60000).pipe(
    exhaustMap(() => this.profili.carica(CAMPOLI_PROFILO.latitudine, CAMPOLI_PROFILO.longitudine).pipe(
      map(r => {
        const ore = r.hourly!.time;
        const indice = trovaOraCorrente(ore);
        if (indice < 0) return null;
        const livelli = livelliProfilo(r, indice);
        const p850 = livelli.find(l => l.pressione === 850)!;
        const p500 = livelli.find(l => l.pressione === 500)!;
        const profilo: ProfiloCampoli = {dataLocale: ore[indice], p850, p500, zeroTermicoM: statisticheProfilo(livelli).zeroTermico};
        return {status: 'ok', profilo} as RispostaProfiloCampoli;
      }), catchError(() => of(null)))),
    shareReplay({ bufferSize: 1, refCount: true })
  );
}

@Component({
    selector: 'app-sticker-ecowitt',
    templateUrl: './sticker-ecowitt.component.html',
    styleUrls: ['./sticker-ecowitt.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [CommonModule]
})
export class StickerEcowittComponent
  implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);
  private readonly profiloCampoliService = mcPeriodicInject(ProfiloCampoliStickerService);


  /* ===============================================
     CONFIGURAZIONE
     =============================================== */

  private readonly apiUrl =
    'https://meteocampoli.altervista.org/assets/php/ecowitt.php';

  private readonly refreshInterval = 60000;
  private readonly mcDateFormatterV49 = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'
  });

  private readonly destroy$ = new Subject<void>();

  /* ===============================================
     DATI
     =============================================== */

  stazioni: StazioneEcowitt[] = [];
  radiosondaggio: RadiosondaggioSticker | null = null;
  erroreRadiosondaggio = false;
  demoRadiosondaggio = false;
  profiloCampoli: ProfiloCampoli | null = null;
  statoProfiloCampoli = 'Caricamento';

  loading = true;

  errore = false;

  messaggioErrore = '';

  ultimoAggiornamentoServer = '';

  /* ===============================================
     COSTRUTTORE
     =============================================== */

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  /* ===============================================
     INIZIALIZZAZIONE
     =============================================== */

  ngOnInit(): void {

    // I dati live e i timer partono solo nel browser.
    if (!isPlatformBrowser(this.platformId)) {
      this.loading = false;
      return;
    }

    this.avviaAggiornamentoAutomatico();
    this.avviaRadiosondaggio();
    this.avviaProfiloCampoli();

  }

  /* ===============================================
     AGGIORNAMENTO AUTOMATICO
     =============================================== */

  private avviaRadiosondaggio(): void {
    this.demoRadiosondaggio = false; // Unica cache anche in sviluppo.

    mcPeriodicTimer(this.mcPeriodicZone, 0, 60 * 1000).pipe(
      exhaustMap(() => this.http.get<{ stazioni: RadiosondaggioSticker[] }>(
        '/assets/php/radiosondaggi-sintesi.php'
      ).pipe(
        timeout(15000),
        catchError(() => {
          this.erroreRadiosondaggio = true;
          this.radiosondaggio = null;
          this.mcCdr.markForCheck();
          return EMPTY;
        })
      )),
      takeUntil(this.destroy$)
    ).subscribe(response => {
      const dato = response && Array.isArray(response.stazioni)
        ? response.stazioni.find(s => String(s.id) === '16245') : undefined;
      this.erroreRadiosondaggio = !dato || !dato.dataUtc;
      if (dato && dato.dataUtc && Number.isFinite(Date.parse(dato.dataUtc))) {
        this.radiosondaggio = dato;
      } else {
        this.radiosondaggio = null;
        this.erroreRadiosondaggio = true;
      }
      this.mcCdr.markForCheck();
    });
  }

  private avviaProfiloCampoli(): void {
    this.profiloCampoliService.dati$.pipe(takeUntil(this.destroy$)).subscribe(r => {
      if (r?.profilo && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(r.profilo.dataLocale)) {
        this.profiloCampoli = r.profilo;
      }
      this.statoProfiloCampoli = r?.status === 'ok' && r.profilo ? '' :
        this.profiloCampoli ? 'Dato precedente' : 'Non disponibile';
      this.mcCdr.markForCheck();
    });
  }

  quotaProfilo(livello: 'p850' | 'p500', modello = false): string {
    const p = modello ? this.profiloCampoli : this.radiosondaggio;
    const v = this.valoreNumerico(p?.[livello]?.quota);
    return v === null ? 'N/D' : Math.round(v) + ' m';
  }

  temperaturaModello(livello: 'p850' | 'p500'): string {
    const v = this.valoreNumerico(this.profiloCampoli?.[livello]?.temperatura);
    return v === null ? 'N/D' : this.formattaTemperatura(v) + '°';
  }

  positivaModello(livello: 'p850' | 'p500'): boolean {
    return (this.profiloCampoli?.[livello]?.temperatura ?? 0) > 0;
  }

  zeroModello(): string {
    const v = this.valoreNumerico(this.profiloCampoli?.zeroTermicoM);
    return v === null ? 'N/D' : Math.round(v) + ' m';
  }

  orarioModello(): string {
    const d = this.profiloCampoli?.dataLocale;
    return d ? d.slice(8, 10) + '/' + d.slice(5, 7) + ' · ' + d.slice(11, 16) : 'N/D';
  }

  mostraRadiosondaggio(s: StazioneEcowitt): boolean {
    return s.id === 'treo' || s.id === 'prato';
  }

  temperaturaQuota(livello: 'p850' | 'p500'): string {
    const valore = this.valoreNumerico(this.radiosondaggio?.[livello]?.temperatura);
    return valore === null ? 'N/D' : this.formattaTemperatura(valore) + '°';
  }

  positivaQuota(livello: 'p850' | 'p500'): boolean {
    const valore = this.valoreNumerico(this.radiosondaggio?.[livello]?.temperatura);
    return valore !== null && valore > 0;
  }

  altezza850(): string {
    const valore = this.valoreNumerico(this.radiosondaggio?.p850?.quota);
    return valore === null ? 'N/D' : Math.round(valore) + 'm';
  }

  zeroQuota(): string {
    const valore = this.valoreNumerico(this.radiosondaggio?.zeroTermicoM);
    return valore === null ? 'N/D' : Math.round(valore) + 'm';
  }

  radiosondaggioPrecedente(): boolean {
    if (this.demoRadiosondaggio) return false;
    const data = this.radiosondaggio?.dataUtc;
    return !!data && (!!this.radiosondaggio?.obsoleto ||
      Date.now() - Date.parse(data) > 18 * 3600000);
  }

  riferimentoRadiosondaggio(): string | null {
    const parse = (v?: string | null): number | null => {
      if (!v) return null;
      const ms = Date.parse(v);
      return Number.isFinite(ms) ? ms : null;
    };
    const r = this.radiosondaggio;
    if (!r) return null;
    if (r.fonte === 'University of Wyoming' || r.fonte === 'NOAA IGRA 2.2') {
      return parse(r.dataUtc) !== null ? r.dataUtc : null;
    }
    if (parse(r.riferimentoUtc) !== null) return r.riferimentoUtc!;
    const a = parse(this.radiosondaggio?.p850?.dataUtc);
    const b = parse(this.radiosondaggio?.p500?.dataUtc);
    const ciclo = parse(this.radiosondaggio?.dataUtc);
    const ms = a !== null && b !== null && b >= a && b - a <= 2 * 3600000
      ? (a + b) / 2 : ciclo !== null ? ciclo : b !== null ? b : a;
    return ms === null ? null : new Date(ms).toISOString();
  }

  orarioRadiosondaggio(): string {
    const riferimento = this.riferimentoRadiosondaggio();
    if (!riferimento) return 'N/D';
    const data = new Date(riferimento);
    if (!Number.isFinite(data.getTime())) return 'N/D';
    const parti = new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(data);
    const leggi = (tipo: string) => parti.find(p => p.type === tipo)?.value || '';
    return leggi('day') + '/' + leggi('month') + ' · ' + leggi('hour') + ':' + leggi('minute');
  }

  radiosondaggioStimato(): boolean {
    return !!this.radiosondaggio?.pressioneStimata;
  }

  tooltipRadiosondaggio(): string {
    const r = this.radiosondaggio;
    if (!r || !r.dataUtc) return 'Radiosondaggio Pratica di Mare non disponibile';
    return 'Radiosondaggio Pratica di Mare · riferimento ' + this.orarioRadiosondaggio() + ' IT · ' +
      (r.fonte || 'Fonte N/D') + ' · ' +
      (r.fonte === 'University of Wyoming' || r.fonte === 'NOAA IGRA 2.2'
        ? 'Ciclo nominale d\'archivio'
        : (r.riferimentoUtc && Number.isFinite(Date.parse(r.riferimentoUtc))
          ? (r.tipoRiferimento || 'Media passaggi') : 'Orario di riferimento')) + (r.pressioneStimata ? ' · livelli di pressione stimati' : '') +
      (r.zeroTermicoFonte ? ' · Zero termico: ' + r.zeroTermicoFonte : '') +
      (this.radiosondaggioPrecedente() ? ' · Dato precedente' : '') +
      (this.erroreRadiosondaggio ? ' · Ultimo aggiornamento non riuscito' : '');
  }

  private avviaAggiornamentoAutomatico(): void {

    mcPeriodicTimer(this.mcPeriodicZone, 0, this.refreshInterval)

      .pipe(

        exhaustMap(() =>

          this.http

            .get<EcowittResponse>(this.apiUrl)

            .pipe(

              timeout(55000),

              catchError(error => {

                this.gestisciErrore(error);
                this.mcCdr.markForCheck();

                return EMPTY;

              })

            )

        ),

        takeUntil(this.destroy$)

      )

      .subscribe(response => {

        this.gestisciRisposta(response);
        this.mcCdr.markForCheck();

      });

  }

  /* ===============================================
     CONVERSIONE VALORI METEO
     =============================================== */

  private valoreNumerico(
    valore: string | number | null | undefined
  ): number | null {

    if (
      valore === null ||
      valore === undefined ||
      String(valore).trim() === '' ||
      String(valore).trim() === '--'
    ) {

      return null;

    }

    const numero = Number(

      String(valore)

        .trim()

        .replace(',', '.')

        .replace(/°C|°|%/g, '')

    );

    return Number.isFinite(numero)

      ? numero

      : null;

  }

  /* ===============================================
     FORMATTAZIONE TEMPERATURA
     =============================================== */

  private formattaTemperatura(
    valore: number
  ): string {

    if (!Number.isFinite(valore)) {

      return '--';

    }

    const arrotondato =
      Math.round(valore * 10) / 10;

    const testo = arrotondato

      .toFixed(1)

      .replace('.', ',');

    return arrotondato > 0

      ? '+' + testo

      : testo;

  }

  /* ===============================================
     DEW POINT - PUNTO DI RUGIADA

     Priorita:
     1. Valore originale Ecowitt, se disponibile
     2. Calcolo con formula di Magnus

     Temperatura in Celsius
     Umidita relativa in percentuale
     =============================================== */

  dewPoint(
    stazione: StazioneEcowitt
  ): string {

    // Valore ufficiale dal backend, se disponibile.

    const dewPointOriginale = this.valoreNumerico(

      stazione.dewPoint

    );

    if (dewPointOriginale !== null) {

      return this.formattaTemperatura(

        dewPointOriginale

      );

    }

    // Fallback: calcolo del punto di rugiada.

    const temperatura = this.valoreNumerico(

      stazione.temperatura

    );

    const umidita = this.valoreNumerico(

      stazione.umidita

    );

    if (

      temperatura === null ||

      umidita === null ||

      umidita <= 0 ||

      umidita > 100 ||

      temperatura < -80 ||

      temperatura > 80

    ) {

      return '--';

    }

    // Costanti di Magnus, rispetto all'acqua.

    const a = 17.62;

    const b = 243.12;

    const gamma =

      Math.log(umidita / 100) +

      (a * temperatura) / (b + temperatura);

    const dp =

      (b * gamma) / (a - gamma);

    return this.formattaTemperatura(dp);

  }

  /* ===============================================
     DATA ITALIANA CORRENTE

     Indipendente dal fuso orario del visitatore.
     =============================================== */

  private dataItaliana(): string {

    const parts = this.mcDateFormatterV49.formatToParts(new Date());

    const year = parts.find(
      p => p.type === 'year'
    )?.value || '';

    const month = parts.find(
      p => p.type === 'month'
    )?.value || '';

    const day = parts.find(
      p => p.type === 'day'
    )?.value || '';

    return `${year}-${month}-${day}`;

  }

  /* ===============================================
     CONTROLLO CAMBIO GIORNATA
     =============================================== */

  private controllaGiornata(
    stazione: StazioneEcowitt
  ): StazioneEcowitt {

    const oggi = this.dataItaliana();

    if (stazione.dataEstremi !== oggi) {

      return {

        ...stazione,

        minima: '--',

        massima: '--',

        rafficaOggi: '--',

        pioggia: '--',

        orarioMinima: null,

        orarioMassima: null,

        orarioRaffica: null,

        fonteMinima: null,

        fonteMassima: null,

        fonteRaffica: null,

        storicoDisponibile: false,

        estremiUfficialiDisponibili: false,

        numeroTemperatureStorico: 0,

        numeroRafficheStorico: 0,

        numeroMinimeUfficiali: 0,

        numeroMassimeUfficiali: 0,

        dataEstremi: oggi

      };

    }

    return stazione;

  }

  /* ===============================================
     GESTIONE RISPOSTA
     =============================================== */

  private gestisciRisposta(
    response: EcowittResponse
  ): void {

    this.loading = false;

    if (
      !response ||
      !Array.isArray(response.stazioni)
    ) {

      this.gestisciErrore(
        'Risposta Ecowitt non valida'
      );

      return;

    }

    if (
      !response.success &&
      response.stazioni.length === 0
    ) {

      this.gestisciErrore(
        'Nessun dato Ecowitt disponibile'
      );

      return;

    }

    const precedenti = this.stazioni;

    this.stazioni = response.stazioni.map(stazione => {

      const precedente = precedenti.find(
        s => s.id === stazione.id
      );

      if (
        stazione.timestamp === null &&
        precedente &&
        precedente.timestamp !== null
      ) {

        return this.aggiornaStato({

          ...precedente,

          errore: stazione.errore

        });

      }

      return this.aggiornaStato(stazione);

    });

    this.ultimoAggiornamentoServer =
      response.aggiornamentoServer || '';

    this.errore = !response.success;

    this.messaggioErrore = this.errore

      ? 'Dati Ecowitt temporaneamente non disponibili'

      : '';

  }

  /* ===============================================
     STATO STAZIONE
     =============================================== */

  private aggiornaStato(
    stazione: StazioneEcowitt
  ): StazioneEcowitt {

    stazione = this.controllaGiornata(
      stazione
    );

    if (stazione.timestamp === null) {

      return {

        ...stazione,

        stato: 'offline',

        minutiRitardo: null

      };

    }

    const adesso = Math.floor(
      Date.now() / 1000
    );

    const minuti = Math.max(

      0,

      Math.floor(
        (adesso - stazione.timestamp) / 60
      )

    );

    let stato: 'online' | 'ritardo' | 'offline';

    if (minuti <= 5) {

      stato = 'online';

    } else if (minuti <= 15) {

      stato = 'ritardo';

    } else {

      stato = 'offline';

    }

    return {

      ...stazione,

      minutiRitardo: minuti,

      stato

    };

  }

  /* ===============================================
     COLORE PALLINO STAZIONE
     =============================================== */

  coloreStato(
    stazione: StazioneEcowitt
  ): string {

    switch (stazione.stato) {

      case 'online':

        return '#32ff8d';

      case 'ritardo':

        return '#ffce62';

      default:

        return '#ff5050';

    }

  }

  /* ===============================================
     TOOLTIP STATO STAZIONE
     =============================================== */

  tooltipStato(
    stazione: StazioneEcowitt
  ): string {

    if (stazione.minutiRitardo === null) {

      return 'Stazione non disponibile';

    }

    return 'Ultimo rilevamento: '
      + stazione.minutiRitardo
      + ' minuti fa';

  }

  /* ===============================================
     DESCRIZIONE FONTE ESTREMI
     =============================================== */

  private descrizioneFonte(
    fonte: string | null | undefined
  ): string {

    switch (fonte) {

      case 'ecowitt_30min':

        return 'Estremi ufficiali Ecowitt - 30 minuti';

      case 'history_5min':

        return 'Storico Ecowitt - 5 minuti';

      case 'realtime':

        return 'Rilevamento in tempo reale';

      case 'cache_progressiva':

        return 'Estremo salvato nella cache giornaliera';

      default:

        return 'Estremo giornaliero rilevato';

    }

  }

  /* ===============================================
     TOOLTIP ESTREMI
     =============================================== */

  tooltipEstremo(
    stazione: StazioneEcowitt,
    tipo: 'minima' | 'massima' | 'raffica'
  ): string {

    let testo = '';

    let fonte: string | null | undefined;

    if (tipo === 'minima') {

      testo = 'Minima giornaliera rilevata: '
        + stazione.minima + ' °C';

      fonte = stazione.fonteMinima;

      if (stazione.orarioMinima) {

        testo += ' - Ore '
          + stazione.orarioMinima;

      }

    } else if (tipo === 'massima') {

      testo = 'Massima giornaliera rilevata: '
        + stazione.massima + ' °C';

      fonte = stazione.fonteMassima;

      if (stazione.orarioMassima) {

        testo += ' - Ore '
          + stazione.orarioMassima;

      }

    } else {

      testo = 'Raffica massima giornaliera rilevata: '
        + stazione.rafficaOggi + ' km/h';

      fonte = stazione.fonteRaffica;

      if (stazione.orarioRaffica) {

        testo += ' - Ore '
          + stazione.orarioRaffica;

      }

    }

    if (fonte) {

      testo += ' - ' + this.descrizioneFonte(fonte);

    } else if (stazione.storicoDisponibile) {

      testo += ' - Storico Ecowitt + realtime';

    } else {

      testo += ' - Storico non disponibile o parziale';

    }

    return testo;

  }

  /* ===============================================
     GESTIONE ERRORI HTTP
     =============================================== */

  private gestisciErrore(error: any): void {

    this.loading = false;

    this.errore = true;

    this.messaggioErrore =
      'Impossibile aggiornare i dati Ecowitt';

    this.stazioni = this.stazioni.map(

      stazione => this.aggiornaStato(stazione)

    );

    console.error(
      '[ECOWITT] Errore aggiornamento:',
      error
    );

  }

  /* ===============================================
     TRACKBY
     =============================================== */

  trackByNome(
    _index: number,
    stazione: StazioneEcowitt
  ): string {

    return stazione.id || stazione.nome;

  }

  /* ===============================================
     DISTRUZIONE COMPONENTE
     =============================================== */

  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();

  }

}
