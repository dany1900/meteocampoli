import { Component, Input, OnInit, OnDestroy, ChangeDetectorRef, PendingTasks, inject, ChangeDetectionStrategy } from '@angular/core';
import { WebcamDashboardComponent, WebcamDashboardItem } from '../shared/webcam-dashboard/webcam-dashboard.component';
import { SEOService } from '../service/seoservice.service';
import { UtiliyService } from '../service/utiliy.service';
import { WebcamComponent } from './webcam.component';
import { webcamSources as loaders, selezionaWebcamItaliaV68 } from '../shared/webcam-dashboard/webcam-archive-v68';

type RegioneNord = 'valle-daosta' | 'piemonte' | 'lombardia' | 'trentino-alto-adige' | 'veneto' | 'friuli-venezia-giulia' | 'liguria' | 'emilia-romagna';
type Ambito = 'nord' | 'centro' | 'sud' | 'isole' | 'italia' | 'toscana' | RegioneNord;
// MC_NORD_NO_SCROLL_V34_1
const provinceNord: Partial<Record<Ambito, readonly string[]>> = {
  'valle-daosta': ["AO"],
  'piemonte': ["AL", "AT", "BI", "CN", "NO", "TO", "VB", "VC"],
  'lombardia': ["BG", "BS", "CO", "CR", "LC", "LO", "MB", "MI", "MN", "PV", "SO", "VA"],
  'trentino-alto-adige': ["BZ", "TN"],
  'veneto': ["BL", "PD", "RO", "TV", "VE", "VI", "VR"],
  'friuli-venezia-giulia': ["GO", "PN", "TS", "UD"],
  'liguria': ["GE", "IM", "SP", "SV"],
  'emilia-romagna': ["BO", "FC", "FE", "MO", "PC", "PR", "RA", "RE", "RN"],
};
const provinceToscana = ['AR','FI','GR','LI','LU','MS','PI','PO','PT','SI'];
const tutteProvinceNord = Object.values(provinceNord).flatMap(p => p || []);
const gruppiNord = ['nord-est', 'nord-ovest', 'emilia-romagna'];
const gruppi: Record<Ambito, string[]> = {
  'toscana': ['toscana', ...gruppiNord],
  'valle-daosta': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'piemonte': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'lombardia': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'trentino-alto-adige': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'veneto': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'friuli-venezia-giulia': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'liguria': ['nord-est', 'nord-ovest', 'emilia-romagna'],
  'emilia-romagna': ['nord-est', 'nord-ovest', 'emilia-romagna'],

  nord: gruppiNord,
  centro: ['lazio', 'abruzzo', 'molise', 'umbria', 'marche', 'toscana', ...gruppiNord],
  sud: ['campania', 'calabria', 'puglia', 'basilicata'],
  isole: ['sardegna', 'sicilia'],
  italia: ['nord-est', 'nord-ovest', 'emilia-romagna', 'lazio', 'abruzzo', 'molise', 'umbria', 'marche', 'toscana', 'campania', 'calabria', 'puglia', 'basilicata', 'sardegna', 'sicilia', 'limitrofe']
};
const titoli: Record<Ambito, string> = {
  'toscana': 'Webcam Toscana',
  'valle-daosta': 'Webcam Valle d’Aosta',
  'piemonte': 'Webcam Piemonte',
  'lombardia': 'Webcam Lombardia',
  'trentino-alto-adige': 'Webcam Trentino-Alto Adige',
  'veneto': 'Webcam Veneto',
  'friuli-venezia-giulia': 'Webcam Friuli-Venezia Giulia',
  'liguria': 'Webcam Liguria',
  'emilia-romagna': 'Webcam Emilia-Romagna',

  nord: 'Webcam Nord Italia', centro: 'Webcam Centro Italia',
  sud: 'Webcam Sud Italia', isole: 'Webcam Isole', italia: 'Webcam Tutta Italia'
};
@Component({
  selector: 'app-webcam-aggregato',
  standalone: true,
  imports: [WebcamDashboardComponent, WebcamComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (errore) {
      <p role="alert" style="text-align:center">Impossibile caricare l'archivio. <button type="button" (click)="carica()">Riprova</button></p>
    } @else if (caricamento) {
      <p role="status" style="text-align:center">Caricamento archivio webcam…</p>
    } @else {
      <app-webcam-dashboard [titolo]="titolo" sottotitolo="Archivio completo · filtri per regione e provincia · ordine per quota"
        [filtroRegione]="!provinceRegionali" [webcam]="webcam"></app-webcam-dashboard>
      @if (ambito === 'centro' || ambito === 'italia') {
        <section style="text-align:center">
          <h2>Streaming live · Provincia di Viterbo</h2>
          <button type="button" (click)="mostraLive = !mostraLive">{{ mostraLive ? 'Chiudi live' : 'Apri live' }}</button>
          @if (mostraLive) {
          <webcam [luogo]="'CIVITA DI BAGNOREGIO (VT)'" [altitudine]="'443'" [urlSite]="'vedetta.org'"
            [urlWebcam]="'https://5e0add8153fcd.streamlock.net:1936/vedetta/civita-bagnoregio.stream/playlist.m3u8'" [tipo]="'hls'"></webcam>
          }
        </section>
      }
    }
  `
})
export class WebcamAggregatoComponent implements OnInit, OnDestroy {
  @Input() ambito: Ambito = 'italia';
  webcam: WebcamDashboardItem[] = [];
  caricamento = true;
  errore = false;
  mostraLive = false;
  private destroyed = false;
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly pending = inject(PendingTasks);
  private readonly seo = inject(SEOService);
  private readonly utility = inject(UtiliyService);
  get provinceRegionali(): readonly string[] | undefined {
    return this.ambito === 'toscana' ? provinceToscana : provinceNord[this.ambito];
  }
  private get provinceAmmesse(): readonly string[] | undefined {
    return this.ambito === 'nord' ? tutteProvinceNord : this.provinceRegionali;
  }
  get titolo(): string { return titoli[this.ambito]; }
  ngOnInit(): void {
    const path = this.provinceRegionali ? this.ambito : this.ambito === 'italia' ? 'tutte' : 'tutte-' + this.ambito;
    this.seo.updateMetaInfo(this.titolo + ' - Meteo Campoli', 'Archivio webcam: ' + this.titolo + ', con filtri per regione e provincia.', 'webcam, meteo campoli, ' + this.titolo, 'https://meteocampoli.altervista.org/webcam/montagna/' + path, '');
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    void this.carica();
  }
  async carica(): Promise<void> {
    this.caricamento = true; this.errore = false;
    const done = this.pending.add();
    try {
      const regioni = gruppi[this.ambito];
      const liste = await Promise.all(regioni.map(r => loaders[r]()));
      if (this.destroyed) return;
      if (this.ambito === 'italia') {
        this.webcam = selezionaWebcamItaliaV68(liste.map((items,i)=>({region:regioni[i],items})),
          this.utility.isHttps()).entries.map(e=>e.item);
        return;
      }
      // Same id may occur across views; only omit exact identical records in this aggregate.
      // Keep original ids for Windy/Feratel/Skyline and never mutate regional arrays.
      const ids = new Map<string, WebcamDashboardItem>();
      const risultato: WebcamDashboardItem[] = [];
      for (let i = 0; i < liste.length; i++) {
        for (const w of liste[i]) {
          const provincia = w.luogo.match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase() || '';
          const ammesse = this.provinceAmmesse;
          if (ammesse && !ammesse.includes(provincia)) continue;
          const toscanaDaNord = (this.ambito === 'centro' || this.ambito === 'toscana') && gruppiNord.includes(regioni[i]);
          if (toscanaDaNord) {
            if (!provinceToscana.includes(provincia)) continue;
            // Avoid adding an identical feed twice in this aggregate. Preserve the Windy id if one is available.
            const gia = risultato.findIndex(x => provinceToscana.includes(x.luogo.match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase() || '') &&
              ((!!w.immagine && x.immagine === w.immagine) || (!!w.windyId && x.windyId === w.windyId)) &&
              (!x.windyId || !w.windyId || x.windyId === w.windyId));
            if (gia >= 0) {
              const x = risultato[gia];
              if (!x.windyId && w.windyId) {
                const unita = { ...x, windyId: w.windyId };
                risultato[gia] = unita;
                ids.set(unita.id, unita);
              }
              continue;
            }
          }
          if (this.utility.isHttps() && ['lazio','abruzzo'].includes(regioni[i]) && w.immagine?.startsWith('http://')) continue;
          const existing = ids.get(w.id);
          if (existing && JSON.stringify(existing) === JSON.stringify(w)) continue;
          // Existing duplicate ids can break dashboard tracking; avoid duplicating a record id.
          if (existing) continue;
          ids.set(w.id, w); risultato.push(w);
        }
      }
      this.webcam = risultato;
    } catch (e) {
      if (!this.destroyed) { this.errore = true; console.error('Archivio webcam aggregato', e); }
    } finally {
      if (!this.destroyed) { this.caricamento = false; this.cdr.markForCheck(); }
      done();
    }
  }
  ngOnDestroy(): void { this.destroyed = true; }
}
