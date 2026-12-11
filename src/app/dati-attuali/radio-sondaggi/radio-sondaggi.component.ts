import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { inject as mcPeriodicInject, NgZone as McPeriodicZone } from '@angular/core';
import { mcPeriodicTimer } from '../../service/meteo-periodic';
import { Component, OnInit, OnDestroy, Inject, PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil, timeout } from 'rxjs/operators';

import { SEOService } from '../../service/seoservice.service';
import { UtiliyService } from '../../service/utiliy.service';

interface LocalitaQuota {
  nome: string;
  latitudine: number;
  longitudine: number;
}

interface DatiOrariQuota {
  time: string[];
  [campo: string]: any;
}

interface RispostaOpenMeteo {
  latitude?: number;
  longitude?: number;
  elevation?: number;
  hourly?: DatiOrariQuota;
  error?: boolean;
  reason?: string;
}

interface LivelloQuota {
  pressione: number;
  quota: number | null;
  temperatura: number | null;
  rugiada: number | null;
  umidita: number | null;
  vento: number | null;
  direzione: number | null;
}

interface OraDisponibile {
  indice: number;
  data: string;
  etichetta: string;
}

interface PuntoGrafico {
  x: number;
  y: number;
}


interface LivelloOsservato {
  quotaStimata?: boolean;
  umiditaStimata?: boolean;
  pressione: number;
  quota: number | null;
  temperatura: number | null;
  rugiada: number | null;
  umidita: number | null;
  vento: number | null;
  direzione: number | null;
}

interface SondaRecente {
  seriale: string;
  dataUtc: string;
  latitudine: number;
  longitudine: number;
  quota: number | null;
  temperatura: number | null;
  umidita: number | null;
  pressione: number | null;
  url: string;
}

interface RispostaSondeRecenti {
  fonte: string;
  aggiornatoIl: string;
  stazione?: { id: string; nome: string };
  durataOre: number;
  sonde: SondaRecente[];
  errore?: string | null;
}

/** Dati già campionati dal PHP SondeHub (osservazioni reali in salita). */
interface PuntoProfiloSonda {
  quota: number;
  temperatura: number | null;
  umidita: number | null;
  pressione: number | null;
  latitudine: number | null;
  longitudine: number | null;
  dataUtc: string;
  visibile?: boolean;
  pressioneStimata?: number | null;
  pressioneOrigine?: 'telemetria' | 'ricostruita' | 'modello' | 'meteostat' | 'ISA';
  interpolato?: boolean;
  dataUtcFine?: string;
}

interface RispostaProfiloSonda {
  fonte: string;
  tipo: string;
  seriale: string;
  numeroOsservazioniOriginali: number;
  numeroMisurazioni: number;
  quotaMassima: number;
  inizioUtc: string;
  fineUtc: string;
  fineSalitaUtc?: string;
  riferimentoUtc?: string | null;
  riferimentoPressione?: { tipoPressione?: string; pressioneMsl?: number; pressioneQnh?: number; fonte: string; osservata: boolean; dataUtc: string; nomeStazioneRiferimento?: string; distanzaKm?: number; pressioneIniziale?: number; quotaIniziale?: number } | null;
  dettaglioCalibrazione?: string | null;
  modello?: string | null;
  sottotipo?: string | null;
  diagnosticaPressione?: { osservazioniSalita: number; conPressione: number; campioniConPressione: number; min: number | null; max: number | null };
  profilo: PuntoProfiloSonda[];
  errore?: string | null;
}

interface LancioOsservato {
  fonte?: 'noaa' | 'wyoming';
  id: string;
  dataUtc: string;
  livelli: LivelloOsservato[];
}

@Component({
    selector: 'radio-sondaggi',
    templateUrl: './radio-sondaggi.component.html',
    styleUrls: ['./radio-sondaggi.component.css'],
    styles: [`
    .rs-unified { margin: 12px 0 22px; padding: 14px; border: 1px solid #65cdeb; border-radius: 9px; background: #12394f; color: #e3faff; }
    .rs-unified h2 { margin: 0 0 12px; text-align: center; }
    .rs-unified-grid { display:grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap:8px; margin:12px 0; }
    .rs-unified-cell { display:flex; flex-direction:column; gap:5px; text-align:center; min-width:0; padding:10px 3px; border:1px solid #65cdeb80; border-radius:6px; background:#0b283b; }
    .rs-unified-cell strong { font-size:clamp(16px,3vw,26px); }
    .rs-unified-cell:last-child strong { color:#b5ffe1; }
    .rs-unified .rs-unified-status { text-align:center; margin:9px 0; }
    .rs-loading-unified { display:flex; align-items:center; justify-content:center; gap:12px; min-height:64px; padding:12px; color:#d7f4ff; }
    .rs-loading-unified::before { content:''; flex:none; width:27px; height:27px; border:3px solid #65cdeb44; border-top-color:#6deaff; border-radius:50%; animation:rsUnifiedSpin .8s linear infinite; }
    @keyframes rsUnifiedSpin { to { transform:rotate(360deg); } }
    @media (prefers-reduced-motion:reduce) { .rs-loading-unified::before { animation:none; } }
    @media (max-width:1025px) and (orientation:portrait) { .rs-unified { padding:8px; } .rs-unified-grid { gap:4px; } .rs-unified-cell { padding:8px 2px; font-size:12px; } }
  `],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RadioSondaggiComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);


  sintesiCentralizzata: Array<{
    id: string; nome: string; dataUtc: string | null; fonte: string | null;
    p850: { temperatura: number | null; quota: number | null } | null;
    p500: { temperatura: number | null; quota: number | null } | null;
    zeroTermicoM?: number | null; riferimentoUtc?: string | null;
    tipoRiferimento?: string; pressioneStimata?: boolean; obsoleto?: boolean;
    orarioPassaggiFonte?: string | null;
    orarioPassaggiSeriale?: string | null;
    orarioPassaggi850Utc?: string | null;
    orarioPassaggi500Utc?: string | null;
    riferimentoPressione?: { pressioneMsl: number; pressioneIniziale: number; quotaIniziale: number; fonte: string; osservata: boolean; dataUtc: string; scartoSecondi: number };
  }> = [];
  caricamentoSintesi = true;
  erroreSintesi = false;
  private richiestaSintesi = 0;

  temperaturaRiferimento(valore: number | null | undefined): string {
    if (typeof valore !== 'number' || !Number.isFinite(valore)) return 'N/D';
    return (valore > 0 ? '+' : '') + this.formattaTemperatura(valore);
  }

  get sintesiStazione() {
    return this.sintesiCentralizzata.find(s => s.id === this.stazioneSondeHub);
  }

  caricaSintesiCentralizzata(mostraSpinner = true): void {
    const richiesta = ++this.richiestaSintesi;
    if (mostraSpinner) this.caricamentoSintesi = true;
    this.erroreSintesi = false;
    this.http.get<{ stazioni: typeof this.sintesiCentralizzata }>('/assets/php/radiosondaggi-sintesi.php')
      .pipe(timeout(15000), takeUntil(this.distruzione$)).subscribe({
      next: res => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaSintesi) return;
        this.caricamentoSintesi = false;
        this.erroreSintesi = !res || !Array.isArray(res.stazioni);
        this.sintesiCentralizzata = !this.erroreSintesi ? res.stazioni : [];
      },
      error: () => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaSintesi) return;
        this.caricamentoSintesi = false;
        this.erroreSintesi = true;
        this.sintesiCentralizzata = [];
      }
    });
  }

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage = '';

  readonly apiUrl =
    'https://api.open-meteo.com/v1/forecast';

  readonly urlDocumentazione =
    'https://open-meteo.com/en/docs';

  readonly localita: LocalitaQuota[] = [
    { nome: 'Campoli Appennino', latitudine: 41.735, longitudine: 13.684 },
    { nome: 'Sora', latitudine: 41.7177, longitudine: 13.6141 },
    { nome: 'Pratica di Mare', latitudine: 41.65, longitudine: 12.45 },
    { nome: "L'Aquila (Abruzzo)", latitudine: 42.3498, longitudine: 13.3995 },
    { nome: 'Potenza (Basilicata)', latitudine: 40.6395, longitudine: 15.8050 },
    { nome: 'Catanzaro (Calabria)', latitudine: 38.9098, longitudine: 16.5877 },
    { nome: 'Napoli (Campania)', latitudine: 40.8518, longitudine: 14.2681 },
    { nome: 'Bologna (Emilia-Romagna)', latitudine: 44.4949, longitudine: 11.3426 },
    { nome: 'Trieste (Friuli-Venezia Giulia)', latitudine: 45.6495, longitudine: 13.7768 },
    { nome: 'Roma (Lazio)', latitudine: 41.9028, longitudine: 12.4964 },
    { nome: 'Genova (Liguria)', latitudine: 44.4056, longitudine: 8.9463 },
    { nome: 'Milano (Lombardia)', latitudine: 45.4642, longitudine: 9.1900 },
    { nome: 'Ancona (Marche)', latitudine: 43.6158, longitudine: 13.5189 },
    { nome: 'Campobasso (Molise)', latitudine: 41.5603, longitudine: 14.6627 },
    { nome: 'Torino (Piemonte)', latitudine: 45.0703, longitudine: 7.6869 },
    { nome: 'Bari (Puglia)', latitudine: 41.1171, longitudine: 16.8719 },
    { nome: 'Cagliari (Sardegna)', latitudine: 39.2238, longitudine: 9.1217 },
    { nome: 'Palermo (Sicilia)', latitudine: 38.1157, longitudine: 13.3615 },
    { nome: 'Firenze (Toscana)', latitudine: 43.7696, longitudine: 11.2558 },
    { nome: 'Trento (Trentino-Alto Adige)', latitudine: 46.0664, longitudine: 11.1258 },
    { nome: 'Perugia (Umbria)', latitudine: 43.1107, longitudine: 12.3908 },
    { nome: "Aosta (Valle d'Aosta)", latitudine: 45.7370, longitudine: 7.3201 },
    { nome: 'Venezia (Veneto)', latitudine: 45.4408, longitudine: 12.3155 }
  ];

  readonly pressioni = [
    1000, 975, 950, 925, 900, 850,
    800, 700, 600, 500, 400, 300,
    250, 200, 150, 100
  ];

  localitaSelezionata = 0;

  caricamento = false;
  errore = '';
  ultimoAggiornamento = '';
  urlRichiesta = '';

  risposta: RispostaOpenMeteo | null = null;

  oreDisponibili: OraDisponibile[] = [];
  indiceOraSelezionata = -1;
  indiceOraCorrente = -1;

  livelli: LivelloQuota[] = [];

  zeroTermico: number | null = null;
  temperaturaMinima: number | null = null;
  temperaturaMassima: number | null = null;

  puntiTemperatura = '';
  puntiRugiada = '';

  readonly quotaMassimaGrafico = 16000;
  readonly temperaturaMinGrafico = -90;
  readonly temperaturaMaxGrafico = 40;

  readonly asseTemperature = [
    -80, -60, -40, -20, 0, 20, 40
  ];

  readonly asseQuote = [
    0, 2000, 4000, 6000,
    8000, 10000, 12000,
    14000, 16000
  ];

  readonly stazioniOsservate = [
    { nome: 'Pratica di Mare', id: 'ITM00016245' },
    { nome: 'San Pietro Capofiume', id: 'ITM00016144' },
    { nome: 'Udine / Rivolto', id: 'ITM00016045' },
    { nome: 'Novara / Cameri', id: 'ITM00016064' },
    { nome: 'Lecce', id: 'ITM00016332' },
    { nome: 'Trapani Birgi', id: 'ITM00016429' },
    { nome: 'Decimomannu', id: 'ITM00016546' }
  ];

  // SondeHub per stazione di lancio (non ricerca geografica).
  private readonly urlApiSondeRecenti = '/assets/php/sondehub-stazioni.php';
  readonly stazioniSondeHub = [
    { id: '16245', nome: 'Pratica di Mare' },
    { id: '16144', nome: 'San Pietro Capofiume' },
    { id: '16045', nome: 'Udine / Rivolto' },
    { id: '16064', nome: 'Novara / Cameri' },
    { id: '16113', nome: 'Cuneo / Levaldigi' },
    { id: '16332', nome: 'Lecce / Galatina' },
    { id: '16429', nome: 'Trapani / Birgi' },
    { id: '16546', nome: 'Decimomannu' },
    { id: '-121', nome: 'Potenza CNR' },
    { id: '-107', nome: 'Bolzano TEAMx' },
    { id: '-31', nome: 'Bracciano' },
    { id: '-37', nome: "L'Aquila CETEMPS" },
    { id: '-116', nome: 'Monte Romano' },
    { id: '16014', nome: 'Sterzing / Vipiteno' }
  ];
  stazioneSondeHub = '16245';
  mostraAltriLanci = false;
  readonly pressioniRiferimentoSonda = [850, 700, 500];
  sondeRecenti: SondaRecente[] = [];
  sondeRecentiCaricamento = false;
  sondeRecentiErrore = '';
  sondeRecentiControllo = '';
  private richiestaSondeRecenti = 0;
  // Profilo verticale: on demand, mai scaricato per tutte le schede assieme.
  private readonly urlApiProfiloSonda = '/assets/php/sondehub-profilo.php';
  profiloSonda: RispostaProfiloSonda | null = null;
  serialeProfilo = '';
  caricamentoProfilo = false;
  erroreProfilo = '';
  private richiestaProfilo = 0;
  riferimentoMeteostat: { pressioneMsl: number; fonte: string; osservata: boolean; dataUtc: string; scartoSecondi: number } | null = null;
  calibrazioneInCorso = false;

  readonly quoteRiferimentoProfilo = [1500, 3000, 5500, 10000, 15000, 20000];
  readonly asseTemperatureProfilo = [-80, -60, -40, -20, 0, 20, 40];
  readonly temperaturaMinProfilo = -90;
  readonly temperaturaMaxProfilo = 40;

  readonly urlSondeHub = 'https://v2.sondehub.org/';
  readonly urlWyoming = 'https://weather.uwyo.edu/upperair/sounding.shtml';

  // Selezione automatica: mostra il ciclo osservato più recente tra gli archivi.
  fonteOsservata: 'auto' | 'noaa' | 'wyoming' = 'auto';
  private selezioneManualeLancio = false;
  private readonly urlApiWyoming = '/assets/php/wyoming-ultimi.php';
  lanciNoaa: LancioOsservato[] = [];
  lanciWyoming: LancioOsservato[] = [];
  caricamentoNoaa = false;
  caricamentoWyoming = false;
  erroreNoaa = '';
  erroreWyoming = '';
  readonly urlWyomingArchivio = 'https://weather.uwyo.edu/upperair/sounding.shtml';

  get nomeFonteOsservata(): string {
    return this.lancioCorrente?.fonte === 'wyoming'
      ? 'University of Wyoming'
      : 'NOAA IGRA 2.2';
  }

  cambiaFonteOsservata(fonte: string): void {
    if (fonte !== 'auto' && fonte !== 'noaa' && fonte !== 'wyoming') { return; }
    this.fonteOsservata = fonte;
    this.selezioneManualeLancio = false;
    this.lancioSelezionato = '';
    this.aggiornaLanciDisponibili();
  }

  private aggiornaLanciDisponibili(): void {
    const selezionati = this.fonteOsservata === 'noaa'
      ? this.lanciNoaa.slice()
      : this.fonteOsservata === 'wyoming'
        ? this.lanciWyoming.slice()
        : [...this.lanciNoaa, ...this.lanciWyoming];
    // Stesso ciclo su entrambi gli archivi = un solo lancio.
    // A parità di data si preferisce NOAA per la selezione automatica.
    selezionati.sort((a,b) => {
      const delta = b.id.localeCompare(a.id);
      if (delta !== 0) { return delta; }
      return a.fonte === 'noaa' ? -1 : 1;
    });
    const visti = new Set<string>();
    this.lanciOsservati = selezionati.filter(l => {
      if (visti.has(l.id)) { return false; }
      visti.add(l.id);
      return true;
    }).slice(0,40);
    if (this.fonteOsservata === 'auto' && !this.selezioneManualeLancio) {
      this.lancioSelezionato = this.lanciOsservati[0]?.id || '';
    } else if (!this.lanciOsservati.some(l => l.id === this.lancioSelezionato)) {
      this.lancioSelezionato = this.lanciOsservati[0]?.id || '';
    }
    this.caricamentoOsservazioni = this.caricamentoNoaa || this.caricamentoWyoming;
    const errori: string[] = [];
    if (!this.lanciNoaa.length && this.erroreNoaa) { errori.push('NOAA: ' + this.erroreNoaa); }
    if (!this.lanciWyoming.length && this.erroreWyoming) { errori.push('Wyoming: ' + this.erroreWyoming); }
    this.erroreOsservazioni = this.lanciOsservati.length ? '' : errori.join(' · ');
  }

  caricaRadiosondaggi(): void {
    const richiesta = ++this.richiestaOsservazioni;
    this.lanciNoaa = [];
    this.lanciWyoming = [];
    this.lanciOsservati = [];
    this.lancioSelezionato = '';
    this.selezioneManualeLancio = false;
    this.erroreNoaa = '';
    this.erroreWyoming = '';
    this.caricamentoNoaa = true;
    this.caricamentoWyoming = true;
    this.aggiornaLanciDisponibili();
    void this.caricaNoaa(richiesta);
    this.caricaWyoming(richiesta);
  }

  private caricaWyoming(richiesta: number): void {
    const wmo = this.stazioneOsservata.replace(/^ITM000/, '');
    this.http.get<{lanci?: LancioOsservato[]; errore?: string}>(this.urlApiWyoming, {
      params: { id: wmo }
    }).pipe(timeout(20000), takeUntil(this.distruzione$)).subscribe({
      next: res => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaOsservazioni) { return; }
        this.lanciWyoming = Array.isArray(res.lanci)
          ? res.lanci.filter(l => l && Array.isArray(l.livelli) && l.livelli.length > 0)
            .map(l => ({...l, fonte:'wyoming' as const}))
          : [];
        this.erroreWyoming = res.errore || '';
        this.caricamentoWyoming = false;
        this.aggiornaLanciDisponibili();
      },
      error: err => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaOsservazioni) { return; }
        console.error('Wyoming:',err);
        this.erroreWyoming = 'Archivio non disponibile';
        this.caricamentoWyoming = false;
        this.aggiornaLanciDisponibili();
      }
    });
  }

  stazioneOsservata = 'ITM00016245';
  caricamentoOsservazioni = false;
  erroreOsservazioni = '';
  lanciOsservati: LancioOsservato[] = [];
  lancioSelezionato = '';
  urlArchivioOsservazioni = '';
  private richiestaOsservazioni = 0;

  get lancioCorrente(): LancioOsservato | undefined {
    return this.lanciOsservati.find(l => l.id === this.lancioSelezionato);
  }

  private readonly cacheLivelliArchivio = new WeakMap<LivelloOsservato[], LivelloOsservato[]>();

  get livelliOsservati(): LivelloOsservato[] {
    const originali = this.lancioCorrente?.livelli;
    if (!originali) { return []; }
    let livelli = this.cacheLivelliArchivio.get(originali);
    if (!livelli) {
      livelli = this.completaLivelliArchivio(originali);
      this.cacheLivelliArchivio.set(originali, livelli);
    }
    return livelli;
  }

  private completaLivelliArchivio(originali: LivelloOsservato[]): LivelloOsservato[] {
    const valido = (v: number | null): v is number => typeof v === 'number' && Number.isFinite(v);
    const ancore = originali.filter(l => valido(l.quota) && l.pressione > 0)
      .slice().sort((a,b) => b.pressione-a.pressione);
    return originali.map(l => {
      const r = {...l};
      if (!valido(r.umidita) && valido(r.temperatura) && valido(r.rugiada) &&
        r.rugiada <= r.temperatura && r.rugiada > -100 && r.temperatura < 60) {
        const es = (t: number) => Math.exp(17.62*t/(243.12+t));
        r.umidita = 100*es(r.rugiada)/es(r.temperatura);
        r.umiditaStimata = true;
      }
      if (!valido(r.quota) && r.pressione > 0) {
        const uguale = ancore.find(a => a.pressione === r.pressione);
        if (uguale) { r.quota = uguale.quota; r.quotaStimata = true; }
        else {
          const sotto = ancore.filter(a => a.pressione > r.pressione).pop();
          const sopra = ancore.find(a => a.pressione < r.pressione);
          if (sotto && sopra && sotto.quota != null && sopra.quota != null &&
            sopra.quota > sotto.quota && sopra.quota-sotto.quota <= 3500 &&
            Math.log(sotto.pressione/sopra.pressione) <= 0.4) {
            const f = Math.log(sotto.pressione/r.pressione)/Math.log(sotto.pressione/sopra.pressione);
            r.quota = sotto.quota + f*(sopra.quota-sotto.quota);
            r.quotaStimata = true;
          }
        }
      }
      return r;
    });
  }

  get zeroTermicoArchivio(): number | null {
    const p = this.livelliOsservati.filter(l => l.temperatura != null && l.quota != null &&
      Number.isFinite(l.temperatura) && Number.isFinite(l.quota)).slice().sort((a,b)=>a.quota!-b.quota!);
    for (let i=0;i<p.length;i++) {
      const a=p[i];
      if (a.temperatura===0) { return a.quota; }
      const b=p[i+1];
      if (b && a.temperatura!>0 && b.temperatura!<0 && b.quota!>a.quota! && b.quota!-a.quota!<=3500) {
        return a.quota!+(b.quota!-a.quota!)*a.temperatura!/(a.temperatura!-b.temperatura!);
      }
    }
    return null;
  }

  get osservato850(): LivelloOsservato | undefined {
    return this.livelliOsservati.find(l => l.pressione === 850);
  }
  get osservato700(): LivelloOsservato | undefined {
    return this.livelliOsservati.find(l => l.pressione === 700);
  }
  get osservato500(): LivelloOsservato | undefined {
    return this.livelliOsservati.find(l => l.pressione === 500);
  }

  private readonly distruzione$ = new Subject<void>();
  private numeroRichiesta = 0;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {

    this.title =
      'Radiosondaggi e Temperature in Quota - Meteo Campoli';

    this.description =
      'Radiosondaggi di Pratica di Mare e altre stazioni italiane.' +
      'Monitoraggio temperature in quota, umidità e vento.';

    this.keywords =
      'radiosondaggi, radiosondaggi reali, radiosondaggio Pratica di Mare, ' +
      'temperature in quota, temperatura 850 hPa, temperatura 700 hPa, ' +
      'temperatura 500 hPa, NOAA IGRA, Open-Meteo, ' +
      'Campoli Appennino, Sora, zero termico, umidità, vento';

    this.ogUrl =
      'https://meteocampoli.altervista.org' +
      '/dati-attuali/radio-sondaggi';

    this.seo.updateMetaInfo(
      this.title,
      this.description,
      this.keywords,
      this.ogUrl,
      this.ogImage
    );

    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  vaiAllaSezione(id: string): void {
    if (typeof document === 'undefined') { return; }
    const sezione = document.getElementById('mc-rs-' + id);
    if (!sezione) { return; }
    const movimentoRidotto = typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    sezione.scrollIntoView({ behavior: movimentoRidotto ? 'auto' : 'smooth', block: 'start' });
  }

  ngOnInit(): void {
    // Evita timer e richieste live durante la generazione HTML statica.
    if (!isPlatformBrowser(this.platformId)) {
      this.caricamentoSintesi = false;
      return;
    }

    this.utilityService.scrollToSpecifyPosition();

    // Ricarica i dati ogni 30 minuti.
    mcPeriodicTimer(this.mcPeriodicZone, 0, 30 * 60 * 1000)
      .pipe(takeUntil(this.distruzione$))
      .subscribe(() => {
        this.mcZonelessCdr.markForCheck();
        this.caricaDati();
        this.caricaSondeRecenti();
      });

    // Refresh del solo JSON locale: nessuna nuova acquisizione esterna.
    mcPeriodicTimer(this.mcPeriodicZone, 0, 60 * 1000).pipe(takeUntil(this.distruzione$)).subscribe(() => {
        this.mcZonelessCdr.markForCheck();
      this.caricaSintesiCentralizzata(this.sintesiCentralizzata.length === 0);
    });
    this.caricaRadiosondaggi();
  }

  ngOnDestroy(): void {
    this.richiestaSintesi++;
    this.richiestaSondeRecenti++;
    this.richiestaOsservazioni++;
    this.richiestaProfilo++;
    this.distruzione$.next();
    this.distruzione$.complete();
  }

  // Collegamento alla fonte dei radiosondaggi realmente osservati.
  // Il CSV non è richiesto da Angular a causa del CORS di Wyoming.
  readonly urlRadiosondaggiReali =
    'https://weather.uwyo.edu/upperair/sounding.shtml';

  get luogoCorrente(): LocalitaQuota {
    return this.localita[this.localitaSelezionata];
  }

  get oraSelezionata(): OraDisponibile | null {
    return this.oreDisponibili.find(
      ora => ora.indice === this.indiceOraSelezionata
    ) || null;
  }

  get temperatura850(): LivelloQuota | undefined {
    return this.livelli.find(
      l => l.pressione === 850
    );
  }

  get temperatura700(): LivelloQuota | undefined {
    return this.livelli.find(
      l => l.pressione === 700
    );
  }

  get temperatura500(): LivelloQuota | undefined {
    return this.livelli.find(
      l => l.pressione === 500
    );
  }

  cambiaLocalita(valore: string): void {
    const indice = Number(valore);

    if (
      !Number.isInteger(indice) ||
      indice < 0 ||
      indice >= this.localita.length
    ) {
      return;
    }

    this.localitaSelezionata = indice;
    this.caricaDati();
  }

  cambiaOra(valore: string): void {
    const indice = Number(valore);

    if (
      !Number.isInteger(indice) ||
      !this.oreDisponibili.some(
        ora => ora.indice === indice
      )
    ) {
      return;
    }

    this.indiceOraSelezionata = indice;
    this.aggiornaLivelli();
  }

  spostaOra(direzione: number): void {
    const nuovoIndice =
      this.indiceOraSelezionata + direzione;

    if (
      nuovoIndice < 0 ||
      nuovoIndice >= this.oreDisponibili.length
    ) {
      return;
    }

    this.indiceOraSelezionata = nuovoIndice;
    this.aggiornaLivelli();
  }

  tornaOraCorrente(): void {
    if (this.indiceOraCorrente < 0) {
      return;
    }

    this.indiceOraSelezionata =
      this.indiceOraCorrente;

    this.aggiornaLivelli();
  }

  caricaDati(): void {
    const idRichiesta = ++this.numeroRichiesta;
    const luogo = this.luogoCorrente;

    this.caricamento = true;
    this.errore = '';

    const campi: string[] = [];

    this.pressioni.forEach(pressione => {
      campi.push('temperature_' + pressione + 'hPa');
      campi.push('dew_point_' + pressione + 'hPa');
      campi.push('relative_humidity_' + pressione + 'hPa');
      campi.push('wind_speed_' + pressione + 'hPa');
      campi.push('wind_direction_' + pressione + 'hPa');
      campi.push('geopotential_height_' + pressione + 'hPa');
    });

    const params = new HttpParams()
      .set('latitude', String(luogo.latitudine))
      .set('longitude', String(luogo.longitudine))
      .set('hourly', campi.join(','))
      .set('timezone', 'Europe/Rome')
      .set('temperature_unit', 'celsius')
      .set('wind_speed_unit', 'kmh')
      .set('past_hours', '12')
      .set('forecast_hours', '72');

    this.urlRichiesta =
      this.apiUrl + '?' + params.toString();

    this.http.get<RispostaOpenMeteo>(
      this.apiUrl,
      { params: params }
    ).pipe(timeout(25000), takeUntil(this.distruzione$)).subscribe({
      next: risposta => {
        this.mcZonelessCdr.markForCheck();
        if (idRichiesta !== this.numeroRichiesta) {
          return;
        }

        this.caricamento = false;

        if (
          risposta.error ||
          !risposta.hourly ||
          !Array.isArray(risposta.hourly.time) ||
          !risposta.hourly.time.length
        ) {
          this.errore =
            risposta.reason ||
            'Open-Meteo non ha restituito dati validi.';

          this.azzeraDati();
          return;
        }

        // Se stavamo consultando un orario specifico,
        // lo manteniamo dopo l'aggiornamento.
        const vecchiaData =
          this.oraSelezionata?.data || '';

        this.risposta = risposta;

        this.oreDisponibili =
          risposta.hourly.time.map((data, indice) => ({
            indice: indice,
            data: data,
            etichetta: this.formattaDataOra(data)
          }));

        this.indiceOraCorrente =
          this.trovaOraCorrente(
            risposta.hourly.time
          );

        const indicePrecedente =
          this.oreDisponibili.findIndex(
            ora => ora.data === vecchiaData
          );

        this.indiceOraSelezionata =
          indicePrecedente >= 0
            ? indicePrecedente
            : this.indiceOraCorrente;

        this.ultimoAggiornamento =
          new Date().toLocaleString('it-IT', { timeZone: 'Europe/Rome' });

        this.aggiornaLivelli();
      },
      error: errore => {
        this.mcZonelessCdr.markForCheck();
        if (idRichiesta !== this.numeroRichiesta) {
          return;
        }

        console.error(
          'Errore API Open-Meteo:',
          errore
        );

        this.caricamento = false;
        this.errore =
          'Impossibile recuperare le temperature ' +
          'in quota da Open-Meteo.';

        this.azzeraDati();
      }
    });
  }

  private azzeraDati(): void {
    this.risposta = null;
    this.oreDisponibili = [];
    this.indiceOraSelezionata = -1;
    this.indiceOraCorrente = -1;
    this.livelli = [];
    this.zeroTermico = null;
    this.temperaturaMinima = null;
    this.temperaturaMassima = null;
    this.puntiTemperatura = '';
    this.puntiRugiada = '';
  }

  private trovaOraCorrente(
    date: string[]
  ): number {
    const adesso = new Date();

    const formato = new Intl.DateTimeFormat(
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

    const parti = formato.formatToParts(adesso);

    const leggi = (tipo: string): string =>
      parti.find(p => p.type === tipo)?.value || '';

    const adessoLocale =
      leggi('year') + '-' +
      leggi('month') + '-' +
      leggi('day') + 'T' +
      leggi('hour') + ':00';

    let migliore = 0;

    for (let i = 0; i < date.length; i++) {
      if (date[i] <= adessoLocale) {
        migliore = i;
      } else {
        break;
      }
    }

    return migliore;
  }

  private formattaDataOra(data: string): string {
    const parti = data.split('T');
    const dataParti = parti[0].split('-');

    return (
      dataParti[2] + '/' +
      dataParti[1] + '/' +
      dataParti[0] + ' - ' +
      (parti[1] || '').slice(0, 5)
    );
  }

  private valore(
    campo: string,
    indice: number
  ): number | null {
    const valori =
      this.risposta?.hourly?.[campo];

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

  private aggiornaLivelli(): void {
    if (
      !this.risposta?.hourly ||
      this.indiceOraSelezionata < 0
    ) {
      return;
    }

    const indice = this.indiceOraSelezionata;

    this.livelli = this.pressioni.map(pressione => {
      const suffisso = pressione + 'hPa';

      return {
        pressione: pressione,
        quota: this.valore(
          'geopotential_height_' + suffisso,
          indice
        ),
        temperatura: this.valore(
          'temperature_' + suffisso,
          indice
        ),
        rugiada: this.valore(
          'dew_point_' + suffisso,
          indice
        ),
        umidita: this.valore(
          'relative_humidity_' + suffisso,
          indice
        ),
        vento: this.valore(
          'wind_speed_' + suffisso,
          indice
        ),
        direzione: this.valore(
          'wind_direction_' + suffisso,
          indice
        )
      };
    });

    this.calcolaStatistiche();
    this.calcolaGrafico();
  }

  private calcolaStatistiche(): void {
    const validi = this.livelli
      .filter(
        l =>
          l.quota !== null &&
          l.temperatura !== null
      )
      .sort(
        (a, b) => (a.quota as number) -
          (b.quota as number)
      );

    this.zeroTermico = null;
    this.temperaturaMinima = null;
    this.temperaturaMassima = null;

    if (!validi.length) {
      return;
    }

    const temperature = validi.map(
      l => l.temperatura as number
    );

    this.temperaturaMinima =
      Math.min(...temperature);

    this.temperaturaMassima =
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
        this.zeroTermico = za;
        break;
      }

      if (ta > 0 && tb <= 0) {
        const frazione = ta / (ta - tb);

        this.zeroTermico =
          za + (zb - za) * frazione;
        break;
      }
    }
  }

  private puntoX(temperatura: number): number {
    return (
      58 +
      (temperatura - this.temperaturaMinGrafico) /
      (this.temperaturaMaxGrafico -
        this.temperaturaMinGrafico) * 700
    );
  }

  private puntoY(quota: number): number {
    return (
      350 -
      quota / this.quotaMassimaGrafico * 310
    );
  }

  getX(temperatura: number): number {
    return this.puntoX(temperatura);
  }

  getY(quota: number): number {
    return this.puntoY(quota);
  }

  private calcolaGrafico(): void {
    const validi = this.livelli
      .filter(
        l =>
          l.quota !== null &&
          l.temperatura !== null &&
          l.quota >= 0 &&
          l.quota <= this.quotaMassimaGrafico
      )
      .sort(
        (a, b) =>
          (a.quota as number) -
          (b.quota as number)
      );

    this.puntiTemperatura = validi
      .map(
        l =>
          this.puntoX(l.temperatura as number) +
          ',' +
          this.puntoY(l.quota as number)
      )
      .join(' ');

    this.puntiRugiada = validi
      .filter(l => l.rugiada !== null)
      .map(
        l =>
          this.puntoX(l.rugiada as number) +
          ',' +
          this.puntoY(l.quota as number)
      )
      .join(' ');
  }


  cambiaStazioneSondeHub(id: string): void {
    if (!this.stazioniSondeHub.some(s => s.id === id)) { return; }
    this.stazioneSondeHub = id;
    this.sondeRecenti = [];
    this.mostraAltriLanci = false;
    this.chiudiProfiloSonda();
    this.caricaSondeRecenti();
  }

  get nomeStazioneSondeHub(): string {
    return this.stazioniSondeHub.find(s => s.id === this.stazioneSondeHub)?.nome || 'Stazione';
  }

  /** Ultimi lanci associati alla stazione SondeHub selezionata, fino a 48 ore. */
  caricaSondeRecenti(): void {
    const richiesta = ++this.richiestaSondeRecenti;
    this.sondeRecentiCaricamento = true;
    this.sondeRecentiErrore = '';
    const site = this.stazioneSondeHub;
    this.http.get<RispostaSondeRecenti>(this.urlApiSondeRecenti, {
      params: { site: site, last: '172800', _: String(Date.now()) }
    }).pipe(timeout(20000), takeUntil(this.distruzione$)).subscribe({
      next: risposta => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaSondeRecenti) { return; }
        this.sondeRecentiCaricamento = false;
        if (!risposta || !Array.isArray(risposta.sonde)) {
          this.sondeRecentiErrore = 'Risposta SondeHub non valida.';
          return;
        }
        const precedenteUltima = this.sondeRecenti[0]?.seriale;
        this.sondeRecenti = risposta.sonde;
        if (this.serialeProfilo && !this.sondeRecenti.some(s => s.seriale === this.serialeProfilo)) {
          this.chiudiProfiloSonda();
        }
        this.sondeRecentiControllo = risposta.aggiornatoIl || '';
        if (risposta.errore) { this.sondeRecentiErrore = risposta.errore; }
        if (!risposta.errore && this.sondeRecenti.length) {
          const seguiUltima = !this.serialeProfilo || this.serialeProfilo === precedenteUltima;
          this.caricaProfiloSonda(seguiUltima ? this.sondeRecenti[0].seriale : this.serialeProfilo, true);
        }
      },
      error: errore => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaSondeRecenti) { return; }
        this.sondeRecentiCaricamento = false;
        console.error('Errore SondeHub:', errore);
        this.sondeRecenti = [];
        this.sondeRecentiErrore =
          'Lanci della stazione non recuperabili. Controlla sondehub-stazioni.php.';
      }
    });
  }

  /** Carica il profilo osservato della sonda selezionata dal PHP locale. */
  caricaProfiloSonda(seriale: string, forza = false): void {
    if (!this.sondeRecenti.some(s => s.seriale === seriale)) { return; }
    if (!forza && this.serialeProfilo === seriale && this.profiloSonda && !this.caricamentoProfilo) {
      this.chiudiProfiloSonda();
      return;
    }
    const richiesta = ++this.richiestaProfilo;
    this.serialeProfilo = seriale;
    this.profiloSonda = null;
    this.riferimentoMeteostat = null;
    this.calibrazioneInCorso = false;
    this.erroreProfilo = '';
    this.caricamentoProfilo = true;

    const centralizzato = ['16245','16064','16113','16045','16144','16332','16429','16546'].includes(this.stazioneSondeHub);
    const url = centralizzato ? '/assets/php/radiosondaggi-sintesi.php' : this.urlApiProfiloSonda;
    const params = new HttpParams().set('seriale', seriale).set('_', String(Date.now()));
    this.http.get<RispostaProfiloSonda>(url, {
      params: centralizzato ? params.set('profilo','1').set('station',this.stazioneSondeHub) : params
    }).pipe(timeout(30000), takeUntil(this.distruzione$)).subscribe({
      next: dati => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaProfilo) { return; }
        this.caricamentoProfilo = false;
        if (!dati || !Array.isArray(dati.profilo) || dati.errore) {
          this.erroreProfilo = dati?.errore || 'Profilo della radiosonda non disponibile.';
          return;
        }
        this.profiloSonda = {
          ...dati,
          profilo: dati.profilo.filter(p => typeof p.quota === 'number' && Number.isFinite(p.quota))
            .sort((a, b) => a.quota - b.quota)
        };
        if (!this.profiloSonda.profilo.length) {
          this.erroreProfilo = 'Nessun livello utilizzabile per questa radiosonda.';
        } else {
          // Il backend usa lo stesso algoritmo della sintesi; preserva la telemetria originale.
          this.profiloSonda.profilo.forEach(p => {
            const trasmessa = this.pressioneValida(p.pressione) && (!p.pressioneOrigine || p.pressioneOrigine === 'telemetria');
            const ricostruita = centralizzato && p.pressioneOrigine === 'ricostruita' && this.pressioneValida(p.pressioneStimata);
            p.pressioneStimata = trasmessa ? p.pressione : ricostruita ? p.pressioneStimata : null;
            p.pressioneOrigine = trasmessa ? 'telemetria' : ricostruita ? 'ricostruita' : undefined;
          });
        }
      },
      error: err => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaProfilo) { return; }
        this.caricamentoProfilo = false;
        this.erroreProfilo = err?.error?.errore ||
          'Impossibile recuperare il profilo SondeHub. Riprova o consulta il tracciato originale.';
      }
    });
  }

  private pressioneValida(p: number | null | undefined): p is number {
    return typeof p === 'number' && Number.isFinite(p) && p > 0 && p <= 1100;
  }

  get zeroTermicoSondeHub(): number | null {
    const punti = this.profiloSonda?.profilo || [];
    for (let i=1; i<punti.length; i++) {
      const a=punti[i-1], b=punti[i];
      if (a.temperatura == null || b.temperatura == null || b.quota-a.quota > 300) { continue; }
      if (a.temperatura > 0 && b.temperatura <= 0) {
        return a.quota + (b.quota-a.quota)*a.temperatura/(a.temperatura-b.temperatura);
      }
    }
    return null;
  }

  risoluzioneTabella: 250 | 50 = 250;

  cambiaRisoluzioneTabella(risoluzione: 250 | 50): void {
    this.risoluzioneTabella = risoluzione;
  }

  get profiloTabella(): PuntoProfiloSonda[] {
    const punti = this.profiloSonda?.profilo || [];
    return this.risoluzioneTabella === 50 ? punti : punti.filter(p => p.visibile !== false);
  }

  private righeRifProfilo: RispostaProfiloSonda | null = null;
  private righeRifRisoluzione: number = 0;
  private righeRifSelezionate = new Set<PuntoProfiloSonda>();

  evidenziaRigaProfilo(punto: PuntoProfiloSonda): boolean {
    if (this.righeRifProfilo !== this.profiloSonda || this.righeRifRisoluzione !== this.risoluzioneTabella) {
      this.righeRifProfilo = this.profiloSonda;
      this.righeRifRisoluzione = this.risoluzioneTabella;
      this.righeRifSelezionate.clear();
      const righe = this.profiloTabella;
      const livelli = this.livelloProfiloPressione;
      for (const livello of [850, 500]) {
        const attraversamento = livelli.find(l => l.pressione === livello)?.punto;
        if (!attraversamento) continue;
        let migliore: PuntoProfiloSonda | null = null;
        let distanza = Infinity;
        for (const r of righe) {
          if (!this.pressioneValida(r.pressioneStimata) || Math.abs(r.quota - attraversamento.quota) > (this.risoluzioneTabella === 50 ? 100 : 350)) continue;
          const d = Math.abs(r.pressioneStimata - livello);
          if (d < distanza) { migliore = r; distanza = d; }
        }
        if (migliore) this.righeRifSelezionate.add(migliore);
      }
      const zero = this.zeroTermicoSondeHub;
      if (zero !== null) {
        let migliore: PuntoProfiloSonda | null = null;
        let distanza = this.risoluzioneTabella === 50 ? 60 : 300;
        for (const r of righe) {
          const d = Math.abs(r.quota - zero);
          if (d <= distanza) { migliore = r; distanza = d; }
        }
        if (migliore) this.righeRifSelezionate.add(migliore);
      }
    }
    return this.righeRifSelezionate.has(punto);
  }

  get livelloProfiloPressione(): Array<{ pressione: number; punto: PuntoProfiloSonda | null }> {
    const punti=this.profiloSonda?.profilo || [];
    return this.pressioniRiferimentoSonda.map(pressione=>{
      for(let i=0;i<punti.length;i++){
        const a=punti[i], pa=a.pressioneStimata;
        if(!this.pressioneValida(pa)||a.temperatura==null||!Number.isFinite(a.temperatura)){continue;}
        if(Math.abs(pa-pressione)<0.001){return {pressione,punto:a};}
        const b=punti[i+1], pb=b?.pressioneStimata;
        if(!b||!this.pressioneValida(pb)||b.temperatura==null||!Number.isFinite(b.temperatura)||pa<=pb||pa<pressione||pb>pressione||b.quota-a.quota>600){continue;}
        const f=Math.log(pa/pressione)/Math.log(pa/pb);
        const punto:PuntoProfiloSonda={...a,quota:a.quota+f*(b.quota-a.quota),temperatura:a.temperatura+f*(b.temperatura-a.temperatura),umidita:null,pressione:null,pressioneStimata:pressione,interpolato:true,dataUtcFine:b.dataUtc};
        return {pressione,punto};
      }
      return {pressione,punto:null};
    });
  }

  formattaPressioneStimata(valore: number | null | undefined): string {
    return this.pressioneValida(valore) ? Math.round(valore).toLocaleString('it-IT')+' hPa' : 'N/D';
  }

  get orarioProfiloRiferimento(): string | null {
    if (this.profiloSonda?.riferimentoUtc) return this.profiloSonda.riferimentoUtc;
    // For extra stations without a configured barometric reference, use only
    // actually transmitted pressures, if both crossings are present.
    if (!this.profiloSonda || this.profiloSonda.profilo.some(p => p.pressioneOrigine === 'ricostruita')) return null;
    const times = [850, 500].map(level => {
      const punti = this.profiloSonda!.profilo;
      for (let i = 0; i < punti.length; i++) {
        const a = punti[i], b = punti[i+1];
        const pa = a.pressioneStimata, pb = b?.pressioneStimata;
        if (!this.pressioneValida(pa)) continue;
        const t1 = Date.parse(a.dataUtc);
        if (Math.abs(pa-level)<0.001 && Number.isFinite(t1)) return t1;
        if (!b || !this.pressioneValida(pb) || pa<=pb || pa<level || pb>level || b.quota-a.quota<=0 || b.quota-a.quota>300) continue;
        const t2=Date.parse(b.dataUtc);
        if (!Number.isFinite(t1)||!Number.isFinite(t2)||t2<t1||t2-t1>300000) continue;
        return t1+Math.log(pa/level)/Math.log(pa/pb)*(t2-t1);
      }
      return NaN;
    });
    return times.every(v=>Number.isFinite(v)) && times[1]>=times[0] ? new Date((times[0]+times[1])/2).toISOString() : null;
  }

  get originePressioneProfilo(): string {
    return 'Pressione trasmessa dove disponibile; ≈ pressione ricostruita con riferimento barometrico documentato. N/D se non ricostruibile.';
  }

  chiudiProfiloSonda(): void {
    this.richiestaProfilo++;
    this.serialeProfilo = '';
    this.profiloSonda = null;
    this.riferimentoMeteostat = null;
    this.calibrazioneInCorso = false;
    this.caricamentoProfilo = false;
    this.erroreProfilo = '';
  }

  get quotaMaxAsseProfilo(): number {
    const max = this.profiloSonda?.quotaMassima || 5000;
    return Math.max(5000, Math.ceil(max / 5000) * 5000);
  }

  get asseQuoteProfilo(): number[] {
    const max = this.quotaMaxAsseProfilo;
    const risultato: number[] = [];
    for (let q = 0; q <= max; q += 5000) { risultato.push(q); }
    return risultato;
  }

  get puntiGraficoProfilo(): string {
    if (!this.profiloSonda) { return ''; }
    return this.profiloSonda.profilo
      .filter(p => p.temperatura !== null && Number.isFinite(p.temperatura))
      .map(p => `${this.getXProfilo(p.temperatura as number)},${this.getYProfilo(p.quota)}`)
      .join(' ');
  }

  getXProfilo(temperatura: number): number {
    return 58 + (temperatura - this.temperaturaMinProfilo) /
      (this.temperaturaMaxProfilo - this.temperaturaMinProfilo) * 700;
  }

  getYProfilo(quota: number): number {
    return 350 - quota / this.quotaMaxAsseProfilo * 310;
  }

  /** Misura più vicina, entro 125 m: mai interpolazione. */
  livelloProfiloVicino(quota: number): PuntoProfiloSonda | null {
    if (!this.profiloSonda) { return null; }
    let migliore: PuntoProfiloSonda | null = null;
    let distanzaMinima = 125;
    for (const punto of this.profiloSonda.profilo) {
      if (punto.temperatura === null) { continue; }
      const distanza = Math.abs(punto.quota - quota);
      if (distanza <= distanzaMinima) {
        migliore = punto;
        distanzaMinima = distanza;
      }
    }
    return migliore;
  }

  formattaIntero(valore: number): string {
    return valore.toLocaleString('it-IT');
  }

  formattaUmiditaDecimale(valore: number | null | undefined): string {
    return valore == null ? 'N/D' : valore.toLocaleString('it-IT', {
      minimumFractionDigits: 1, maximumFractionDigits: 1
    }) + ' %';
  }

  formattaDataUtc(data: string): string {
    const parsed = new Date(data);
    return isNaN(parsed.getTime())
      ? 'N/D'
      : parsed.toLocaleString('it-IT', {
      timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit', hour12: false
    }) + ' UTC';
  }

  cambiaStazioneOsservata(id: string): void {
    if (!this.stazioniOsservate.some(s => s.id === id)) {
      return;
    }
    this.stazioneOsservata = id;
    this.caricaRadiosondaggi();
  }

  cambiaLancioOsservato(id: string): void {
    if (this.lanciOsservati.some(l => l.id === id)) {
      this.lancioSelezionato = id;
      this.selezioneManualeLancio = true;
    }
  }

  private async caricaNoaa(richiesta: number): Promise<void> {

    const anno = new Date().getUTCFullYear();
    const nome = `${this.stazioneOsservata}-data-beg${anno}.txt.zip`;
    const url = `https://www.ncei.noaa.gov/pub/data/igra/data/data-y2d/${nome}`;
    this.urlArchivioOsservazioni = url;

    try {
      // L'archivio è ZIP: viene scaricato e decompresso nel browser.
      // Se il server NOAA blocca CORS si visualizza un messaggio,
      // senza interferire con la sezione Open-Meteo.
      const buffer = await this.http.get(url, {
        responseType: 'arraybuffer'
      }).pipe(timeout(30000), takeUntil(this.distruzione$)).toPromise();
      if (!buffer) {
        throw new Error('Archivio NOAA vuoto');
      }

      if (richiesta !== this.richiestaOsservazioni) { return; }
      const { unzip, strFromU8 } = await import('fflate');
      if (richiesta !== this.richiestaOsservazioni) { return; }

      // Estrae soltanto il primo file TXT, come nella versione JSZip.
      let nomeDati: string | undefined;
      const files = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
        unzip(new Uint8Array(buffer), {
          filter: entry => {
            if (nomeDati !== undefined || !entry.name.toLowerCase().endsWith('.txt')) {
              return false;
            }
            nomeDati = entry.name;
            return true;
          }
        }, (error, result) => error ? reject(error) : resolve(result));
      });
      if (richiesta !== this.richiestaOsservazioni) { return; }
      if (nomeDati === undefined || !files[nomeDati]) {
        throw new Error('File dati IGRA non presente nello ZIP');
      }
      const testo = strFromU8(files[nomeDati]);

      const lanci = this.leggiArchivioIgra(testo);
      if (richiesta !== this.richiestaOsservazioni) {
        return;
      }
      this.lanciNoaa = lanci.slice(-40).reverse().map(l => ({...l, fonte:'noaa' as const}));
      if (!lanci.length) {
        this.erroreNoaa = 'Non risultano lanci validi';
      }
      this.aggiornaLanciDisponibili();
    } catch (errore) {
      if (richiesta !== this.richiestaOsservazioni) {
        return;
      }
      console.error('Errore archivio IGRA:', errore);
      this.erroreNoaa = 'Download non disponibile (eventuali restrizioni CORS).';
    } finally {
      if (richiesta === this.richiestaOsservazioni) {
        this.caricamentoNoaa = false;
        this.aggiornaLanciDisponibili();
        this.mcZonelessCdr.markForCheck();
      }
    }
  }

  private leggiNumeroIgra(riga: string, da: number, a: number, divisore = 1): number | null {
    const testo = riga.slice(da, a).trim();
    if (!testo) { return null; }
    const valore = Number(testo);
    if (!Number.isFinite(valore) || valore <= -8888) {
      return null;
    }
    return valore / divisore;
  }

  private leggiArchivioIgra(testo: string): LancioOsservato[] {
    const righe = testo.split(/\r?\n/);
    const lanci: LancioOsservato[] = [];
    for (let i = 0; i < righe.length; i++) {
      const intestazione = righe[i];
      if (!intestazione.startsWith('#')) {
        continue;
      }
      const anno = intestazione.slice(13, 17).trim();
      const mese = intestazione.slice(18, 20).trim();
      const giorno = intestazione.slice(21, 23).trim();
      const ora = intestazione.slice(24, 26).trim();
      const numeroLivelli = Number(intestazione.slice(32, 36).trim());
      if (!Number.isInteger(numeroLivelli) || numeroLivelli < 0 || numeroLivelli > 10000) {
        continue;
      }
      const livelli: LivelloOsservato[] = [];
      for (let j = 0; j < numeroLivelli && i + 1 < righe.length; j++) {
        const riga = righe[++i];
        const pressionePa = this.leggiNumeroIgra(riga, 9, 15);
        if (pressionePa === null) {
          continue;
        }
        const temperatura = this.leggiNumeroIgra(riga, 22, 27, 10);
        const depressione = this.leggiNumeroIgra(riga, 34, 39, 10);
        const ventoMs = this.leggiNumeroIgra(riga, 46, 51, 10);
        livelli.push({
          pressione: pressionePa / 100,
          quota: this.leggiNumeroIgra(riga, 16, 21),
          temperatura,
          rugiada: temperatura !== null && depressione !== null
            ? temperatura - depressione : null,
          umidita: this.leggiNumeroIgra(riga, 28, 33, 10),
          vento: ventoMs === null ? null : ventoMs * 3.6,
          direzione: this.leggiNumeroIgra(riga, 40, 45)
        });
      }
      if (ora === '99' || !livelli.some(l => l.temperatura !== null)) {
        continue;
      }
      // Preferisci il livello standard riportato dalla sonda.
      // Non inventare valori per pressioni non osservate.
      const id = `${anno}-${mese}-${giorno}T${ora}:00Z`;
      lanci.push({ id, dataUtc: `${giorno}/${mese}/${anno} - ${ora}:00 UTC`, livelli });
    }
    return lanci;
  }

  formattaTemperatura(
    valore: number | null | undefined
  ): string {
    if (valore === null || valore === undefined) {
      return 'N/D';
    }

    return valore.toLocaleString('it-IT', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }) + ' °C';
  }

  formattaQuota(
    valore: number | null | undefined
  ): string {
    if (valore === null || valore === undefined) {
      return 'N/D';
    }

    return Math.round(valore)
      .toLocaleString('it-IT') + ' m';
  }

  formattaUmidita(
    valore: number | null | undefined
  ): string {
    if (valore === null || valore === undefined) {
      return 'N/D';
    }

    return Math.round(valore) + '%';
  }

  formattaVento(
    valore: number | null | undefined
  ): string {
    if (valore === null || valore === undefined) {
      return 'N/D';
    }

    return valore.toLocaleString('it-IT', {
      maximumFractionDigits: 1
    }) + ' km/h';
  }

  formattaDirezione(
    valore: number | null | undefined
  ): string {
    if (valore === null || valore === undefined) {
      return 'N/D';
    }

    return Math.round(valore) + '°';
  }

  // Inserire all'interno della classe del componente, senza eliminare altri metodi.
  formattaDataItalia(data: string | null | undefined, compatta = false): string {
    if (!data || !data.trim()) { return 'N/D'; }
    const valore = data.trim();
    // Gli archivi NOAA/Wyoming usano anche dd/MM/yyyy - HH:mm UTC.
    const m = valore.match(/^(\d{2})\/(\d{2})\/(\d{4})\s*(?:[-,]\s*)?(\d{2}):(\d{2})(?::(\d{2}))?\s*(?:UTC|Z)?$/i);
    let istante: Date;
    if (m) {
      istante = new Date(Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0)));
    } else {
      // Timestamp ISO senza offset: il contratto dataUtc indica UTC.
      let iso = valore.replace(/\s+UTC$/i, 'Z').replace(/^(\d{4}-\d{2}-\d{2})\s+/, '$1T');
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(iso)) { iso += 'Z'; }
      istante = new Date(iso);
    }
    if (!Number.isFinite(istante.getTime())) { return 'N/D'; }
    const opzioni: Intl.DateTimeFormatOptions = {
      timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    };
    if (!compatta) { opzioni.year = 'numeric'; }
    return new Intl.DateTimeFormat('it-IT', opzioni).format(istante);
  }

}
