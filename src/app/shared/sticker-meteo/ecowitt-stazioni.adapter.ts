import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { StazioneMeteoSticker } from './sticker-meteo.model';

interface EcowittRilievo {
  id: string;
  nome: string;
  quotaM: number;
  temperatura: string;
  minima: string;
  massima: string;
  umidita: string;
  pioggia: string;
  rainRate?: string | number | null;
  vento: string;
  direzioneVento: string;
  rafficaOggi: string;
  pressione: string;
  timestamp: number | null;
  dataEstremi?: string;
}

export interface EsitoEcowitt {
  stazioni: StazioneMeteoSticker[];
  errore: string;
  aggiornatoAlle: string | null;
  cacheObsoleta: boolean;
  messaggio: string;
}

function numero(raw: unknown): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== 'string') return null;
  const match = raw.trim().replace(/−/g, '-').match(/^([+-]?\d+(?:[.,]\d+)?)\s*(?:°(?:C)?|%|mm\/h|mm|km\/h|hPa|m)?$/i);
  return match ? Number(match[1].replace(',', '.')) : null;
}

function direzione(raw: unknown): number | null {
  const gradi = numero(raw);
  if (gradi !== null && gradi >= 0 && gradi <= 360) return gradi % 360;
  const punti = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSO','SO','OSO','O','ONO','NO','NNO'];
  const valore = String(raw || '').trim().toUpperCase().replace(/W/g, 'O');
  const i = punti.indexOf(valore);
  return i < 0 ? null : i * 22.5;
}

export function caricaStazioniEcowitt(http: HttpClient): Observable<EsitoEcowitt> {
  const url = 'https://meteocampoli.altervista.org/assets/php/ecowitt.php';
  return http.get<{ success: boolean; stazioni: EcowittRilievo[] }>(url).pipe(
    timeout(55000),
    map(r => {
      if (!r?.success || !Array.isArray(r.stazioni)) throw new Error('Risposta Ecowitt non valida');
      const oggi = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      const stazioni = r.stazioni.filter(s => !!s?.id && !!s.nome).map(s => {
        const ts = typeof s.timestamp === 'number' && Number.isFinite(s.timestamp) && s.timestamp >= 946684800 ? new Date(s.timestamp * 1000) : null;
        const rilevazione = ts && Number.isFinite(ts.getTime()) ? ts.toISOString() : null;
        const estremiOggi = s.dataEstremi === oggi;
        return {
          id: 'ecowitt-' + s.id,
          tipo: 'meteo', nome: s.nome, comune: 'Campoli Appennino', provincia: 'FR', regione: 'Lazio', fonte: 'Ecowitt',
          quotaM: numero(s.quotaM), temperaturaC: numero(s.temperatura),
          minimaC: estremiOggi ? numero(s.minima) : null,
          massimaC: estremiOggi ? numero(s.massima) : null,
          umiditaPct: numero(s.umidita), pioggiaOggiMm: numero(s.pioggia),
          rainRateMmH: (() => { const v = numero(s.rainRate); return v !== null && v >= 0 ? v : null; })(),
          ventoKmh: numero(s.vento), direzioneVentoGradi: direzione(s.direzioneVento),
          rafficaMassimaOggiKmh: estremiOggi ? numero(s.rafficaOggi) : null,
          pressioneHpa: numero(s.pressione), rilevazione,
          recente: !!rilevazione && Date.now() - Date.parse(rilevazione) <= 180 * 60000 && Date.now() - Date.parse(rilevazione) >= -5 * 60000
        } as StazioneMeteoSticker;
      });
      const date = stazioni.map(s => s.rilevazione).filter((d): d is string => !!d).sort().reverse();
      return { stazioni, errore: '', aggiornatoAlle: date[0] || null, cacheObsoleta: false, messaggio: '' };
    }),
    catchError(() => of({ stazioni: [], errore: 'Ecowitt non disponibile', aggiornatoAlle: null, cacheObsoleta: false, messaggio: '' }))
  );
}

/** Unisce soltanto le copie MNW delle nostre postazioni fisiche. */
export function unisciStazioniEcowitt<T extends StazioneMeteoSticker>(
  esterne: T[], ecowitt: T[], sogliaMinuti = 180, adesso = Date.now()
): T[] {
  const normalizza = (v: unknown) => String(v || '').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const chiave = (s: T): string | null => {
    if (normalizza(s.regione) !== 'lazio' || normalizza(s.provincia) !== 'fr') return null;
    const nome = normalizza(s.nome).replace(/fr$/, '');
    const quota = numero(s.quotaM);
    if (quota === 587 && ['campoliappenninolocprato', 'campoliappenninolocalitaprato', 'campoliappenninoprato'].includes(nome)) return 'prato';
    if (quota === 500 && ['campoliappenninoviatreo', 'campoliappenninoloctreo', 'campoliappenninotreo'].includes(nome)) return 'treo';
    return null;
  };
  const tempo = (s: T) => {
    const t = Date.parse(s.rilevazione || '');
    return Number.isFinite(t) && t >= Date.UTC(2000, 0, 1) && t <= adesso + 300000 ? t : -Infinity;
  };
  const recente = (s: T) => adesso - tempo(s) <= sogliaMinuti * 60000;
  const gruppi = new Map<string, T[]>();
  const risultato: T[] = [];
  for (const s of [...esterne, ...ecowitt]) {
    const k = (s.fonte === 'Ecowitt' || s.fonte === 'MeteoNetwork') ? chiave(s) : null;
    if (!k) { risultato.push(s); continue; }
    const gruppo = gruppi.get(k) || [];
    gruppo.push(s);
    gruppi.set(k, gruppo);
  }
  for (const gruppo of gruppi.values()) {
    const ordinate = gruppo.slice().sort((a, b) => {
      const priorita = (s: T) => recente(s) && numero(s.temperaturaC) !== null ? (s.fonte === 'Ecowitt' ? 3 : 2) : recente(s) ? 1 : 0;
      return priorita(b) - priorita(a) || (tempo(b) > tempo(a) ? 1 : tempo(b) < tempo(a) ? -1 : 0) || Number(b.fonte === 'Ecowitt') - Number(a.fonte === 'Ecowitt');
    });
    risultato.push(ordinate[0]);
  }
  return risultato;
}
