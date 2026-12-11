import { inject as mcPeriodicInject, NgZone as McPeriodicZone } from '@angular/core';
import { mcPeriodicTimer } from '../../service/meteo-periodic';

import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, of } from 'rxjs';
import { catchError, switchMap, takeUntil, timeout } from 'rxjs/operators';

interface LivelloSintesi {
  temperatura: number;
  quota: number | null;
  dataUtc?: string | null;
}

interface SondaSintesi {
  id: string;
  nome: string;
  dataUtc: string | null;
  fonte: string | null;
  p850: LivelloSintesi | null;
  p500: LivelloSintesi | null;
  zeroTermicoM?: number | null;
  zeroTermicoFonte?: string | null;
  pressioneStimata?: boolean;
  riferimentoUtc?: string | null;
  tipoRiferimento?: string;
  obsoleto: boolean;
}

interface RispostaSintesi {
  aggiornatoAlle: string | null;
  stazioni: SondaSintesi[];
}

@Component({
    selector: 'app-radiosondaggi-sintesi',
    templateUrl: './radiosondaggi-sintesi.component.html',
    styleUrls: ['./radiosondaggi-sintesi.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RadiosondaggiSintesiComponent implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);


  @Input() regione = '';

  modalitaDemo = false;
  stazioni: SondaSintesi[] = [];
  caricamento = true;
  errore = false;

  private readonly stop$ = new Subject<void>();

  private readonly isBrowser: boolean;

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

  }

  /* =====================================================
     INIZIALIZZAZIONE
     Compatibilità Angular Universal / Prerendering
     ===================================================== */

  ngOnInit(): void {

    this.modalitaDemo = false;

    // Durante il prerendering non avviare timer
    // e non interrogare le API meteorologiche live.
    if (!this.isBrowser) {

      this.caricamento = false;

      return;

    }

    // Solo cache del sito, nessun accesso
    // alle fonti esterne dal browser.

    mcPeriodicTimer(this.mcPeriodicZone, 0, 60 * 1000).pipe(

      switchMap(() =>
        this.http.get<RispostaSintesi>(
          '/assets/php/radiosondaggi-sintesi.php'
        ).pipe(
          timeout(15000),
          catchError(() => of(null))
        )
      ),

      takeUntil(this.stop$)

    ).subscribe(res => {

      this.caricamento = false;

      this.errore =
        !res || !Array.isArray(res.stazioni);

      this.stazioni =
        res && Array.isArray(res.stazioni)
          ? res.stazioni
          : [];

      this.mcCdr.markForCheck();

    });

  }

  /* =====================================================
     DATI DEMO ORIGINALI
     Non utilizzati nel funzionamento ordinario
     ===================================================== */

  private creaDemo(): SondaSintesi[] {

    const dati: Array<
      [string, string, number, number, number, number, number]
    > = [
      ['16245', 'Pratica di Mare', 3.2, -23.8, 1510, 5540, 2912],
      ['16064', 'Novara / Cameri', -1.4, -27.6, 1460, 5420, 1260],
      ['16113', 'Cuneo / Levaldigi', -2.1, -28.3, 1450, 5390, 1095],
      ['16045', 'Udine / Rivolto', -0.8, -26.2, 1480, 5460, 1380],
      ['16144', 'San Pietro Capofiume', 1.5, -25.1, 1500, 5500, 2080],
      ['16332', 'Lecce / Galatina', 5.6, -21.4, 1540, 5620, 3320],
      ['16429', 'Trapani / Birgi', 7.8, -19.5, 1580, 5690, 3650],
      ['16546', 'Decimomannu', 6.3, -22.2, 1550, 5650, 3410]
    ];

    return dati.map(
      ([id, nome, t850, t500, z850, z500, zero], i) => ({

        id,
        nome,
        dataUtc: null,
        fonte: 'Dati simulati',
        obsoleto: false,
        zeroTermicoM: zero,

        p850: {
          temperatura: t850,
          quota: z850,
          dataUtc:
            `2026-12-03T00:${String(2 + i * 4).padStart(2, '0')}:00Z`
        },

        p500: {
          temperatura: t500,
          quota: z500,
          dataUtc:
            `2026-12-03T00:${String(12 + i * 4).padStart(2, '0')}:00Z`
        }

      })
    );

  }

  /* =====================================================
     DISTRUZIONE COMPONENTE
     ===================================================== */

  ngOnDestroy(): void {

    this.stop$.next();

    this.stop$.complete();

  }

  /* =====================================================
     NORMALIZZAZIONE AREA GEOGRAFICA
     ===================================================== */

  private normalizzaArea(valore: string): string {

    return (valore || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');

  }

  private areaDaValore(valore: string): string {

    const chiave = this.normalizzaArea(valore);

    const aree: { [key: string]: string } = {

      nordovest: 'nordovest',
      nordest: 'nordest',

      piemonte: 'piemonte',

      valledaosta: 'valledaosta',
      valleosta: 'valledaosta',

      liguria: 'liguria',
      lombardia: 'lombardia',

      friuliveneziagiulia: 'friuli',
      friulivg: 'friuli',
      friuli: 'friuli',

      veneto: 'veneto',

      trentinoaltoadige: 'trentino',
      trentino: 'trentino',
      altoadige: 'trentino',
      bolzano: 'trentino',

      emiliaromagna: 'emilia',
      emilia: 'emilia',

      lazio: 'lazio',
      abruzzo: 'abruzzo',
      molise: 'molise',
      umbria: 'umbria',

      marche: 'marche',
      toscana: 'toscana',
      campania: 'campania',

      basilicata: 'basilicata',
      calabria: 'calabria',
      puglia: 'puglia',

      sicilia: 'sicilia',
      sardegna: 'sardegna',

      centro: 'centro',
      sud: 'sud',
      isole: 'isole',

      italia: 'italia',
      generali: 'italia',
      tutte: 'italia'

    };

    return aree[chiave] || '';

  }

  /* =====================================================
     AREA ATTIVA

     La rotta regionale prevale sul filtro
     eventualmente passato dal componente padre.
     ===================================================== */

  get areaAttiva(): string {

    const percorso = this.router.url
      .split('?')[0]
      .split('#')[0];

    const segmenti = percorso
      .split('/')
      .filter(Boolean);

    for (let i = segmenti.length - 1; i >= 0; i--) {

      const area = this.areaDaValore(segmenti[i]);

      if (area && area !== 'italia') {

        return area;

      }

    }

    return this.areaDaValore(this.regione) || 'italia';

  }

  /* =====================================================
     ASSOCIAZIONE POSTAZIONI / AREA GEOGRAFICA
     ===================================================== */

  private readonly idsPerArea: { [area: string]: string[] } = {

    nordovest: ['16064', '16113'],

    nordest: ['16045', '16144'],

    piemonte: ['16064', '16113'],

    valledaosta: ['16064', '16113'],

    liguria: ['16113'],

    lombardia: ['16064'],

    friuli: ['16045'],

    veneto: ['16045', '16144'],

    trentino: ['16045'],

    emilia: ['16144'],

    lazio: ['16245'],

    puglia: ['16332'],

    sicilia: ['16429'],

    sardegna: ['16546'],

    abruzzo: ['16245'],

    molise: ['16332'],

    umbria: ['16245'],

    marche: ['16144'],

    toscana: ['16144', '16245'],

    campania: ['16245'],

    basilicata: ['16332'],

    calabria: ['16429', '16332'],

    centro: ['16245'],

    sud: ['16332'],

    isole: ['16429', '16546']

  };

  /* =====================================================
     FILTRAGGIO E ORDINAMENTO POSTAZIONI
     ===================================================== */

  get ordinate(): SondaSintesi[] {

    const ids = this.idsPerArea[this.areaAttiva];

    if (!ids) {

      return this.stazioni.slice();

    }

    return ids
      .map(id => this.stazioni.find(s => s.id === id))
      .filter((s): s is SondaSintesi => !!s);

  }

  get usaRiferimentiEsterni(): boolean {

    return [
      'valledaosta',
      'liguria',
      'lombardia',
      'veneto',
      'trentino',
      'abruzzo',
      'molise',
      'umbria',
      'marche',
      'toscana',
      'campania',
      'basilicata',
      'calabria'
    ].indexOf(this.areaAttiva) >= 0;

  }

  /* =====================================================
     FORMATTAZIONE TEMPERATURA
     ===================================================== */

  temperatura(v: LivelloSintesi | null): string {

    if (
      !v ||
      typeof v.temperatura !== 'number' ||
      !Number.isFinite(v.temperatura)
    ) {

      return 'N/D';

    }

    return (v.temperatura > 0 ? '+' : '') +
      v.temperatura.toLocaleString('it-IT', {

        minimumFractionDigits: 1,

        maximumFractionDigits: 1

      });

  }

  /* =====================================================
     ZERO TERMICO
     ===================================================== */

  zeroTermico(s: SondaSintesi): string {

    if (
      typeof s.zeroTermicoM !== 'number' ||
      !Number.isFinite(s.zeroTermicoM)
    ) {

      return 'N/D';

    }

    return Math.round(s.zeroTermicoM)
      .toLocaleString('it-IT') + ' m';

  }

  /* =====================================================
     RIFERIMENTO TEMPORALE RADIOSONDAGGIO
     ===================================================== */

  riferimento(s: SondaSintesi): {
    data: number | null;
    tipo: string;
    descrizione: string;
  } {

    const parse = (v?: string | null): number | null => {

      if (!v) {

        return null;

      }

      const ms = Date.parse(v);

      return Number.isFinite(ms) ? ms : null;

    };

    // Per gli archivi osservativi l'orario principale e' il ciclo nominale.
    const ufficiale = s.fonte === 'University of Wyoming' ||
      s.fonte === 'NOAA IGRA 2.2';
    if (ufficiale) {
      return {
        data: parse(s.dataUtc),
        tipo: 'Ciclo',
        descrizione: `${s.fonte} · Ciclo nominale d'archivio (ora italiana)`
      };
    }

    const riferimento = parse(s.riferimentoUtc);
    if (riferimento !== null) {
      return {
        data: riferimento,
        tipo: s.tipoRiferimento || 'Media',
        descrizione: `${s.fonte || 'Fonte N/D'} · ${s.tipoRiferimento || 'Media passaggi'}`
      };
    }

    const a = parse(s.p850?.dataUtc);

    const b = parse(s.p500?.dataUtc);

    if (
      a !== null &&
      b !== null &&
      b >= a &&
      b - a <= 2 * 3600000
    ) {

      return {
        data: (a + b) / 2,
        tipo: 'Media',
        descrizione:
          'Istante medio dei passaggi a 850 e 500 hPa'
      };

    }

    const ciclo = parse(s.dataUtc);

    if (ciclo !== null) {

      return {
        data: ciclo,
        tipo: 'Ciclo',
        descrizione:
          'Ora nominale del radiosondaggio'
      };

    }

    if (b !== null) {

      return {
        data: b,
        tipo: '500',
        descrizione:
          'Ora osservata a 500 hPa'
      };

    }

    if (a !== null) {

      return {
        data: a,
        tipo: '850',
        descrizione:
          'Ora osservata a 850 hPa'
      };

    }

    return {
      data: null,
      tipo: '',
      descrizione: 'Orario non disponibile'
    };

  }

  /* =====================================================
     FUSO ORARIO ITALIANO
     ===================================================== */

  private readonly formatoOraItaliana =
    new Intl.DateTimeFormat('it-IT', {

      timeZone: 'Europe/Rome',

      day: '2-digit',

      month: '2-digit',

      hour: '2-digit',

      minute: '2-digit',

      hourCycle: 'h23'

    });

  orarioItaliano(data: number | null): string {

    if (
      data === null ||
      !Number.isFinite(data)
    ) {

      return 'Orario N/D';

    }

    return this.formatoOraItaliana
      .format(data)
      .replace(',', '');

  }

  cicloItaliano(oraUtc: number): string {

    const oggi = new Date();

    oggi.setUTCHours(oraUtc, 0, 0, 0);

    return new Intl.DateTimeFormat('it-IT', {

      timeZone: 'Europe/Rome',

      hour: '2-digit',

      hourCycle: 'h23'

    }).format(oggi);

  }

  /* =====================================================
     ADATTAMENTO DIMENSIONE TITOLO
     ===================================================== */

  larghezzaNome(nome: string): number {

    let em = 0;

    for (const c of nome) {

      em += /[ilIjtfr .,:/]/.test(c)
        ? .36
        : /[MWmw@]/.test(c)
          ? .94
          : /[A-Z]/.test(c)
            ? .74
            : .61;

    }

    return Math.max(1, em + .4);

  }

  /* =====================================================
     CONTROLLO TEMPERATURE POSITIVE
     ===================================================== */

  isPositiveTemp(v: LivelloSintesi | null): boolean {

    return !!v &&
      typeof v.temperatura === 'number' &&
      Number.isFinite(v.temperatura) &&
      v.temperatura > 0;

  }

  /* =====================================================
     REGIONE DELLA POSTAZIONE
     ===================================================== */

  regioneStazione(s: SondaSintesi): string {

    const regioni: { [id: string]: string } = {

      '16245': 'Lazio',

      '16064': 'Piemonte',

      '16113': 'Piemonte',

      '16045': 'Friuli-V.G.',

      '16144': 'Emilia-R.',

      '16332': 'Puglia',

      '16429': 'Sicilia',

      '16546': 'Sardegna'

    };

    return regioni[s.id] || '';

  }

  /* =====================================================
     TRACK BY
     ===================================================== */

  trackId(_i: number, s: SondaSintesi): string {

    return s.id;

  }

}
