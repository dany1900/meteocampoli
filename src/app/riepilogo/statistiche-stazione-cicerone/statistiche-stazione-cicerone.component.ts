import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {timeout} from 'rxjs/operators';
import {Component, OnInit, Renderer2, ChangeDetectionStrategy} from '@angular/core';
import {FormBuilder, FormControl} from '@angular/forms';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';
import { HttpClient } from '@angular/common/http';
import {StatisticheStazioneInterface} from './statistiche-stazione.interface';
import {FileService} from '../../service/file.service';
import {forkJoin} from 'rxjs';
import {map} from 'rxjs/operators';
import {caricaAnnualiMisti} from '../statistiche-annuali.util';

@Component({
    selector: 'statistiche-stazione-cicerone',
    templateUrl: './statistiche-stazione-cicerone.component.html',
    styleUrls: ['./statistiche-stazione-cicerone.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StatisticheStazioneCiceroneComponent implements OnInit {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  // Archivio automatico ItaliaMeteo: mese iniziale nel formato AAAAMM.
  private readonly italiameteoAttivo = true;
  private readonly italiameteoDalMese = 202612;

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  imageLoader = true;
  imageLoaderAnno = true;
  arrResponse: StatisticheStazioneInterface[] = [];
  arrResponseAnno: StatisticheStazioneInterface[] = [];
  displayedColumns: string[] = ['giorno', 'tempMin', 'tempMax', 'tempMedia', 'umidita', 'pioggia'];
  displayedColumnsAnno: string[] = ['anno', 'tempMin', 'tempMax', 'tempMedia', 'pioggia'];
  dataSource = { data: this.arrResponse };
  dataSourceAnno = { data: this.arrResponseAnno };
  isVisible = false;
  isVisibleAnno = false;



  public pageSize;
  public currentPage;
  public pageSizeAnno;
  public currentPageAnno = 2;
  public totalSize;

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
  precYear: number;
  today: Date;
  dateControl = new FormControl(new Date());  // Imposta la data odierna
  dateControlAnnuale = new FormControl(new Date());  // Imposta la data odierna
  csvUrlMese: string;  // URL del file CSV
  csvAnnoPath: string;  // URL del file CSV anno
  startYear = 2023;
  availableYears: number;
  currentYearIndex: number;

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService, private http: HttpClient, public renderer: Renderer2,
              private fb: FormBuilder, private fileService: FileService) {
    this.title = 'Statistiche Stazione Loc.Cicerone - Meteo Campoli';
    this.description = 'Riepilogo stazione meteo campoli appennino località cicerone. Tutte le statistiche complete per ogni giorno, mese ed anno';
    this.keywords = 'staatistiche meteo campoli, statistiche stazione cicerone campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/riepilogo/stazione-cicerone';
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
    this.loadCSVMeseData();
    this.loadCSVAnnoData();
  }


  notaAnnuale = '';

  async loadCSVAnnoData(): Promise<void> {
    this.imageLoaderAnno = true;
    this.isVisibleAnno = false;
    const storici: StatisticheStazioneInterface[] = [
      {
        anno: '2025',
        tempMin: '-4.3',
        tempMax: '34.5',
        tempMedia: '12.6',
        pioggia: '1589.5'
      },
      {
        anno: '2024',
        tempMin: '-2.5',
        tempMax: '36.4',
        tempMedia: '13.4',
        pioggia: '1467.6'
      },
      {
        anno: '2023',
        tempMin: '-3.3',
        tempMax: '36.9',
        tempMedia: '12.9',
        pioggia: '1717.4'
      }
    ];
    // Gli anni fissi restano disponibili anche se il server non risponde.
    this.arrResponseAnno = storici;
    this.dataSourceAnno.data = storici;
    try {
      const risultato = await caricaAnnualiMisti({
        stazione: 'cicerone',
        attivo: this.italiameteoAttivo,
        dalMese: this.italiameteoDalMese,
        storici,
        leggiCsv: async anno => {
          const testo = await this.fileService.getCSV(`assets/storico-cicerone/cicerone-${anno}.csv`).pipe(timeout(20000)).toPromise();
          return this.fileService.parseCSV(testo, ';');
        },
        leggiApi: (anno, mese) => this.http.get<any>(`assets/php/italiameteo-statistiche.php?stazione=cicerone&anno=${anno}&mese=${mese}&ngsw-bypass=1`).pipe(timeout(10000)).toPromise(),
        pressione: x => x
      });
      this.arrResponseAnno = risultato.righe;
      this.dataSourceAnno.data = risultato.righe;
      this.notaAnnuale = risultato.nota;
    } catch {
      this.notaAnnuale = 'Aggiornamento annuale non disponibile. Anni storici conservati.';
    } finally {
      this.mcZonelessCdr.markForCheck();
      this.imageLoaderAnno = false;
      this.isVisibleAnno = true;
    }
  }


  // Carica i dati dal CSV (MESE) - versione corretta e stabile (niente casino col paginator)
  dettagliMese = '';
  private richiestaMese = 0;

  private integraArchivioLazio(csv: StatisticheStazioneInterface[], richiesta: number): void {
    const termina = (rows: any[]): void => {
      if (richiesta !== this.richiestaMese) { return; }
      this.arrResponse = rows;
      this.dataSource.data = rows;
      this.imageLoader = false;
      this.isVisible = true;
      this.utilityService.scrollToSpecifyPosition();
    };
    if (!this.italiameteoAttivo ||
      this.year * 100 + Number(this.month) < this.italiameteoDalMese) {
      termina(csv);
      return;
    }
    const url = `assets/php/italiameteo-statistiche.php?stazione=cicerone&anno=${this.year}&mese=${this.month}&ngsw-bypass=1`;
    this.http.get<any>(url).subscribe({
      next: response => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaMese) { return; }
        const api: any[] = response?.success && Array.isArray(response.giornalieri) ? response.giornalieri : [];
        if (!api.length) { termina(csv); return; }
        const giorni = new Map<string, any>();
        csv.filter(r => r.giorno !== 'Mensile').forEach(r => giorni.set(String(r.giorno).padStart(2, '0'), r));
        const oggi = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit'}).format(new Date());
        api.forEach(r => {
          const key = String(r.giorno).padStart(2, '0');
          if (!giorni.has(key) || r.data === oggi) { giorni.set(key, r); }
        });
        const rows = Array.from(giorni.values()).sort((a,b) => Number(a.giorno)-Number(b.giorno));
        const num = (field: string): number[] => rows.map(r => r[field]).filter(v => v !== null && v !== undefined && String(v).trim() !== '').map(Number).filter(Number.isFinite);
        const agg = (field: string, mode: string, digits = 1): string => {
          const v = num(field);
          if (!v.length) { return '-'; }
          const n = mode === 'min' ? Math.min(...v) : mode === 'max' ? Math.max(...v) : v.reduce((a,b) => a+b,0) / (mode === 'avg' ? v.length : 1);
          return n.toFixed(digits);
        };
        const last = rows.filter(r => r.ultimoCampione).sort((a,b) => String(b.ultimoCampione).localeCompare(String(a.ultimoCampione)))[0];
        const parti: string[] = [];
        if (last?.ciclo) { parti.push(`Risoluzione: ${last.ciclo}`); }
        if (last?.data === oggi && last.ultimoCampione) {
          parti.push('Ultima rilevazione ' + new Intl.DateTimeFormat('it-IT', {timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'}).format(new Date(last.ultimoCampione)));
        }
        this.dettagliMese = parti.join(' · ');
        const rain = agg('pioggia','sum');
        rows.push({giorno:'Mensile', tempMin:agg('tempMin','min'),tempMax:agg('tempMax','max'),tempMedia:agg('tempMedia','avg'),umiditaMin:agg('umiditaMin','min',0),umiditaMax:agg('umiditaMax','max',0),pioggia:rain,pioggiaMese:rain});
        termina(rows);
      },
      error: () => { this.mcZonelessCdr.markForCheck(); return termina(csv); }
    });
  }

  loadCSVMeseData(): void {
    const richiesta = ++this.richiestaMese;
    this.dettagliMese = '';
    this.imageLoader = true;
    this.isVisible = false;

    // reset (evita accumuli)
    this.arrResponse = [];
    this.dataSource.data = [];

    // normalizza mese/anno dal dateControl (così non sballa quando vai indietro)
    const selected: Date = (this.dateControl?.value ?? new Date()) as Date;
    this.year = selected.getFullYear();
    this.month = (selected.getMonth() + 1).toString().padStart(2, '0');
    this.yearMonth = this.year;

    this.csvUrlMese = `assets/storico-cicerone/cicerone-${this.year}${this.month}.csv`;

    // Aggregati giornalieri
    const daily: {
      [dayKey: string]: {
        giorno: string;
        tempMin: number;
        tempMax: number;
        tempSum: number;
        tempCount: number;
        urMin: number;
        urMax: number;
        // Qui salvo il "cumulato" max del giorno (dal CSV), poi lo trasformo in differenza tra giorni
        rainCumMax: number;
      };
    } = {};

    // WARNING: il tuo campo sembra "Pioggia Cumulata". Per la pioggia del singolo giorno
    // facciamo la differenza tra cumulati giornalieri (ordinati per data).
    const rainField = 'Valle del Rio - Pioggia Cumulata - 51438 (mm)';
    const urField = 'Valle del Rio - Umidità Relativa - 51437 (%)';
    const tempField = 'Valle del Rio - Temperatura Aria - 51436 (°C)';

    this.fileService.getCSV(this.csvUrlMese).subscribe({
      next: (csvText) => {
        this.mcZonelessCdr.markForCheck();
        if (richiesta !== this.richiestaMese) { return; }
        // parse col separatore corretto
        this.csvDataMese = this.fileService.parseCSV(csvText, ';');

        for (const row of this.csvDataMese) {
          const dateObj = new Date(row.Orario);
          if (Number.isNaN(dateObj.getTime())) {
            continue;
          }

          // questo check è opzionale (il file è già del mese), ma lo lasciamo safe
          if (dateObj.getFullYear() !== this.year || dateObj.getMonth() !== selected.getMonth()) {
            continue;
          }

          const dayKey = `${dateObj.getFullYear()}-${(dateObj.getMonth() + 1).toString().padStart(2, '0')}-${dateObj
            .getDate()
            .toString()
            .padStart(2, '0')}`;

          const dayLabel = dateObj.getDate().toString().padStart(2, '0');

          const tempRaw = parseFloat(row[tempField]);
          const temp = Number.isNaN(tempRaw) ? NaN : tempRaw;

          const urRaw = parseFloat(row[urField]);
          const ur = Number.isNaN(urRaw) ? NaN : urRaw;

          const rainCumRaw = parseFloat(row[rainField]);
          const rainCum = Number.isNaN(rainCumRaw) ? 0 : rainCumRaw;

          if (!daily[dayKey]) {
            daily[dayKey] = {
              giorno: dayLabel,
              tempMin: Number.isNaN(temp) ? Infinity : temp,
              tempMax: Number.isNaN(temp) ? -Infinity : temp,
              tempSum: Number.isNaN(temp) ? 0 : temp,
              tempCount: Number.isNaN(temp) ? 0 : 1,
              urMin: Number.isNaN(ur) ? Infinity : ur,
              urMax: Number.isNaN(ur) ? -Infinity : ur,
              rainCumMax: rainCum
            };
          } else {
            // Temperature: evita il bug "if(temp)" (0 o negativi vengono scartati!)
            // E mantieni il tuo filtro "temp < 43" ma in modo corretto
            if (!Number.isNaN(temp) && temp < 43) {
              daily[dayKey].tempMin = Math.min(daily[dayKey].tempMin, temp);
              daily[dayKey].tempMax = Math.max(daily[dayKey].tempMax, temp);
              daily[dayKey].tempSum += temp;
              daily[dayKey].tempCount++;
            }

            // Umidità: evita "if(ur)" (0 viene scartato)
            if (!Number.isNaN(ur)) {
              daily[dayKey].urMin = Math.min(daily[dayKey].urMin, ur);
              daily[dayKey].urMax = Math.max(daily[dayKey].urMax, ur);
            }

            // Pioggia cumulata: prendiamo il massimo del cumulato nel giorno
            daily[dayKey].rainCumMax = Math.max(daily[dayKey].rainCumMax, rainCum);
          }
        }

        // Costruisci array ORDINATO per giorno (fondamentale per pioggia differenza e per "indietro" coerente)
        const daysSorted = Object.keys(daily).sort();

        let prevCum = 0;
        const result = daysSorted.map((k, idx) => {
          const d = daily[k];

          const dayRain = idx === 0 ? d.rainCumMax : Math.max(0, d.rainCumMax - prevCum);
          prevCum = d.rainCumMax;

          const tMin = d.tempMin !== Infinity ? d.tempMin : null;
          const tMax = d.tempMax !== -Infinity ? d.tempMax : null;
          const tAvg = d.tempCount ? (d.tempSum / d.tempCount) : null;

          const urMin = d.urMin !== Infinity ? d.urMin : null;
          const urMax = d.urMax !== -Infinity ? d.urMax : null;

          return {
            giorno: d.giorno,
            tempMin: tMin !== null ? tMin.toFixed(1) : null,
            tempMax: tMax !== null ? tMax.toFixed(1) : null,
            tempMedia: tAvg !== null ? tAvg.toFixed(1) : null,
            umiditaMax: urMax !== null ? urMax.toFixed(0) : null,
            umiditaMin: urMin !== null ? urMin.toFixed(0) : null,
            pioggia: dayRain.toFixed(1),
            // cumulata mese = ultimo cumulato disponibile nel mese
            pioggiaMese: daysSorted.length ? daily[daysSorted[daysSorted.length - 1]].rainCumMax.toFixed(1) : null
          };
        });

        // Riepilogo mensile (usa filtri NaN-safe)
        const nums = (v: any) => {
          const n = parseFloat(v);
          return Number.isNaN(n) ? null : n;
        };

        const validTempMin = result.map(r => nums(r.tempMin)).filter(v => v !== null) as number[];
        const validTempMax = result.map(r => nums(r.tempMax)).filter(v => v !== null) as number[];
        const validTempAvg = result.map(r => nums(r.tempMedia)).filter(v => v !== null) as number[];
        const validUrMin = result.map(r => nums(r.umiditaMin)).filter(v => v !== null) as number[];
        const validUrMax = result.map(r => nums(r.umiditaMax)).filter(v => v !== null) as number[];

        const tempMinEstrema = validTempMin.length ? Math.min(...validTempMin) : null;
        const tempMaxEstrema = validTempMax.length ? Math.max(...validTempMax) : null;
        const tempMediaTot = validTempAvg.length ? (validTempAvg.reduce((a, b) => a + b, 0) / validTempAvg.length) : null;

        const umiditaEstremaMin = validUrMin.length ? Math.min(...validUrMin) : null;
        const umiditaEstremaMax = validUrMax.length ? Math.max(...validUrMax) : null;

        const lastPioggiaMese = result.length ? result[result.length - 1].pioggiaMese : null;

        result.push({
          giorno: 'Mensile',
          tempMin: tempMinEstrema !== null ? tempMinEstrema.toFixed(1) : '-',
          tempMax: tempMaxEstrema !== null ? tempMaxEstrema.toFixed(1) : '-',
          tempMedia: tempMediaTot !== null ? tempMediaTot.toFixed(1) : '-',
          umiditaMax: umiditaEstremaMax !== null ? umiditaEstremaMax.toFixed(0) : '-',
          umiditaMin: umiditaEstremaMin !== null ? umiditaEstremaMin.toFixed(0) : '-',
          pioggia: lastPioggiaMese !== null ? parseFloat(lastPioggiaMese).toFixed(1) : '0.0',
          pioggiaMese: lastPioggiaMese !== null ? parseFloat(lastPioggiaMese).toFixed(1) : '0.0'
        });


        this.integraArchivioLazio(result, richiesta);
      },
      error: () => {
        this.mcZonelessCdr.markForCheck();
        this.integraArchivioLazio([], richiesta);
      }
    });
  }

  // Navigazione mensile delegata al componente storico condiviso.
  cambiaPeriodoStorico(data: Date): void {
    if (!data || Number.isNaN(data.getTime())) {
      return;
    }

    const selected = new Date(data.getFullYear(), data.getMonth(), 1);
    const now = new Date();
    if (selected.getFullYear() < this.startYear || selected > now) {
      return;
    }

    this.dateControl.setValue(selected);
    this.year = selected.getFullYear();
    this.yearMonth = this.year;
    this.month = (selected.getMonth() + 1).toString().padStart(2, '0');
    this.currentPage = selected.getMonth();
    this.loadCSVMeseData();
  }
}

