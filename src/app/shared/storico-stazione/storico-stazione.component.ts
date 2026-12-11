import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, AfterViewInit, AfterViewChecked, OnDestroy, ElementRef, NgZone } from '@angular/core';
@Component({
    selector: 'app-storico-stazione',
    imports: [CommonModule],
    templateUrl: './storico-stazione.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./storico-stazione.component.css']
})
export class StoricoStazioneComponent implements OnChanges, AfterViewInit, AfterViewChecked, OnDestroy {
  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  @Input()
  nome = '';
  @Input()
  quota: number;
  @Input()
  anno = new Date().getFullYear();
  @Input()
  mese = new Date().getMonth() + 1;
  @Input()
  annoInizio = 2024;
  @Input()
  giornalieri: any[] = [];
  @Input()
  annuali: any[] = [];
  @Input()
  colonne: string[] = ['giorno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'umidita', 'pioggia'];
  @Input()
  colonneAnnuali: string[] = ['anno', 'tempMin', 'tempMax', 'tempMedia', 'vento', 'pressione', 'pioggiaGiornalieraMax', 'pioggia'];
  @Input()
  loading = false;
  @Input()
  loadingAnnuali = false;
  @Input()
  fonte = '';
  @Input()
  dettagli = '';
  @Input()
  avviso = '';
  @Input()
  notaMensile = '';

  get contieneProvvisori(): boolean {
    return this.righe.some(r => r.provvisorio === true);
  }
  @Input()
  notaAnnuale = '';
  @Output()
  periodoChange = new EventEmitter<Date>();
  readonly mesi = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  readonly labels: {
    [key: string]: string;
  } = { giorno: 'Giorno', anno: 'Anno', tempMin: 'Minima', tempMax: 'Massima', tempMedia: 'Media', vento: 'Raffica max', pressione: 'Pressione min/max', umidita: 'Umidità min/max', pioggia: 'Pioggia', pioggiaGiornalieraMax: 'Pioggia max 24h' };
  // Etichette compatte solo per le intestazioni delle tabelle.
  readonly labelsTabella: { [key: string]: string } = {
    giorno: 'Giorno',
    anno: 'Anno',
    tempMin: 'Minima',
    tempMax: 'Massima',
    tempMedia: 'Media',
    vento: 'Raffica',
    pressione: 'Pressione',
    umidita: 'Umidità',
    pioggia: 'Pioggia',
    pioggiaGiornalieraMax: 'Pioggia 24h'
  };
  readonly units: {
    [key: string]: string;
  } = { tempMin: '°C', tempMax: '°C', tempMedia: '°C', vento: 'km/h', pressione: 'hPa', umidita: '%', pioggia: 'mm', pioggiaGiornalieraMax: 'mm' };
  sortKey = 'giorno';
  annualSortKey = 'anno';
  asc = true;
  annualAsc = false;
  righe: any[] = [];
  righeAnnuali: any[] = [];
  riepilogo: any = null;
  ngOnChanges(changes: SimpleChanges): void { this.aggiornaRighe(); }
  get anni(): number[] { const end = new Date().getFullYear(); return Array.from({ length: Math.max(0, end - this.annoInizio + 1) }, (_, i) => end - i); }
  get titoloMese(): string { return this.mesi[Number(this.mese) - 1] + ' ' + this.anno; }
  get oggi(): Date { return new Date(); }
  get puoAvanti(): boolean { return this.anno * 100 + Number(this.mese) < this.oggi.getFullYear() * 100 + this.oggi.getMonth() + 1; }
  get puoIndietro(): boolean { return this.anno * 100 + Number(this.mese) > this.annoInizio * 100 + 1; }
  scegli(anno: number, mese: number): void { const d = new Date(Number(anno), Number(mese) - 1, 1); const now = new Date(); if (d.getFullYear() < this.annoInizio || d > now)
    return; this.periodoChange.emit(d); }
  sposta(delta: number): void { const d = new Date(this.anno, Number(this.mese) - 1 + delta, 1); this.scegli(d.getFullYear(), d.getMonth() + 1); }
  cambiaAnno(value: string): void { const a = Number(value); this.scegli(a, a === this.oggi.getFullYear() ? Math.min(Number(this.mese), this.oggi.getMonth() + 1) : Number(this.mese)); }
  numero(v: any): number | null { if (v === null || v === undefined || String(v).trim() === '')
    return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; }
  chiave(c: string): string { return ({ vento: 'ventoMax', pressione: 'pressioneMin', umidita: 'umiditaMin' } as {
    [key: string]: string;
  })[c] || c; }
  valoreRaw(r: any, c: string): any {
    if (!r)
      return null;
    if (c === 'pioggiaGiornalieraMax')
      return r.pioggiaGiornalieraMax ?? r.pioggiaMaxEvento;
    return r[this.chiave(c)];
  }
  format(v: any, dec: number): string { const n = this.numero(v); return n === null ? '—' : n.toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: false }); }
  valore(r: any, c: string): string { if (!r)
    return '—'; if (c === 'giorno' || c === 'anno')
    return String(r[c] ?? '—'); if (c === 'pressione' || c === 'umidita') {
    const a = this.format(r[c + 'Min'], c === 'pressione' ? 1 : 0), b = this.format(r[c + 'Max'], c === 'pressione' ? 1 : 0);
    return a === '—' && b === '—' ? '—' : a + ' – ' + b;
  } return this.format(this.valoreRaw(r, c), 1); }
  colore(r: any, c: string): string { const n = this.numero(this.valoreRaw(r, c)); if (n === null)
    return 'muted'; if (c.indexOf('temp') === 0) {
    return n < 0 ? 'ice' : n < 10 ? 'cool' : n < 20 ? 'mild' : n < 30 ? 'warm' : 'hot';
  } return c === 'pioggia' || c === 'pioggiaGiornalieraMax' ? 'rain' : c === 'vento' ? 'wind' : c === 'pressione' ? 'pressure' : c === 'umidita' ? 'humidity' : 'plain'; }
  ordina(c: string, annual = false): void { if (annual) {
    this.annualAsc = this.annualSortKey === c ? !this.annualAsc : true;
    this.annualSortKey = c;
  }
  else {
    this.asc = this.sortKey === c ? !this.asc : true;
    this.sortKey = c;
  } this.aggiornaRighe(); }
  private sorted(rows: any[], c: string, asc: boolean): any[] { return rows.slice().sort((a, b) => { const x = this.numero(c === 'anno' ? String(a.anno).replace(/\*+$/, '') : this.valoreRaw(a, c)), y = this.numero(c === 'anno' ? String(b.anno).replace(/\*+$/, '') : this.valoreRaw(b, c)); if (x === null)
    return y === null ? 0 : 1; if (y === null)
    return -1; return (x - y) * (asc ? 1 : -1); }); }
  private aggiornaRighe(): void { const rows = this.giornalieri || []; this.riepilogo = rows.find(r => String(r.giorno).toLowerCase() === 'mensile') || null; this.righe = this.sorted(rows.filter(r => r !== this.riepilogo), this.sortKey, this.asc); this.righeAnnuali = this.sorted(this.annuali || [], this.annualSortKey, this.annualAsc); }
  get cards(): string[] { return ['tempMin', 'tempMax', 'tempMedia', 'pioggia', 'vento'].filter(c => this.colonne.includes(c)); }

  // Adatta il testo alla cella reale dopo rendering, cambio mese e resize.
  private fitFrame: number | null = null;
  private fitObserver: ResizeObserver | null = null;
  private fitReady = false;
  private fitDestroyed = false;
  private fitCache = new WeakMap<HTMLElement, string>();
  private readonly onFitResize = () => this.scheduleFit();

  constructor(private host: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngAfterViewInit(): void {
    if (!this.mcIsBrowser) return;
    this.fitReady = true;
    this.zone.runOutsideAngular(() => {
      window.addEventListener('resize', this.onFitResize);
      if (typeof ResizeObserver !== 'undefined') {
        this.fitObserver = new ResizeObserver(this.onFitResize);
        this.fitObserver.observe(this.host.nativeElement);
      }
      if (document.fonts) {
        document.fonts.ready.then(() => {
          this.fitCache = new WeakMap<HTMLElement, string>();
          this.scheduleFit();
        });
      }
    });
    this.scheduleFit();
  }

  ngAfterViewChecked(): void {
    this.scheduleFit();
  }

  ngOnDestroy(): void {
    this.fitDestroyed = true;
    this.fitObserver?.disconnect();
    if (this.mcIsBrowser) {
      window.removeEventListener('resize', this.onFitResize);
      if (this.fitFrame !== null) window.cancelAnimationFrame(this.fitFrame);
    }
  }

  private scheduleFit(): void {
    if (!this.fitReady || this.fitDestroyed || this.fitFrame !== null) return;
    this.zone.runOutsideAngular(() => {
      this.fitFrame = window.requestAnimationFrame(() => {
        this.fitFrame = null;
        this.fitCells();
      });
    });
  }

  private fitCells(): void {
    const mobile = window.matchMedia('(max-width: 1100px)').matches;
    const elements = this.host.nativeElement.querySelectorAll<HTMLElement>('td .fit-text');
    elements.forEach(el => {
      const cell = el.closest('td');
      if (!cell || !cell.clientWidth) return;
      const pressure = cell.getAttribute('data-col') === 'pressione';
      if (pressure && !mobile) {
        el.style.removeProperty('--fit-font');
        this.fitCache.delete(el);
        return;
      }
      const style = window.getComputedStyle(cell);
      const available = cell.clientWidth - parseFloat(style.paddingLeft)
        - parseFloat(style.paddingRight) - 2;
      if (available <= 0) return;
      const max = pressure
        ? (parseFloat(style.getPropertyValue('--font-pressione-max-mobile')) || 36)
        : parseFloat(style.fontSize);
      if (!Number.isFinite(max) || max <= 0) return;
      const key = `${available}|${max}|${el.textContent}|${style.fontFamily}|${style.fontWeight}`;
      if (this.fitCache.get(el) === key) return;
      const setSize = (px: number) => el.style.setProperty('--fit-font', `${px}px`);
      setSize(max);
      if (el.getBoundingClientRect().width > available) {
        let low = 0.5;
        let high = max;
        for (let i = 0; i < 10; i++) {
          const mid = (low + high) / 2;
          setSize(mid);
          if (el.getBoundingClientRect().width <= available) low = mid;
          else high = mid;
        }
        setSize(Math.floor(low * 10) / 10);
      }
      this.fitCache.set(el, key);
    });
  }
}
