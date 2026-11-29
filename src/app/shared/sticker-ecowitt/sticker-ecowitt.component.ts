
import {
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import {
  Subject,
  timer,
  EMPTY
} from 'rxjs';

import {
  catchError,
  exhaustMap,
  takeUntil,
  timeout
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

   Grafica 10.6
   Dew Point
   Aggiornamento automatico ogni minuto
   ===================================================== */

@Component({

  selector: 'app-sticker-ecowitt',

  templateUrl: './sticker-ecowitt.component.html',

  styleUrls: ['./sticker-ecowitt.component.css']

})
export class StickerEcowittComponent
  implements OnInit, OnDestroy {

  /* ===============================================
     CONFIGURAZIONE
     =============================================== */

  private readonly apiUrl =
    'https://meteocampoli.altervista.org/assets/php/ecowitt.php';

  private readonly refreshInterval = 60000;

  private readonly destroy$ = new Subject<void>();

  /* ===============================================
     DATI
     =============================================== */

  stazioni: StazioneEcowitt[] = [];

  loading = true;

  errore = false;

  messaggioErrore = '';

  ultimoAggiornamentoServer = '';

  /* ===============================================
     COSTRUTTORE
     =============================================== */

  constructor(
    private http: HttpClient
  ) {}

  /* ===============================================
     INIZIALIZZAZIONE
     =============================================== */

  ngOnInit(): void {

    this.avviaAggiornamentoAutomatico();

  }

  /* ===============================================
     AGGIORNAMENTO AUTOMATICO
     =============================================== */

  private avviaAggiornamentoAutomatico(): void {

    timer(0, this.refreshInterval)

      .pipe(

        exhaustMap(() =>

          this.http

            .get<EcowittResponse>(this.apiUrl)

            .pipe(

              timeout(55000),

              catchError(error => {

                this.gestisciErrore(error);

                return EMPTY;

              })

            )

        ),

        takeUntil(this.destroy$)

      )

      .subscribe(response => {

        this.gestisciRisposta(response);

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

    const parts = new Intl.DateTimeFormat(
      'en-GB',
      {
        timeZone: 'Europe/Rome',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }
    ).formatToParts(new Date());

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
