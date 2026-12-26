import { magnitudeColor } from '../magnitude-color';
import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { Component, OnInit, OnDestroy, Renderer2, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { SEOService } from '../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../service/utiliy.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { TerremotiResponse } from '../terremoti.interface';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { formatDate } from '@angular/common';
import { Subscription, timeout } from 'rxjs';

@Component({
    selector: 'terremoti-italia',
    templateUrl: './terremoti-italia.component.html',
    styleUrls: ['./terremoti-italia.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TerremotiItaliaComponent implements OnInit, OnDestroy {
  readonly magnitudeColor = magnitudeColor;
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  title = 'Terremoti Elenco Italia - Meteo Campoli';
  description = 'Monitoraggio degli eventi sismici in Italia e ricerca terremoti INGV per data, magnitudo e profondità.';
  keywords = 'terremoti meteo campoli, lista terremoti, ultimi terremoti campoli, terremoti campoli appennino, ultimo terremoto campoli, lista terremoti campoli appennino, elenco terremoti in italia, lista ultimi terremoti, lista terremoti ingv aggiornata, elenco sismico italiano, iside terremoti, iside lista terremoti, elenco scosse terremoto, terremoti elenco, ingv lista terremoti iside, meteo terremoti altervista, istituto nazionale geofisica e vulcanologia lista terremoti, lista terremoti italia, elenco terremoti italia, elenco terremoti, lista terremoti qualsiasi magnitudo, bollettino terremoti, terremoti mondo';
  ogUrl = 'www.meteocampoli.altervista.org/terremoti/italia';
  ogImage = '';

  readonly giorniDefault = 10;
  readonly magnitudoDefault = 2;
  readonly periodiRapidi = [1, 7, 10, 30, 60];

  imageLoader = true;
  isVisible = true;
  caricamento = false;
  errore = '';
  ricercaEffettuata = false;

  arrResponse: TerremotiResponse[] = [];
  displayedColumns: string[] = ['dataOra', 'profondita', 'zona', 'magnitudo'];
  dataSource = new MatTableDataSource<TerremotiResponse>([]);

  pageSize = 25;
  currentPage = 0;
  totalSize = 0;
  pageEvent!: PageEvent;

  dataInizio = '';
  dataFine = '';
  dataMassima = '';
  magnitudoMinima = String(this.magnitudoDefault);
  magnitudoMassima = '';
  profonditaMinima = '';
  profonditaMassima = '';
  periodoSelezionato = this.giorniDefault;
  filtroTestuale = '';

  private richiesta?: Subscription;
  private paginatorRef?: MatPaginator;
  private tempiEvento = new WeakMap<TerremotiResponse, number>();

  @ViewChild(MatPaginator)
  set paginator(paginator: MatPaginator) {
    this.paginatorRef = paginator;
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  @ViewChild(MatSort)
  set matSort(sort: MatSort) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient,
    public renderer: Renderer2
  ) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.configuraTabella();
    this.ripristinaFiltri();
    try {
      this.utilityService.scrollToSpecifyPosition();
    } catch (error) {
      console.warn('[TERREMOTI ITALIA] Errore scroll:', error);
    }
  }

  ngOnDestroy(): void {
    if (this.richiesta) {
      this.richiesta.unsubscribe();
    }
  }

  get totaleFiltrato(): number {
    return this.dataSource.filteredData.length;
  }

  private configuraTabella(): void {
    this.dataSource.sortingDataAccessor = (element, colonna): string | number => {
      switch (colonna) {
        case 'dataOra': return this.tempiEvento.get(element) || 0;
        case 'magnitudo': return Number(element.magnitudo) || 0;
        case 'profondita': return Number(element.profondita) || 0;
        case 'zona': return String(element.zona || '').toLowerCase();
        default: return '';
      }
    };
    this.dataSource.filterPredicate = (element, filtro): boolean => {
      return [element.zona, element.dataOra, element.magnitudo, element.profondita]
        .join(' ').toLowerCase().indexOf(filtro) !== -1;
    };
  }

  impostaPeriodo(giorni: number): void {
    const fine = new Date();
    const inizio = new Date(fine);
    inizio.setDate(inizio.getDate() - giorni);
    this.dataInizio = formatDate(inizio, 'yyyy-MM-dd', 'en-US');
    this.dataFine = formatDate(fine, 'yyyy-MM-dd', 'en-US');
    this.dataMassima = this.dataFine;
    this.periodoSelezionato = giorni;
  }

  modificaData(campo: 'inizio' | 'fine', valore: string): void {
    if (campo === 'inizio') {
      this.dataInizio = valore;
    } else {
      this.dataFine = valore;
    }
    this.periodoSelezionato = 0;
  }

  ripristinaFiltri(): void {
    this.magnitudoMinima = String(this.magnitudoDefault);
    this.magnitudoMassima = '';
    this.profonditaMinima = '';
    this.profonditaMassima = '';
    this.filtroTestuale = '';
    this.dataSource.filter = '';
    this.impostaPeriodo(this.giorniDefault);
    this.cercaTerremoti();
  }

  private valoreNumerico(valore: string): number | null {
    if (valore == null || String(valore).trim() === '') {
      return null;
    }
    const numero = Number(valore);
    return Number.isFinite(numero) ? numero : null;
  }

  private validaFiltri(): boolean {
    this.errore = '';
    this.dataMassima = formatDate(new Date(), 'yyyy-MM-dd', 'en-US');
    if (!this.dataInizio || !this.dataFine) {
      this.errore = 'Seleziona entrambe le date.';
    } else if (this.dataInizio > this.dataFine) {
      this.errore = 'La data iniziale deve precedere quella finale.';
    } else if (this.dataFine > this.dataMassima) {
      this.errore = 'La data finale non può essere futura.';
    } else if ([this.magnitudoMinima, this.magnitudoMassima, this.profonditaMinima, this.profonditaMassima]
      .some(v => String(v).trim() !== '' && this.valoreNumerico(v) === null)) {
      this.errore = 'Inserisci valori numerici validi.';
    } else {
      const minMag = this.valoreNumerico(this.magnitudoMinima);
      const maxMag = this.valoreNumerico(this.magnitudoMassima);
      const minDepth = this.valoreNumerico(this.profonditaMinima);
      const maxDepth = this.valoreNumerico(this.profonditaMassima);
      if (minMag === null) {
        this.errore = 'Inserisci la magnitudo minima.';
      } else if (minMag < -2 || minMag > 10 || (maxMag !== null && (maxMag < -2 || maxMag > 10))) {
        this.errore = 'Inserisci una magnitudo compresa tra -2 e 10.';
      } else if (maxMag !== null && minMag > maxMag) {
        this.errore = 'Magnitudo minima superiore a quella massima.';
      } else if ((minDepth !== null && minDepth < 0) || (maxDepth !== null && maxDepth < 0)) {
        this.errore = 'La profondità non può essere negativa.';
      } else if (minDepth !== null && maxDepth !== null && minDepth > maxDepth) {
        this.errore = 'Profondità minima superiore a quella massima.';
      }
    }
    return this.errore === '';
  }

  cercaTerremoti(): void {
    if (!this.validaFiltri()) {
      return;
    }
    this.tabellaTerremoti(Number(this.magnitudoMinima), this.valoreNumerico(this.magnitudoMassima), this.dataInizio, this.dataFine);
  }

  // INGV accetta il formato UTC senza millisecondi e senza suffisso Z.
  private formattaDataIngV(data: Date): string {
    return data.toISOString().slice(0, 19);
  }

  tabellaTerremoti(minMag: number, maxMag: number | null, startDate: string, endDate: string): void {
    if (this.richiesta) {
      this.richiesta.unsubscribe();
    }
    this.caricamento = true;
    this.errore = '';
    // V21: conserva l'ultimo risultato valido fino al completamento della ricerca.

    const url = 'https://webservices.ingv.it/fdsnws/event/1/query';
    const inizio = new Date(startDate + 'T00:00:00');
    const fine = new Date(endDate + 'T23:59:59');
    if (isNaN(inizio.getTime()) || isNaN(fine.getTime())) {
      this.errore = 'Intervallo temporale non valido.';
      this.terminaCaricamento();
      return;
    }

    // Non inviare una data finale futura per le ricerche fino a oggi.
    const fineEffettiva = new Date(Math.min(fine.getTime(), Date.now()));
    // Formato della richiesta semplificata accettata da INGV: niente nodata=204.
    let queryParams = new HttpParams()
      .set('starttime', this.formattaDataIngV(inizio))
      .set('endtime', this.formattaDataIngV(fineEffettiva))
      .set('minmag', String(minMag))
      .set('orderby', 'time')
      .set('format', 'text')
      .set('minlat', '35')
      .set('maxlat', '48')
      .set('minlon', '6')
      .set('maxlon', '19');


    if (maxMag !== null) {
      queryParams = queryParams.set('maxmag', String(maxMag));
    }
    if (this.profonditaMinima.trim() !== '') {
      queryParams = queryParams.set('mindepth', this.profonditaMinima);
    }
    if (this.profonditaMassima.trim() !== '') {
      queryParams = queryParams.set('maxdepth', this.profonditaMassima);
    }

    console.log('[TERREMOTI ITALIA] REQUEST URL:', url + '?' + queryParams.toString());
    this.richiesta = this.http.get(url, { params: queryParams, responseType: 'text' }).pipe(timeout(30000)).subscribe(
      data => {
        this.mcZonelessCdr.markForCheck();
        this.aggiornaRisultati(this.leggiRisposta(data || ''));
        console.log('[TERREMOTI ITALIA] Eventi trovati:', this.totalSize);
        this.terminaCaricamento();
      },
      error => {
        this.mcZonelessCdr.markForCheck();
        console.error('[TERREMOTI ITALIA] Errore HTTP:', error);
        // Non scartare risultati, paginazione e ordinamento su errore di rete.
        this.errore = error.name === 'TimeoutError'
          ? 'INGV non ha risposto entro 30 secondi. Riprova tra poco.'
          : 'Impossibile recuperare i terremoti da INGV. ' +
            (error.status ? 'Errore HTTP ' + error.status + '. ' : '') +
            'Modifica i filtri o riprova.';
        this.terminaCaricamento();
      }
    );
  }

  private leggiRisposta(data: string): TerremotiResponse[] {
    const risultati: TerremotiResponse[] = [];
    this.tempiEvento = new WeakMap<TerremotiResponse, number>();
    data.split(/\r?\n/).forEach(riga => {
      if (!riga.trim() || riga.trim().startsWith('#')) {
        return;
      }
      const colonne = riga.split('|');
      if (colonne.length < 13) {
        return;
      }
      // INGV restituisce timestamp UTC con sei cifre decimali.
      const tempo = colonne[1].trim().replace(/(\.\d{3})\d+/, '$1');
      const tempoUtc = /(?:Z|[+-]\d{2}:\d{2})$/i.test(tempo) ? tempo : tempo + 'Z';
      const dataEvento = new Date(tempoUtc);
      if (isNaN(dataEvento.getTime())) {
        return;
      }
      const evento: TerremotiResponse = {
        dataOra: formatDate(dataEvento, 'dd/MM/yyyy HH:mm:ss', 'en-US'),
        magnitudo: colonne[10],
        profondita: colonne[4],
        zona: colonne[12]
      };
      this.tempiEvento.set(evento, dataEvento.getTime());
      risultati.push(evento);
    });
    return risultati;
  }

  private aggiornaRisultati(risultati: TerremotiResponse[]): void {
    this.arrResponse = risultati;
    this.dataSource.data = risultati;
    this.dataSource.filter = this.filtroTestuale.trim().toLowerCase();
    this.totalSize = risultati.length;
    this.currentPage = 0;
    if (this.paginatorRef) {
      this.paginatorRef.firstPage();
    }
    this.ricercaEffettuata = true;
  }

  private terminaCaricamento(): void {
    this.imageLoader = false;
    this.caricamento = false;
    this.isVisible = true;
  }

  applyFilter(event: Event): void {
    this.filtroTestuale = (event.target as HTMLInputElement).value;
    this.dataSource.filter = this.filtroTestuale.trim().toLowerCase();
    this.currentPage = 0;
    if (this.paginatorRef) {
      this.paginatorRef.firstPage();
    }
  }

  clearFilter(input: HTMLInputElement): void {
    input.value = '';
    this.filtroTestuale = '';
    this.dataSource.filter = '';
    this.currentPage = 0;
    if (this.paginatorRef) {
      this.paginatorRef.firstPage();
    }
  }

  get ultimaPagina(): number {
    return Math.max(0, Math.ceil(this.totaleFiltrato / this.pageSize) - 1);
  }

  get ultimoEventoPagina(): number {
    return Math.min((this.currentPage + 1) * this.pageSize, this.totaleFiltrato);
  }

  cambiaDimensionePagina(valore: string): void {
    const dimensione = Number(valore);
    if ([10, 25, 50, 100].indexOf(dimensione) === -1) { return; }
    this.pageSize = dimensione;
    this.vaiAllaPagina(0);
  }

  vaiAllaPagina(indice: number): void {
    const precedente = this.currentPage;
    this.currentPage = Math.max(0, Math.min(indice, this.ultimaPagina));
    if (this.paginatorRef) {
      this.paginatorRef.pageSize = this.pageSize;
      this.paginatorRef.pageIndex = this.currentPage;
      this.paginatorRef.page.emit({
        previousPageIndex: precedente,
        pageIndex: this.currentPage,
        pageSize: this.pageSize,
        length: this.totaleFiltrato
      });
    }
  }

  handlePage(event: PageEvent): PageEvent {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.pageEvent = event;
    return event;
  }

  toggleClass(event: any, classe: string): void {
    if (event.target.classList.contains(classe)) {
      this.renderer.removeClass(event.target, classe);
    } else {
      this.renderer.addClass(event.target, classe);
    }
  }
}
