import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import {timeout} from 'rxjs/operators';
import {AfterViewInit, Component, OnInit, OnDestroy, Renderer2, ViewChild} from '@angular/core';
import {MatTableDataSource} from '@angular/material/table';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatSort} from '@angular/material/sort';
import {FormBuilder, FormControl} from '@angular/forms';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';
import {HttpClient} from '@angular/common/http';
import {StatisticheStazioneInterface} from './statistiche-stazione.interface';
import {FileService} from '../../service/file.service';
import {forkJoin, Subscription} from 'rxjs';
import {map} from 'rxjs/operators';
import {caricaAnnualiMisti} from '../statistiche-annuali.util';

@Component({
  selector: 'statistiche-stazione-prato',
  templateUrl: './statistiche-stazione-prato.component.html'
})
export class StatisticheStazionePratoComponent implements OnInit, AfterViewInit, OnDestroy {

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  imageLoader = true;
  imageLoaderAnno = true;
  arrResponse: StatisticheStazioneInterface[] = [];
  arrResponseAnno: StatisticheStazioneInterface[] = [];
  displayedColumns: string[] = ['giorno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'umidita', 'pioggia'];
  displayedColumnsAnno: string[] = ['anno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'pioggiaGiornalieraMax', 'pioggia'];
  dataSource = new MatTableDataSource<StatisticheStazioneInterface>(this.arrResponse);
  dataSourceAnno = new MatTableDataSource<StatisticheStazioneInterface>(this.arrResponseAnno);
  isVisible = false;
  isVisibleAnno = false;

  @ViewChild('paginatorMese') paginator!: MatPaginator;
  @ViewChild('paginatorAnno') paginatorAnno!: MatPaginator;

  @ViewChild('sortMese') set sortMese(value: MatSort) {
    if (value) { this.dataSource.sort = value; }
  }
  @ViewChild('sortAnno') sortAnno!: MatSort;

  public pageSize;
  public currentPage;
  public pageSizeAnno;
  public currentPageAnno = 1;
  public totalSize;
  pageEvent: PageEvent;
  pageEventAnno: PageEvent;

  // Array dei nomi dei mesi
  months: string[] = [
    'Gennaio',   // 0
    'Febbraio',  // 1
    'Marzo',     // 2
    'Aprile',    // 3
    'Maggio',    // 4
    'Giugno',    // 5
    'Luglio',    // 6
    'Agosto',    // 7
    'Settembre', // 8
    'Ottobre',   // 9
    'Novembre',  // 10
    'Dicembre'   // 11
  ];

  csvDataMese: any[] = [];  // I dati CSV mese caricati
  csvDataAnno: any[] = [];  // I dati CSV anno caricati
  csvDataMonthly: any[] = [];  // I dati CSV caricati ordinati
  month: string;
  year: number;
  yearMonth: number;
  today: Date;
  precYear: number;
  dateControl = new FormControl(new Date());  // Imposta la data odierna
  dateControlAnnuale = new FormControl(new Date());  // Imposta la data odierna
  csvUrlMese: string;  // URL del file CSV
  csvAnnoPath: string;  // URL del file CSV anno
  currentMonthIndex = new Date().getMonth(); // 0..11
  startYear = 2024;
  availableYears: number;
  currentYearIndex: number;

  // Configurazione della fonte mensile: da settembre 2026 incluso.
  // Impostare ecowittAttivo a false per tornare ai CSV per tutti i mesi.
  private readonly ecowittAttivo = true;
  private readonly ecowittDalMese = 202609; // formato YYYYMM
  fonteMese = '';
  avvisoMese = '';
  dettagliEcowitt = '';
  private richiestaMese: Subscription;
  private readonly endpointPrato = '/assets/php/ecowitt-prato-statistiche.php';

  ngOnDestroy(): void {
    if (this.richiestaMese) { this.richiestaMese.unsubscribe(); }
  }

  private usaEcowitt(): boolean {
    const periodo = this.year * 100 + Number(this.month);
    return this.ecowittAttivo && periodo >= this.ecowittDalMese;
  }

  private normalizzaRigaEcowitt(r: any, giorno: string): StatisticheStazioneInterface {
    const val = (key: string): string => {
      const v = r[key];
      return v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : String(v);
    };
    return {
      giorno, tempMin: val('tempMin'), tempMax: val('tempMax'),
      tempMedia: val('tempMedia'), ventoMax: val('ventoMax'),
      umiditaMin: val('umiditaMin'), umiditaMax: val('umiditaMax'),
      pressioneMin: val('pressioneMin'), pressioneMax: val('pressioneMax'),
      pioggia: val('pioggia'), pioggiaMese: val('pioggiaMese'), pioggiaAnno: val('pioggiaAnno')
    };
  }

  private loadEcowittMeseData(): void {
    this.fonteMese = 'Archivio Ecowitt';
    this.imageLoader = true;
    this.isVisible = false;
    this.arrResponse = [];
    this.dataSource.data = [];
    const anno = this.year;
    const mese = Number(this.month);
    const url = `${this.endpointPrato}?anno=${anno}&mese=${mese}&ngsw-bypass=1`;
    this.richiestaMese = this.http.get<any>(url).subscribe({
      next: (res) => {
        if (!res || res.success !== true || Number(res.anno) !== anno ||
          Number(res.mese) !== mese || !Array.isArray(res.giornalieri)) {
          this.fallbackEcowitt('Risposta Ecowitt non valida.');
          return;
        }
        if (!res.giornalieri.length) {
          this.fallbackEcowitt('Nessuna giornata Ecowitt archiviata.');
          return;
        }
        const giorni = res.giornalieri.slice().sort((a, b) => String(a.data).localeCompare(String(b.data)));
        const righe: StatisticheStazioneInterface[] = giorni.map(r => Object.assign(
          this.normalizzaRigaEcowitt(r, String(r.giorno).padStart(2, '0')),
          { provvisorio: r.provvisorio === true }
        ));
        if (res.riepilogo && Number(res.riepilogo.giorniRiepilogo ?? res.riepilogo.giorniChiusiDisponibili) > 0) {
          righe.push(this.normalizzaRigaEcowitt(res.riepilogo, 'Mensile'));
        }
        const mancanti = Array.isArray(res.giorniMancanti) ? res.giorniMancanti : [];
        const incompleti = giorni.filter(r => !r.provvisorio && (Number(r.completezzaPercento) < 100 ||
          (r.campioniParametri && Object.keys(r.campioniParametri).some(k =>
            Number(r.campioniParametri[k]) < Number(r.campioniAttesi)))));
        const senzaEstremi = giorni.filter(r => !r.provvisorio && r.estremiUfficiali !== true);
        const cicli = Array.from(new Set(giorni.map(r => r.ciclo).filter(Boolean))).join(' / ');
        const provvisorio = giorni.find(r => r.provvisorio === true);
        this.dettagliEcowitt = `Risoluzione: ${cicli || 'n.d.'}`;
        if (provvisorio) {
          const ultimo = new Date(provvisorio.ultimoCampione || provvisorio.aggiornatoAlle);
          this.dettagliEcowitt += (Number.isFinite(ultimo.getTime())
            ? ' · Ultima rilevazione ' + ultimo.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome'}) : '');
        }
        const note: string[] = [];
        if (mancanti.length) { note.push('Giornate non archiviate: ' + mancanti.map(d => String(d).slice(-2)).join(', ')); }
        if (incompleti.length) { note.push('Campioni incompleti: ' + incompleti.map(r => r.giorno).join(', ')); }
        if (senzaEstremi.length) { note.push('Estremi ufficiali non disponibili: ' + senzaEstremi.map(r => r.giorno).join(', ')); }
        // if (res.riepilogo && res.riepilogo.parziale) { note.push('Riepilogo mensile parziale.'); }
        this.avvisoMese = note.join(' · ');
        this.arrResponse = righe;
        this.dataSource.data = righe;
        this.yearMonth = anno;
        this.currentPage = mese - 1;
        this.imageLoader = false;
        this.isVisible = true;
      },
      error: () => this.fallbackEcowitt('Archivio Ecowitt non raggiungibile.')
    });
  }

  private fallbackEcowitt(messaggio: string): void {
    this.avvisoMese = messaggio + ' Tentativo con CSV originale.';
    this.dettagliEcowitt = '';
    this.fonteMese = 'CSV originale (fallback)';
    this.loadCSVOriginaleMeseData();
  }

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService, private http: HttpClient, public renderer: Renderer2,
              private fb: FormBuilder, private fileService: FileService) {
    this.title = 'Statistiche Stazione Loc.Prato - Meteo Campoli';
    this.description = 'Riepilogo stazione meteo campoli appennino località prato. Tutte le statistiche complete per ogni giorno, mese ed anno';
    this.keywords = 'staatistiche meteo campoli, statistiche stazione prato campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/riepilogo/stazione-prato';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();

  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
    this.today = new Date();
    this.availableYears = this.today.getFullYear() - this.startYear + 1; // es. 2013..2026
    this.currentYearIndex = this.today.getFullYear() - this.startYear;
    this.year = this.today.getFullYear();
    this.yearMonth = this.year;
    this.month = (this.today.getMonth() + 1).toString();
    this.currentPage = this.today.getMonth();
    if (Number(this.month) <= 9) {
      this.month = '0' + this.month.toString();
    }
    if (this.mcIsBrowser) {
      this.loadCSVMeseData();
      this.loadCSVAnnoData();
    } else {
      this.imageLoader = false;
      this.imageLoaderAnno = false;
    }
  }

  cambiaPeriodoStorico(data: Date): void {
    this.dateControl.setValue(data);
    this.filterData(data);
  }

  ngAfterViewInit() {
    this.dataSource.paginator = null;

    this.dataSourceAnno.paginator = this.paginatorAnno;
    this.dataSourceAnno.sort = this.sortAnno;
  }

  // ==============================
//  ANNO (riepilogo annuale)
// ==============================
  notaAnnuale = '';

  async loadCSVAnnoData(): Promise<void> {
    this.imageLoaderAnno = true;
    this.isVisibleAnno = false;
    const storici: StatisticheStazioneInterface[] = [
      {
        anno: '2025',
        tempMin: '-5.0',
        tempMax: '36.0',
        tempMedia: '13.2',
        ventoMax: '67',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1030.1',
        pressioneMin: '994.4',
        pioggiaMaxEvento: '71.2',
        pioggia: '1260.4'
      },
      {
        anno: '2024',
        tempMin: '-4.1',
        tempMax: '36.7',
        tempMedia: '13.7',
        ventoMax: '62',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1033.2',
        pressioneMin: '989.2',
        pioggiaMaxEvento: '58.3',
        pioggia: '1190.3'
      }
    ];
    // Gli anni fissi restano disponibili anche se il server non risponde.
    this.arrResponseAnno = storici;
    this.dataSourceAnno.data = storici;
    try {
      const risultato = await caricaAnnualiMisti({
        stazione: 'prato',
        attivo: this.ecowittAttivo,
        dalMese: this.ecowittDalMese,
        storici,
        leggiCsv: async anno => {
          const testo = await this.fileService.getCSV(`assets/storico-prato/${anno}.csv`).pipe(timeout(20000)).toPromise();
          return this.fileService.parseCSV(testo, ',');
        },
        leggiApi: (anno, mese) => this.http.get<any>(`${this.endpointPrato}?anno=${anno}&mese=${mese}&ngsw-bypass=1`).pipe(timeout(10000)).toPromise(),
        pressione: x => this.calculateSeaLevelPressure(x, 586)
      });
      this.arrResponseAnno = risultato.righe;
      this.dataSourceAnno.data = risultato.righe;
      this.notaAnnuale = risultato.nota;
    } catch {
      this.notaAnnuale = 'Aggiornamento annuale non disponibile. Anni storici conservati.';
    } finally {
      this.imageLoaderAnno = false;
      this.isVisibleAnno = true;
    }
  }


// ==============================
//  MESE (riepilogo giornaliero + riga Mensile)
// ==============================
  loadCSVMeseData(): void {
    if (this.richiestaMese) { this.richiestaMese.unsubscribe(); }
    this.avvisoMese = '';
    this.dettagliEcowitt = '';
    this.yearMonth = this.year;
    this.dataSource.paginator = null;
    if (this.usaEcowitt()) {
      this.loadEcowittMeseData();
    } else {
      this.fonteMese = 'CSV originale';
      this.loadCSVOriginaleMeseData();
    }
  }

  private loadCSVOriginaleMeseData(): void {
    this.imageLoader = true;
    this.isVisible = false;

    // IMPORTANT: reset per evitare accumuli su cambio mese/anno
    this.arrResponse = [];
    this.dataSource.data = [];

    this.csvUrlMese = `assets/storico-prato/${this.year}${this.month}.csv`;

    // Contenitore aggregati giornalieri
    const daily: {
      [dayKey: string]: {
        giorno: string;
        tempMin: number;
        tempMax: number;
        tempSum: number;
        tempCount: number;

        ventoMax: number;

        urMin: number;
        urMax: number;

        pressMin: number;
        pressMax: number;

        pioggiaGiornoMax: number; // nel tuo CSV sembra “cumulata giorno”: uso max come facevi
        pioggiaMese: number;      // cumulata mese (ultimo valore utile)
        pioggiaAnno: number;      // cumulata anno (ultimo valore utile)
      };
    } = {};

    // Per media mensile “vera” su tutte le righe (non media delle medie giornaliere)
    let monthTempSum = 0;
    let monthTempCount = 0;

    this.richiestaMese = this.fileService.getCSV(this.csvUrlMese).subscribe({
      next: (csvText) => {
        this.csvDataMese = this.fileService.parseCSV(csvText, ',');

        for (const row of this.csvDataMese) {
          const dateObj = new Date(row.ora);
          if (Number.isNaN(dateObj.getTime())) {
            continue; // riga senza data valida
          }

          // Filtra per mese selezionato (dovrebbe già essere così, ma teniamolo)
          if (dateObj.getMonth() !== Number(this.month) - 1 || dateObj.getFullYear() !== this.year) {
            continue;
          }

          const dayKey = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1)
            .toString()
            .padStart(2, '0')}-${dateObj.getDate().toString().padStart(2, '0')}`;

          const dayLabel = dateObj.getDate().toString().padStart(2, '0');

          const t = parseFloat(row['Temperatura esterna(℃)']);
          const wind = parseFloat(row['Raffica(km/h)']) || 0;

          const urVal = parseFloat(row['Umidità esterna(%)']);
          const stationPress = parseFloat(row['Pressione ass.(hpa)']);
          const press = !Number.isNaN(stationPress)
            ? this.calculateSeaLevelPressure(stationPress, 586)
            : NaN;

          const rainDay = parseFloat(row['Piog. Giorno(mm)']) || 0;
          const rainMese = parseFloat(row['Pioggia mensile(mm)']) || 0;
          const rainAnno = parseFloat(row['Pioggia annuale(mm)']) || 0;

          // mese: media vera su tutte le righe
          if (!Number.isNaN(t)) {
            monthTempSum += t;
            monthTempCount++;
          }

          if (!daily[dayKey]) {
            // Inizializzazione con valori “sicuri”
            daily[dayKey] = {
              giorno: dayLabel,
              tempMin: Number.isNaN(t) ? Infinity : t,
              tempMax: Number.isNaN(t) ? -Infinity : t,
              tempSum: Number.isNaN(t) ? 0 : t,
              tempCount: Number.isNaN(t) ? 0 : 1,

              ventoMax: wind,

              urMin: Number.isNaN(urVal) ? Infinity : urVal,
              urMax: Number.isNaN(urVal) ? -Infinity : urVal,

              pressMin: Number.isNaN(press) ? Infinity : press,
              pressMax: Number.isNaN(press) ? -Infinity : press,

              pioggiaGiornoMax: rainDay,
              pioggiaMese: rainMese,
              pioggiaAnno: rainAnno
            };
          } else {
            // Temperature
            if (!Number.isNaN(t)) {
              daily[dayKey].tempMin = Math.min(daily[dayKey].tempMin, t);
              daily[dayKey].tempMax = Math.max(daily[dayKey].tempMax, t);
              daily[dayKey].tempSum += t;
              daily[dayKey].tempCount++;
            }

            // vento max
            daily[dayKey].ventoMax = Math.max(daily[dayKey].ventoMax, wind);

            // umidità min/max
            if (!Number.isNaN(urVal)) {
              daily[dayKey].urMin = Math.min(daily[dayKey].urMin, urVal);
              daily[dayKey].urMax = Math.max(daily[dayKey].urMax, urVal);
            }

            // pressione min/max
            if (!Number.isNaN(press)) {
              daily[dayKey].pressMin = Math.min(daily[dayKey].pressMin, press);
              daily[dayKey].pressMax = Math.max(daily[dayKey].pressMax, press);
            }

            // pioggia giorno: nel tuo codice usi max (probabilmente perché è già “cumulata giorno”)
            daily[dayKey].pioggiaGiornoMax = Math.max(daily[dayKey].pioggiaGiornoMax, rainDay);

            // cumulati mese/anno: tieni l’ultimo valore (di solito cresce)
            daily[dayKey].pioggiaMese = rainMese;
            daily[dayKey].pioggiaAnno = rainAnno;
          }
        }

        // Trasformo in array ordinato per giorno
        const daysSorted = Object.keys(daily).sort(); // YYYY-MM-DD => ordine corretto
        const result: StatisticheStazioneInterface[] = daysSorted.map((k) => {
          const d = daily[k];

          const tMin = d.tempMin !== Infinity ? d.tempMin : null;
          const tMax = d.tempMax !== -Infinity ? d.tempMax : null;
          const tAvg = d.tempCount ? (d.tempSum / d.tempCount) : null;

          return {
            giorno: d.giorno,
            tempMin: tMin !== null ? tMin.toFixed(1) : null,
            tempMax: tMax !== null ? tMax.toFixed(1) : null,
            tempMedia: tAvg !== null ? tAvg.toFixed(1) : null,
            ventoMax: d.ventoMax.toFixed(0),
            umiditaMin: d.urMin !== Infinity ? d.urMin.toFixed(0) : null,
            umiditaMax: d.urMax !== -Infinity ? d.urMax.toFixed(0) : null,
            pressioneMin: d.pressMin !== Infinity ? d.pressMin.toFixed(1) : null,
            pressioneMax: d.pressMax !== -Infinity ? d.pressMax.toFixed(1) : null,
            pioggia: d.pioggiaGiornoMax.toFixed(1),
            pioggiaMese: d.pioggiaMese.toFixed(1),
            pioggiaAnno: d.pioggiaAnno.toFixed(1)
          };
        });

        // Riepilogo mensile (estremi + media mensile vera)
        const numeric = (v: any) => (v === null || v === undefined || v === '' ? NaN : parseFloat(v));

        const tempMinEstrema = Math.min(...result.map(r => numeric(r.tempMin)).filter(v => !Number.isNaN(v)));
        const tempMaxEstrema = Math.max(...result.map(r => numeric(r.tempMax)).filter(v => !Number.isNaN(v)));
        const ventoMaxEstremo = Math.max(...result.map(r => numeric(r.ventoMax)).filter(v => !Number.isNaN(v)));

        const umiditaEstremaMin = Math.min(...result.map(r => numeric(r.umiditaMin)).filter(v => !Number.isNaN(v)));
        const umiditaEstremaMax = Math.max(...result.map(r => numeric(r.umiditaMax)).filter(v => !Number.isNaN(v)));

        const pressioneEstremaMin = Math.min(...result.map(r => numeric(r.pressioneMin)).filter(v => !Number.isNaN(v)));
        const pressioneEstremaMax = Math.max(...result.map(r => numeric(r.pressioneMax)).filter(v => !Number.isNaN(v)));

        // pioggia mese: prendo l’ultimo valore disponibile del cumulato mese
        const lastRainMese = result.length ? (result[result.length - 1].pioggiaMese ?? null) : null;

        const tempMediaMensileVera =
          monthTempCount ? (monthTempSum / monthTempCount).toFixed(1) : null;

        result.push({
          giorno: 'Mensile',
          tempMin: Number.isFinite(tempMinEstrema) ? tempMinEstrema.toFixed(1) : null,
          tempMax: Number.isFinite(tempMaxEstrema) ? tempMaxEstrema.toFixed(1) : null,
          tempMedia: tempMediaMensileVera,
          ventoMax: Number.isFinite(ventoMaxEstremo) ? ventoMaxEstremo.toFixed(0) : '0',
          umiditaMin: Number.isFinite(umiditaEstremaMin) ? umiditaEstremaMin.toFixed(0) : null,
          umiditaMax: Number.isFinite(umiditaEstremaMax) ? umiditaEstremaMax.toFixed(0) : null,
          pressioneMin: Number.isFinite(pressioneEstremaMin) ? pressioneEstremaMin.toFixed(1) : null,
          pressioneMax: Number.isFinite(pressioneEstremaMax) ? pressioneEstremaMax.toFixed(1) : null,
          pioggia: lastRainMese
        });

        this.arrResponse = result;
        this.dataSource.data = this.arrResponse;

        // Mantieni coerente l’header (mese/anno mostrati)
        this.yearMonth = this.year;

        // Se il paginator lo usi come “cambio mese”:
        // pageIndex deve essere 0..11 (mese)
        this.currentPage = Number(this.month) - 1;

        // Se vuoi: abilita frecce solo quando esiste file mese:
        if (this.paginator) {
          // lunghezza 12 pagine (mesi)
          this.paginator.length = 3;
        }

        this.imageLoader = false;
        this.isVisible = true;
        this.utilityService.scrollToSpecifyPosition();
      },
      error: () => {
        // File mese inesistente
        this.arrResponse = [];
        this.dataSource.data = [];

        if (this.paginator) {
          this.paginator.length = 3; // mantieni comunque 12 mesi
        }

        this.imageLoader = false;
        this.isVisible = true;
        this.utilityService.scrollToSpecifyPosition();
      }
    });
  }


  // Funzione per calcolare il colore in base al valore
  getCellColor(value: number): string {
    const minValue = -20.0;  // Valore minimo (blu)
    const maxValue = 50.0; // Valore massimo (rosso scuro)
    if (value <= 5) {
      // Transizione da blu a verdino (0°C)
      const normalizedValue = (value - minValue) / (5 - minValue); // Normalizza tra -20 e 0
      const blue = Math.floor(255 * (1 - normalizedValue) * 3);  // Blu scuro a verdino
      const green = Math.floor(255 * normalizedValue);       // Aumenta il verde verso 0°C
      return 'rgb(0, ' + green.toString() + ', ' + blue.toString() + ')';

    } else {
      // Transizione da verdino a rosso (0°C a 40°C)
      const normalizedValue = (value - 0) / (maxValue - 0); // Normalizza tra 0 e 40
      const red = Math.floor(255 * normalizedValue);        // Aumenta il rosso verso 40°C
      const green = Math.floor(255 * (1 - normalizedValue) - 20); // Diminuisce il verde
      return 'rgb(' + red.toString() + ', ' + green.toString() + ', 0)';
    }
  }

  // Funzione per calcolare il colore in base al valore
  // Funzione per calcolare il colore in base al valore
  getPioggiaColor(value: number): string {
    const minValue = 0;   // Valore minimo (celestino)
    const midValue = 0.5; // Valore medio (verdino)
    const maxValue = 150; // Valore massimo (rosso scuro)

    if (value <= midValue) {
      // Transizione da celestino a verdino (0 a 0.5)
      const normalizedValue = value / midValue; // Normalizza tra 0 e 0.5
      const red = Math.floor(173 * (1 - normalizedValue)); // Diminuisce il blu (celestino -> verdino)
      const green = Math.floor(216 * normalizedValue);     // Aumenta il verde (celestino -> verdino)
      return 'rgb(' + red.toString() + ', 230, 230)';
    } else {
      // Transizione da verdino a rosso scuro (0.5 a 200)
      const normalizedValue = (value - midValue) / (maxValue - midValue); // Normalizza tra 0.5 e 200
      const red = Math.floor(139 * normalizedValue + 0 * (1 - normalizedValue));  // Aumenta il rosso (verdino -> rosso scuro)
      const green = Math.floor(255 * (1 - normalizedValue)); // Diminuisce il verde (verdino -> rosso scuro)
      return 'rgb(' + red.toString() + ', ' + green.toString() + ', 180)';
    }
  }

  // Funzione per calcolare il colore in base al valore
  getUmiditaColor(value: number): string {
    const minValue = 0;   // Valore minimo (celestino)
    const midValue = 0.5; // Valore medio (verdino)
    const maxValue = 100; // Valore massimo (rosso scuro)

    if (value <= midValue) {
      // Transizione da celestino a verdino (0 a 0.5)
      const normalizedValue = value / midValue; // Normalizza tra 0 e 0.5
      const red = Math.floor(173 * (1 - normalizedValue)); // Diminuisce il blu (celestino -> verdino)
      const green = Math.floor(216 * normalizedValue);     // Aumenta il verde (celestino -> verdino)
      return 'rgb(' + red.toString() + ', 230, 230)';
    } else {
      // Transizione da verdino a rosso scuro (0.5 a 200)
      const normalizedValue = (value - midValue) / (maxValue - midValue); // Normalizza tra 0.5 e 200
      const red = Math.floor(139 * normalizedValue + 0 * (1 - normalizedValue));  // Aumenta il rosso (verdino -> rosso scuro)
      const green = Math.floor(255 * (1 - normalizedValue)); // Diminuisce il verde (verdino -> rosso scuro)
      return 'rgb(' + red.toString() + ', ' + green.toString() + ', 127)';
    }
  }

  // Funzione per calcolare il colore in base al valore (transizione bianco -> grigio -> rosso)
  getVentoColor(value: number): string {
    const minValue = 0;    // Valore minimo (bianco)
    const midValue = 70;   // Valore intermedio (inizio transizione verso rosso)
    const maxValue = 150;  // Valore massimo (rosso)

    if (value <= minValue) {
      return 'rgb(255, 255, 255)'; // Bianco
    } else if (value >= maxValue) {
      return 'rgb(255, 0, 0)'; // Rosso
    } else if (value <= midValue) {
      // Transizione da bianco a grigio
      const normalizedValue = (value - minValue) / (midValue - minValue);
      const gray = Math.floor(255 * (1 - normalizedValue) + 80); // Dal bianco (255) al grigio (0)

      return `rgb(${gray}, ${gray}, ${gray})`; // Colore da bianco a grigio
    } else {
      // Transizione da grigio a rosso
      const normalizedValue = (value - midValue) / (maxValue - midValue);
      const red = Math.floor(255 * normalizedValue);  // Aumenta il rosso da 0 a 255
      const gray = Math.floor(255 * (1 - normalizedValue) - 110); // Diminuisce grigio da 255 a 0

      return `rgb(255, ${red}, ${gray})`; // Da grigio a rosso
    }
  }

  // Funzione per calcolare il colore in base al valore (transizione bianco -> grigio -> rosso)
  getPressioneColor(value: number): string {
    const minValue = 1040;   // Valore massimo (celestino)
    const midValue = 1010; // Valore medio (verdino)
    const maxValue = 980; // Valore minimo (rosso scuro)

    if (value <= midValue) {
      // Transizione da celestino a verdino (0 a 0.5)
      const normalizedValue = value / midValue; // Normalizza tra 0 e 0.5
      const red = Math.floor(173 * (1 - normalizedValue)); // Diminuisce il blu (celestino -> verdino)
      const green = Math.floor(216 * normalizedValue);     // Aumenta il verde (celestino -> verdino)
      return 'rgb(' + red.toString() + ', 230, 230)';
    } else {
      // Transizione da verdino a rosso scuro (0.5 a 200)
      const normalizedValue = (value - midValue) / (maxValue - midValue); // Normalizza tra 0.5 e 200
      const red = Math.floor(139 * normalizedValue + 0 * (1 - normalizedValue));  // Aumenta il rosso (verdino -> rosso scuro)
      const green = Math.floor(255 * (1 - normalizedValue)); // Diminuisce il verde (verdino -> rosso scuro)
      return 'rgb(' + red.toString() + ', ' + green.toString() + ', 127)';
    }
  }

  // Funzione per calcolare la Pressione al Livello del Mare (SLP)
  calculateSeaLevelPressure(stationPressure: number, elevationInMeters: number): number {
    const tempRatio = 288 / (288 - 0.0065 * elevationInMeters);
    const seaLevelPressure = stationPressure * Math.pow(tempRatio, 5.2561);
    // -5 inserito ad occhio confronto alla mia
    return seaLevelPressure - 5;
  }

  // Funzione per ottenere il nome del mese da un numero
  getMonthName(monthNumber: string): string {
    // Converti il numero di mese da stringa a numero (esempio "08" -> 7)
    const monthIndex = parseInt(monthNumber, 10) - 1;

    // Verifica se il mese è valido
    if (monthIndex >= 0 && monthIndex < 12) {
      return this.months[monthIndex];
    } else {
      return 'Mese non valido';
    }
  }

  // Quando viene selezionato un anno
  chosenYearHandler(normalizedYear: Date, datepicker: any) {
    const ctrlValue = new Date(normalizedYear.getFullYear(), this.dateControl.value.getMonth(), 1);
    this.dateControl.setValue(ctrlValue);
  }

  // Quando viene selezionato un anno
  chosenYearHandlerAnnuale(normalizedYear: Date, datepicker: any) {
    const ctrlValue = new Date(normalizedYear.getFullYear(), this.dateControl.value.getMonth(), 1);
    this.dateControl.setValue(ctrlValue);
  }

  // Quando viene selezionato un mese
  chosenMonthHandler(normalizedMonth: Date, datepicker: any) {
    const ctrlValue = new Date(normalizedMonth.getFullYear(), normalizedMonth.getMonth(), 1);
    this.dateControl.setValue(ctrlValue);
    datepicker.close();  // Chiude il selettore
  }


  // Filtra i dati CSV per mese e anno
  filterData(selectedDate = this.dateControl.value, onlyYear?: boolean) {

    if (!selectedDate) {
      return;
    }


    this.month = (selectedDate.getMonth() + 1).toString();  // I mesi vanno da 0 a 11
    if (Number(this.month) <= 9) {
      this.month = '0' + this.month.toString();
    }
    this.year = selectedDate.getFullYear();
    if (this.year === 2025) {
      this.currentPageAnno = 1;
    } else {
      if (this.year < 2025) {
        this.currentPageAnno = 0;
      }
    }
    if (!onlyYear) {
      this.loadCSVMeseData();
    }
    /*if (this.year !== this.precYear) {
      this.arrResponseAnno = [];
      this.loadCSVAnnoData();
    }*/
    this.precYear = this.year;
  }

  public handlePageAnno(e: any) {
    this.currentPageAnno = e.pageIndex;
    this.paginatorAnno.length = 400;
    this.dataSourceAnno.paginator = this.paginatorAnno;
    const selectedDate = new Date(e.pageIndex < e.previousPageIndex ? this.year - 1 : this.year + 1, this.dateControl.value.getMonth()); // Anno, mese (da 0)
    // this.dateControl.setValue(selectedDate);
    this.filterData(selectedDate, true);
  }

  handleMonthPager(e: PageEvent) {
    // direzione: se vai a 0 -> indietro, se vai a 2 -> avanti
    const goPrev = e.pageIndex < e.previousPageIndex;
    const delta = goPrev ? -1 : +1;

    // calcola nuova data mese
    const cur = this.dateControl?.value ?? new Date();
    const next = new Date(cur.getFullYear(), cur.getMonth() + delta, 1);

    // aggiorna form control + year/month coerenti
    this.dateControl.setValue(next);
    this.year = next.getFullYear();
    this.month = (next.getMonth() + 1).toString().padStart(2, '0');
    this.yearMonth = this.year;

    // ricarica mese
    this.loadCSVMeseData();

    // se cambia anno, ricarica annuale
    /*if (this.precYear !== this.year) {
      this.precYear = this.year;
      this.loadCSVAnnoData();
    }*/

    // IMPORTANTISSIMO: rimetti il paginator al centro (così frecce sempre attive)
    // setTimeout per evitare ExpressionChangedAfterItHasBeenChecked
    setTimeout(() => {
      if (this.paginator) { this.paginator.pageIndex = 1; }
    });
  }

  handleYearPage(e: PageEvent) {
    const year = this.startYear + e.pageIndex;
    const selectedDate = new Date(year, this.dateControl.value.getMonth(), 1);
    this.filterData(selectedDate, true);
  }
}
