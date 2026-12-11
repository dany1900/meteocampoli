import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { inject, PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {Component, EventEmitter, OnInit, Output, Renderer2} from '@angular/core';
import {FormBuilder, FormControl} from '@angular/forms';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';
import { HttpClient } from '@angular/common/http';
import {AnnualRaw, DatoGiornalieroRaw, StatisticheStazioneTreoInterface} from './statistiche-stazione-treo.interface';
import {timeout} from 'rxjs/operators';
import {FileService} from '../../service/file.service';
import {dataRoma, GiornoAnnuale, giornoApiAnnuale, riepilogoAnnuale} from '../statistiche-annuali.util';

@Component({
    selector: 'statistiche-stazione-treo',
    templateUrl: './statistiche-stazione-treo.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StatisticheStazioneTreoComponent implements OnInit {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  imageLoader = true;
  imageLoaderAnno = true;
  arrResponse: StatisticheStazioneTreoInterface[] = [];
  arrResponseAnno: StatisticheStazioneTreoInterface[] = [];
  displayedColumns: string[] = ['giorno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'umidita', 'pioggia'];
  displayedColumnsAnno: string[] = ['anno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'pioggiaGiornalieraMax', 'pioggia'];
  dataSource = { data: this.arrResponse };
  dataSourceAnno = { data: this.arrResponseAnno };
  isVisible = false;
  isVisibleAnno = false;



  paginatorLengthMensile = 400;
  paginatorLengthAnnuale = 9999;

  public currentPage;
  public currentPageAnno = 1;
  public month: string;
  public year: number;
  public yearMonth: number;
  public today: Date;
  public precYear: number;
  public dateControl = new FormControl(new Date());
  @Output() dataLoaded: EventEmitter<boolean> = new EventEmitter<boolean>();

  cacheAnnuale: { [anno: number]: DatoGiornalieroRaw[] } = {};
  annualStats: AnnualRaw | null = null;

  months: string[] = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
  ];

  startYear = 2013;
  availableYears: number;
  currentYearIndex: number;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient,
    public renderer: Renderer2,
    private fb: FormBuilder,
    private fileService: FileService
  ) {
    this.title = 'Statistiche Stazione Via Treo - Meteo Campoli';
    this.description = 'Riepilogo stazione meteo Campoli Appennino Via Treo. Tutte le statistiche giornaliere, mensili e annuali complete.';
    this.keywords = 'statistiche meteo campoli, stazione meteo treo campoli';
    this.ogUrl = 'https://meteocampoli.altervista.org/riepilogo';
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

    this.loadCumulusDayFileData();
  }


  avvisoStorico = '';
  dettagliEcowitt = '';
  notaAnnuale = '* Anno in corso o dati parziali. Il 2025 ha dati incompleti, recupero in corso.';
  private richiestaStorico = 0;

  cambiaPeriodoStorico(data: Date): void {
    this.dateControl.setValue(data, {emitEvent: false});
    void this.loadCumulusDayFileData();
  }

  async loadCumulusDayFileData(): Promise<void> {
    if (!this.isBrowser) {
      this.imageLoader = false;
      this.imageLoaderAnno = false;
      return;
    }
    const richiesta = ++this.richiestaStorico;
    this.avvisoStorico = '';
    this.dettagliEcowitt = '';

    const selectedDate = this.dateControl.value;
    const annoSelezionato = selectedDate.getFullYear();
    this.year = selectedDate.getFullYear();
    const monthNum = selectedDate.getMonth() + 1;
    this.month = monthNum.toString().padStart(2, '0');

    this.imageLoader = true;
    this.imageLoaderAnno = true;
    this.isVisible = false;
    this.isVisibleAnno = false;

    try {

      // Helpers matematici
      const num = (a: number[]) => a.filter(v => typeof v === 'number' && !isNaN(v));
      const min = (a: number[]) => Math.min(...num(a));
      const max = (a: number[]) => Math.max(...num(a));
      const avg = (a: number[]) => {
        const v = num(a);
        return v.length ? v.reduce((s, x) => s + x, 0) / v.length : NaN;
      };
      const sum = (a: number[]) => num(a).reduce((s, x) => s + x, 0);

      let datiAnno: DatoGiornalieroRaw[] = [];
      let datiMese: DatoGiornalieroRaw[] = [];

      // ================================================================
      // CARICO ANNUALE — year.xml se disponibile
      // ================================================================
      /*if (this.year <= 2025) {
        this.annualStats = await this.loadXmlYearStats(this.year);
      }*/

      // ================================================================
      // CARICO DATI GIORNALIERI (dayfile sempre usato)
      // ================================================================
      const txt = await this.http.get(
        'assets/storico-treo/dayfile.txt?v=' + Date.now(),
        {responseType: 'text'}
      ).toPromise();

      if (richiesta !== this.richiestaStorico) return;
      datiAnno = this.parseDayfile(txt, annoSelezionato);

      // ================================================================
      // CARICO SOLO IL MESE RICHIESTO
      // ================================================================

      if (annoSelezionato < 2025) {
        datiMese = await this.loadXmlMonthlyData(annoSelezionato, monthNum);
        if (!datiMese.length) {
          datiMese = datiAnno.filter(d => d.mese === monthNum);
        }
      } else if (annoSelezionato === 2025) {
        if (monthNum <= 8) {
          datiMese = await this.loadXmlMonthlyData(2025, monthNum);
        } else {
          datiMese = datiAnno.filter(d => d.mese === monthNum);
        }
      } else {
        datiMese = datiAnno.filter(d => d.mese === monthNum);
      }

      // Ecowitt: una sola lettura, valida anche quando si consulta un mese passato.
      let giornoProvvisorio: string | null = null;
      let provvisorioAnnuale: GiornoAnnuale | null = null;
      const dataOggi = dataRoma(new Date());
      const annoOggi = Number(dataOggi.slice(0,4));
      const meseOggi = Number(dataOggi.slice(5,7));
      const giornoOggi = dataOggi.slice(-2);
      const meseAttuale = annoSelezionato === annoOggi && monthNum === meseOggi;
      const annoDayfile = this.parseDayfile(txt, annoOggi);
      const giornoDefinitivo = annoDayfile.some(d => d.mese === meseOggi && Number(d.giorno) === Number(giornoOggi));
      if (!giornoDefinitivo) {
        try {
          const response = await this.http.get<any>(
            'assets/php/ecowitt-treo-provvisorio.php?ngsw-bypass=1&v=' + Date.now()
          ).pipe(timeout(5000)).toPromise();
          if (richiesta !== this.richiestaStorico) return;
          const r = response?.giornaliero;
          if (response?.success && r?.provvisorio && r.data === dataOggi && Number(r.campioni) > 0) {
            provvisorioAnnuale = giornoApiAnnuale(r, dataOggi);
            if (meseAttuale) {
              const n = (v: any): number => v == null || v === '' ? NaN : Number(v);
              datiMese = [...datiMese, {
                giorno: giornoOggi, mese: meseOggi, anno: annoOggi % 100,
                tempMin: n(r.tempMin), tempMax: n(r.tempMax), tempMedia: n(r.tempMedia),
                ventoMax: n(r.ventoMax), pressioneMin: n(r.pressioneMin), pressioneMax: n(r.pressioneMax),
                umiditaMin: n(r.umiditaMin), umiditaMax: n(r.umiditaMax), pioggia: n(r.pioggia)
              }];
              giornoProvvisorio = giornoOggi;
              this.dettagliEcowitt = `Risoluzione: ${r.ciclo || '5min'}` +
                (r.ultimoCampione ? ' · Ultima rilevazione ' + new Date(r.ultimoCampione).toLocaleTimeString('it-IT', {hour:'2-digit', minute:'2-digit', timeZone:'Europe/Rome'}) : '');
            }
          }
        } catch (e) {
          if (richiesta !== this.richiestaStorico) return;
          if (meseAttuale) this.dettagliEcowitt = 'Dati provvisori non disponibili. Archivio Dayfile invariato.';
        }
      }

      // ================================================================
      // SE MENSILE VUOTO
      // ================================================================
      if (richiesta !== this.richiestaStorico) return;
      if (!datiMese.length) {
        this.arrResponse = [];
      } else {
        // ================================================================
        // COSTRUZIONE TABELLA MENSILE
        // ================================================================
        const giorniOrd = [...datiMese].sort((a, b) => Number(a.giorno) - Number(b.giorno));

        const mensileRaw = {
          tempMin: min(datiMese.map(d => d.tempMin)),
          tempMax: max(datiMese.map(d => d.tempMax)),
          tempMedia: avg(datiMese.map(d => d.tempMedia)),
          ventoMax: max(datiMese.map(d => d.ventoMax)),
          pressioneMin: min(datiMese.map(d => d.pressioneMin)),
          pressioneMax: max(datiMese.map(d => d.pressioneMax)),
          umiditaMin: min(datiMese.map(d => d.umiditaMin)),
          umiditaMax: max(datiMese.map(d => d.umiditaMax)),
          pioggia: sum(datiMese.map(d => d.pioggia)),
          pioggiaGiornalieraMax: max(datiMese.map(d => d.pioggia)),
        };

        this.arrResponse = [
          ...giorniOrd.map(g => ({
            giorno: g.giorno,
            provvisorio: g.giorno === giornoProvvisorio,
            tempMin: g.tempMin.toFixed(1),
            tempMax: g.tempMax.toFixed(1),
            tempMedia: g.tempMedia.toFixed(1),
            ventoMax: g.ventoMax.toFixed(1),
            pressioneMin: g.pressioneMin.toFixed(1),
            pressioneMax: g.pressioneMax.toFixed(1),
            umiditaMin: g.umiditaMin.toFixed(0),
            umiditaMax: g.umiditaMax.toFixed(0),
            pioggia: g.pioggia.toFixed(1)
          })),

          {
            giorno: 'Mensile',
            tempMin: mensileRaw.tempMin.toFixed(1),
            tempMax: mensileRaw.tempMax.toFixed(1),
            tempMedia: mensileRaw.tempMedia.toFixed(1),
            ventoMax: mensileRaw.ventoMax.toFixed(1),
            pressioneMin: mensileRaw.pressioneMin.toFixed(1),
            pressioneMax: mensileRaw.pressioneMax.toFixed(1),
            umiditaMin: mensileRaw.umiditaMin.toFixed(0),
            umiditaMax: mensileRaw.umiditaMax.toFixed(0),
            pioggiaGiornalieraMax: mensileRaw.pioggiaGiornalieraMax.toFixed(1),
            pioggia: mensileRaw.pioggia.toFixed(1)
          }
        ];

      }
      this.dataSource.data = this.arrResponse;

      // Annuale indipendente dal mese selezionato. Dayfile prioritario.
      this.arrResponseAnno = [];
      for (let anno = annoOggi; anno >= 2026; anno--) {
        const map = new Map<string, GiornoAnnuale>();
        this.parseDayfile(txt, anno).forEach(d => {
          const data = `${anno}-${String(d.mese).padStart(2,'0')}-${String(d.giorno).padStart(2,'0')}`;
          if (data > dataOggi) return;
          map.set(data, {...d, data, peso: 1, parziale: data === dataOggi});
        });
        if (anno === annoOggi && provvisorioAnnuale && !map.has(dataOggi)) {
          map.set(dataOggi, provvisorioAnnuale);
        }
        const row = riepilogoAnnuale(anno, Array.from(map.values()), dataOggi);
        if (row) this.arrResponseAnno.push(row);
      }
      this.arrResponseAnno.push({
        anno: '2025*',
        tempMin: '-1.8',
        tempMax: '38.3',
        tempMedia: '15.6',
        ventoMax: '60.0',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1031.4',
        pressioneMin: '1000.2',
        pioggiaGiornalieraMax: '35.9',
        pioggia: '781.6'
      });
      this.arrResponseAnno.push({
        anno: '2024',
        tempMin: '-6.4',
        tempMax: '38.5',
        tempMedia: '16.3',
        ventoMax: '85.7',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1033.7',
        pressioneMin: '989.4',
        pioggiaGiornalieraMax: '73',
        pioggia: '908.7'
      });
      this.arrResponseAnno.push({
        anno: '2023',
        tempMin: '-3.1',
        tempMax: '40.1',
        tempMedia: '15.8',
        ventoMax: '71.3',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1034.1',
        pressioneMin: '988.2',
        pioggiaGiornalieraMax: '107.5',
        pioggia: '1275.5'
      });
      this.arrResponseAnno.push({
        anno: '2022',
        tempMin: '-1.4',
        tempMax: '38.3',
        tempMedia: '15.3',
        ventoMax: '85.0',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1034.3',
        pressioneMin: '989.0',
        pioggiaGiornalieraMax: '100.0',
        pioggia: '937.6'
      });
      this.arrResponseAnno.push({
        anno: '2021',
        tempMin: '-3.1',
        tempMax: '39.3',
        tempMedia: '15.1',
        ventoMax: '46.4',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1034.8',
        pressioneMin: '988.6',
        pioggiaGiornalieraMax: '90.0',
        pioggia: '1321.5'
      });
      this.arrResponseAnno.push({
        anno: '2020',
        tempMin: '-2.2',
        tempMax: '39.3',
        tempMedia: '15.3',
        ventoMax: '75.0',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1037.3',
        pressioneMin: '988.1',
        pioggiaGiornalieraMax: '76.9',
        pioggia: '1057.7'
      });
      this.arrResponseAnno.push({
        anno: '2019',
        tempMin: '-3.5',
        tempMax: '38',
        tempMedia: '15.4',
        ventoMax: '87.1',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1030.8',
        pressioneMin: '981.7',
        pioggiaGiornalieraMax: '99.1',
        pioggia: '1324.3'
      });
      this.arrResponseAnno.push({
        anno: '2018',
        tempMin: '-7.3',
        tempMax: '35.9',
        tempMedia: '15.4',
        ventoMax: '56.9',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1034.1',
        pressioneMin: '989.7',
        pioggiaGiornalieraMax: '82.6',
        pioggia: '1624.6'
      });
      this.arrResponseAnno.push({
        anno: '2017',
        tempMin: '-5.7',
        tempMax: '41.3',
        tempMedia: '15.3',
        ventoMax: '79.5',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1033.9',
        pressioneMin: '989.8',
        pioggiaGiornalieraMax: '66.7',
        pioggia: '1097.6 '
      });
      this.arrResponseAnno.push({
        anno: '2016',
        tempMin: '-3.5',
        tempMax: '35.5',
        tempMedia: '15.1',
        ventoMax: '75.5',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1047.1',
        pressioneMin: '983.5',
        pioggiaGiornalieraMax: '85.8',
        pioggia: '1194.1'
      });
      this.arrResponseAnno.push({
        anno: '2015',
        tempMin: '-5.1',
        tempMax: '37.9',
        tempMedia: '15.3',
        ventoMax: '91.7',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1036.5',
        pressioneMin: '978.2',
        pioggiaGiornalieraMax: '83.8',
        pioggia: '1069.5'
      });
      this.arrResponseAnno.push({
        anno: '2014',
        tempMin: '-5.8',
        tempMax: '32.5',
        tempMedia: '15.0',
        ventoMax: '80.2',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1047.8',
        pressioneMin: '986.7',
        pioggiaGiornalieraMax: '82.6',
        pioggia: '1577.7'
      });
      this.arrResponseAnno.push({
        anno: '2013',
        tempMin: '-4.1',
        tempMax: '38.1',
        tempMedia: '14.8',
        ventoMax: '82.0',
        // umiditaMax: urMaxOut,
        // umiditaMin: urMinOut,
        pressioneMax: '1035.5',
        pressioneMin: '982.3',
        pioggiaGiornalieraMax: '66.1',
        pioggia: '1728.7'
      });


      this.dataSourceAnno.data = this.arrResponseAnno;
      return;
      // }

    } catch (e) {
      if (richiesta === this.richiestaStorico) {
        this.avvisoStorico = 'Impossibile caricare lo storico Treo. Riprova cambiando mese.';
        this.arrResponse = [];
        this.arrResponseAnno = [];
        this.dataSource.data = [];
        this.dataSourceAnno.data = [];
        console.error('Errore storico Treo', e);
      }
    } finally {
      this.mcZonelessCdr.markForCheck();
      if (richiesta === this.richiestaStorico) {
        this.imageLoader = false;
        this.imageLoaderAnno = false;
        this.isVisible = true;
        this.isVisibleAnno = true;
        this.dataLoaded.emit(true);
      }
    }
  }


  private async loadXmlMonthlyData(
    year: number,
    month: number
  ): Promise<DatoGiornalieroRaw[]> {

    const parser = new DOMParser();
    const result: DatoGiornalieroRaw[] = [];
    const monthStr = month.toString().padStart(2, '0');

    // filelist.json del mese
    const listUrl = `assets/storico-treo/${year}/${monthStr}/filelist.json`;

    let files: string[] = [];
    try {
      files = await this.http.get<string[]>(listUrl).toPromise();
    } catch {
      return [];
    }

    if (!files?.length) {
      return [];
    }

    for (const filename of files) {

      try {
        const xmlString = await this.http.get(
          `assets/storico-treo/${year}/${monthStr}/${filename}`,
          {responseType: 'text'}
        ).toPromise();

        if (!xmlString?.trim()) {
          continue;
        }

        const xmlDoc = parser.parseFromString(xmlString, 'application/xml');
        const root = xmlDoc.querySelector('statistics');
        if (!root) {
          continue;
        }

        const day = (root.getAttribute('day') || '01').padStart(2, '0');

        // Determina il formato XML
        const isNewFormat =
          xmlDoc.querySelector('outdoor_temperature')?.hasAttribute('max');

        const val = (sel: string, attr?: string): number => {
          const el = xmlDoc.querySelector(sel);
          if (!el) {
            return NaN;
          }
          if (attr && el.hasAttribute(attr)) {
            return parseFloat(el.getAttribute(attr) || '');
          }
          return parseFloat(el.textContent || '');
        };

        // ===============================
        // 📌 XML NUOVO (2025)
        // ===============================
        if (isNewFormat) {
          result.push({
            giorno: day,
            mese: month,
            anno: year % 100,

            tempMin: val('outdoor_temperature', 'min'),
            tempMax: val('outdoor_temperature', 'max'),
            tempMedia: val('outdoor_temperature', 'mean'),

            ventoMax: val('wind_speed', 'max'),

            pressioneMin: val('relative_pressure', 'min'),
            pressioneMax: val('relative_pressure', 'max'),

            umiditaMin: val('outdoor_humidity', 'min'),
            umiditaMax: val('outdoor_humidity', 'max'),

            pioggia: val('total-rainfall', 'value')
          });

          continue;
        }

        // ===============================
        // XML VECCHIO (fino al 2024)
        // ===============================
        result.push({
          giorno: day,
          mese: month,
          anno: year % 100,

          tempMin: val('outdoor_temperature > min'),
          tempMax: val('outdoor_temperature > max'),
          tempMedia: (val('outdoor_temperature > min') + val('outdoor_temperature > max')) / 2,

          ventoMax: val('wind_speed > max'),

          pressioneMin: val('relative_pressure > min'),
          pressioneMax: val('relative_pressure > max'),

          umiditaMin: val('outdoor_humidity > min'),
          umiditaMax: val('outdoor_humidity > max'),

          pioggia: val('total-rainfall')
        });

      } catch {
        continue;
      }
    }

    return result;
  }

  private async loadXmlYearStats(year: number): Promise<AnnualRaw | null> {

    const url = `assets/storico-treo/${year}/${year}.xml`;

    try {
      const xmlString = await this.http.get(url, {responseType: 'text'}).toPromise();
      if (!xmlString) {
        return null;
      }

      const parser = new DOMParser();
      const xml = parser.parseFromString(xmlString, 'application/xml');

      const clean = (s: string | null | undefined): number =>
        parseFloat((s || '').replace(/[^\d.-]/g, ''));

      // =====================================================================
      // FORMATO PRE-2025 (come 2024)
      // =====================================================================
      if (xml.querySelector('tn-min')) {

        // totale annuo
        const totalRain = clean(xml.querySelector('total-rainfall')?.textContent);

        // pioggia max 24h
        const maxRainDay = clean(xml.querySelector('rainfall_24h > max')?.textContent);

        const maxRainDayDate =
          xml.querySelector('max-rainfall-day-date-text')?.textContent?.trim() || '';

        // temperature min-max
        const minTemp = clean(xml.querySelector('tn-min')?.textContent);
        const minTempDate = xml.querySelector('tn-min-date-text')?.textContent?.trim() || '';

        const maxTemp = clean(xml.querySelector('tx-max')?.textContent);
        const maxTempDate = xml.querySelector('tx-max-date-text')?.textContent?.trim() || '';

        // temperatura media annuale
        const tMinMean = clean(xml.querySelector('t-min-mean')?.textContent);
        const tMaxMean = clean(xml.querySelector('t-max-mean')?.textContent);

        const tempMean =
          (!isNaN(tMinMean) && !isNaN(tMaxMean))
            ? (tMinMean + tMaxMean) / 2
            : NaN;

        // vento max
        const windMax = clean(xml.querySelector('wind_speed > max')?.textContent);

        // pressione
        const pressureMin = clean(xml.querySelector('relative_pressure > min')?.textContent);
        const pressureMax = clean(xml.querySelector('relative_pressure > max')?.textContent);

        return {
          totalRain,
          maxRainDay,
          maxRainDayDate,
          minTemp,
          minTempDate,
          maxTemp,
          maxTempDate,
          tempMean,
          windMax,
          pressureMin,
          pressureMax
        };
      }

      // =====================================================================
      // FORMATO 2025 (con attributi)
      // =====================================================================
      if (xml.querySelector('total-rainfall[value]')) {

        // totale annuo
        const totalRain = clean(xml.querySelector('total-rainfall')?.getAttribute('value'));

        // pioggia max 24h
        const maxRainDay = clean(xml.querySelector('rainfall_24h')?.getAttribute('max'));

        const maxRainDayDate =
          xml.querySelector('rainfall_24h')?.getAttribute('max-date-text') || '';

        // temperature min-max
        const tn = xml.querySelector('tn');
        const tx = xml.querySelector('tx');

        const minTemp = clean(tn?.getAttribute('min'));
        const minTempDate = tn?.getAttribute('min-date-text') || '';

        const maxTemp = clean(tx?.getAttribute('max'));
        const maxTempDate = tx?.getAttribute('max-date-text') || '';

        // temperatura media
        const tMinMean = clean(xml.querySelector('t-min-mean')?.getAttribute('value'));
        const tMaxMean = clean(xml.querySelector('t-max-mean')?.getAttribute('value'));

        const tempMean =
          (!isNaN(tMinMean) && !isNaN(tMaxMean) && isFinite(tMinMean) && isFinite(tMaxMean))
            ? (tMinMean + tMaxMean) / 2
            : NaN;

        // vento max
        const windMax = clean(xml.querySelector('wind_speed')?.getAttribute('max'));

        // pressione
        const rp = xml.querySelector('relative_pressure');
        const pressureMin = clean(rp?.getAttribute('min'));
        const pressureMax = clean(rp?.getAttribute('max'));

        return {
          totalRain,
          maxRainDay,
          maxRainDayDate,
          minTemp,
          minTempDate,
          maxTemp,
          maxTempDate,
          tempMean,
          windMax,
          pressureMin,
          pressureMax
        };
      }

      return null;

    } catch (e) {
      console.error('Errore year.xml:', e);
      return null;
    }
  }


  private parseDayfile(content: string, year: number): DatoGiornalieroRaw[] {
    const righe = content.trim().split('\n');
    const yearShort = year % 100;
    const result: DatoGiornalieroRaw[] = [];

    for (const riga of righe) {
      const c = riga.split(',');
      if (c.length < 25) {
        continue;
      }
      const [giorno, mese, anno] = c[0].split('/').map(Number);
      if (anno !== yearShort) {
        continue;
      }

      const safe = (v: string) => { const n = parseFloat(v); return Number.isFinite(n) ? n : NaN; };

      result.push({
        giorno: giorno.toString().padStart(2, '0'),
        mese,
        anno,
        tempMin: safe(c[4]),
        tempMax: safe(c[6]),
        pressioneMin: safe(c[8]),
        pressioneMax: safe(c[10]),
        pioggia: safe(c[14]),       // ← colonna giusta della pioggia
        tempMedia: Number.isFinite(safe(c[15])) ? safe(c[15]) : (safe(c[4]) + safe(c[6])) / 2,
        umiditaMin: safe(c[19]),
        umiditaMax: safe(c[21]),
        ventoMax: safe(c[1])
      });
    }

    return result;
  }


  //Get-ChildItem -Recurse -Directory | ForEach-Object { $xmls = Get-ChildItem $_.FullName -Filter *.xml -Name | Where-Object { $_ -match "^\d{4}_\d{2}_\d{2}\.xml$" } | Sort-Object; if ($xmls.Count -gt 0) { $jsonBody = ($xmls | ForEach-Object { '    "' + $_ + '"' }) -join ",`n"; $json = "[`n$jsonBody`n]"; $path = Join-Path $_.FullName "filelist.json"; Set-Content -Path $path -Value $json -Encoding UTF8; Write-Host "✅ Creato $path con $($xmls.Count) file XML"; } else { Write-Host "❌ Nessun file XML giornaliero in $($_.FullName)"; } }

  // Cambio data nel datepicker
  filterData(selectedDate: Date = this.dateControl.value): void {
    if (!selectedDate) {
      return;
    }
    this.cambiaPeriodoStorico(selectedDate);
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
    const ctrlValue = this.dateControl.value;
    ctrlValue.setFullYear(normalizedYear.getFullYear());
    this.dateControl.setValue(ctrlValue);
  }

  // Quando viene selezionato un anno
  chosenYearHandlerAnnuale(normalizedYear: Date, datepicker: any) {
    const ctrlValue = this.dateControl.value;
    ctrlValue.setFullYear(normalizedYear.getFullYear());
    this.dateControl.setValue(ctrlValue);
  }

  // Quando viene selezionato un mese
  chosenMonthHandler(normalizedMonth: Date, datepicker: any) {
    const ctrlValue = this.dateControl.value;
    ctrlValue.setMonth(normalizedMonth.getMonth());
    this.dateControl.setValue(ctrlValue);
    datepicker.close();  // Chiude il selettore
  }
}
