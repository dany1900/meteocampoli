import { historyPalette, HISTORY_LEGENDS, HistoryPeriod } from './storico-palette';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges, AfterViewInit, OnDestroy, ElementRef, NgZone } from '@angular/core';
@Component({
    selector: 'app-storico-stazione',
    imports: [CommonModule],
    templateUrl: './storico-stazione.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./storico-stazione.component.css']
})
export class StoricoStazioneComponent implements OnChanges, AfterViewInit, OnDestroy {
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
  ngOnChanges(changes: SimpleChanges): void { this.aggiornaRighe(); this.scheduleFit(); }
  get anni(): number[] { const end = new Date().getFullYear(); return Array.from({ length: Math.max(0, end - this.annoInizio + 1) }, (_, i) => end - i); }
  get titoloMese(): string { return this.mesi[Number(this.mese) - 1] + ' ' + this.anno; }
  get oggi(): Date { return new Date(); }
  get puoAvanti(): boolean { return this.anno * 100 + Number(this.mese) < this.oggi.getFullYear() * 100 + this.oggi.getMonth() + 1; }
  get puoIndietro(): boolean { return this.anno * 100 + Number(this.mese) > this.annoInizio * 100 + 1; }
  scegli(anno: number, mese: number): void { const d = new Date(Number(anno), Number(mese) - 1, 1); const now = new Date(); if (d.getFullYear() < this.annoInizio || d > now)
    return; this.periodoChange.emit(d); }
  sposta(delta: number): void { const d = new Date(this.anno, Number(this.mese) - 1 + delta, 1); this.scegli(d.getFullYear(), d.getMonth() + 1); }
  closePeriodPicker(event: FocusEvent, picker: HTMLDetailsElement): void {
    if (!picker.contains(event.relatedTarget as Node | null)) picker.open = false;
  }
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
  readonly legende = HISTORY_LEGENDS;
  private paletteCache = new Map<string, string>();

  colore(r: any, c: string, periodo: HistoryPeriod = 'day'): string {
    let n = this.numero(this.valoreRaw(r, c));
    if (c === 'pressione' || c === 'umidita') {
      const min = this.numero(r?.[c + 'Min']);
      const max = this.numero(r?.[c + 'Max']);
      n = min === null ? max : max === null ? min : (min + max) / 2;
    }
    const key = `${c}|${periodo}|${n}`;
    const cached = this.paletteCache.get(key);
    if (cached !== undefined) return cached;
    const style = historyPalette(c, n, periodo);
    if (this.paletteCache.size >= 4096) this.paletteCache.clear();
    this.paletteCache.set(key, style);
    return style;
  }
  ordina(c: string, annual = false): void { if (annual) {
    this.annualAsc = this.annualSortKey === c ? !this.annualAsc : true;
    this.annualSortKey = c;
  }
  else {
    this.asc = this.sortKey === c ? !this.asc : true;
    this.sortKey = c;
  } this.aggiornaRighe(); this.scheduleFit(); }
  private sorted(rows: any[], c: string, asc: boolean): any[] { return rows.slice().sort((a, b) => { const x = this.numero(c === 'anno' ? String(a.anno).replace(/\*+$/, '') : this.valoreRaw(a, c)), y = this.numero(c === 'anno' ? String(b.anno).replace(/\*+$/, '') : this.valoreRaw(b, c)); if (x === null)
    return y === null ? 0 : 1; if (y === null)
    return -1; return (x - y) * (asc ? 1 : -1); }); }
  private aggiornaRighe(): void { const rows = this.giornalieri || []; this.riepilogo = rows.find(r => String(r.giorno).toLowerCase() === 'mensile') || null; this.righe = this.sorted(rows.filter(r => r !== this.riepilogo), this.sortKey, this.asc); this.righeAnnuali = this.sorted(this.annuali || [], this.annualSortKey, this.annualAsc); }
  get cards(): string[] { return ['tempMin', 'tempMax', 'tempMedia', 'pioggia', 'vento'].filter(c => this.colonne.includes(c)); }

  // Adatta una volta per colonna, non durante lo scroll o ogni change detection.
  private fitFrame: number | null = null;
  private fitObserver: ResizeObserver | null = null;
  private fitReady = false;
  private fitDestroyed = false;
  private fitWidthKey = '';
  private readonly onFitResize = () => {
    const key = `${this.host.nativeElement.clientWidth}|${window.innerWidth}|${window.matchMedia('(max-width: 1100px)').matches}|${window.matchMedia('(orientation: portrait)').matches}`;
    if (key === this.fitWidthKey) return;
    this.fitWidthKey = key;
    this.scheduleFit();
  };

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
      if (document.fonts) document.fonts.ready.then(() => this.scheduleFit());
      this.onFitResize();
    });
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
    const tables = this.host.nativeElement.querySelectorAll<HTMLTableElement>('.table-wrap table');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    // V858: measure headings and hero text against their real available width.
    const fitLabel = (el: HTMLElement, box: HTMLElement, cap: number) => {
      el.style.removeProperty('--mc858-fit');
      const st = window.getComputedStyle(el);
      const max = Math.min(cap, parseFloat(st.fontSize) || cap);
      const bs = window.getComputedStyle(box);
      const available = box.clientWidth - (parseFloat(bs.paddingLeft) || 0) - (parseFloat(bs.paddingRight) || 0) - 3;
      if (available <= 0) return;
      ctx.font = `${st.fontWeight} ${max}px ${st.fontFamily}`;
      const measured = ctx.measureText(el.textContent?.trim().replace(/\s+/g, ' ') || '').width;
      const size = Math.max(1, Math.floor(Math.min(max, measured ? max * available / measured : max) * 10) / 10);
      el.style.setProperty('--mc858-fit', `${size}px`);
    };
    this.host.nativeElement.querySelectorAll<HTMLElement>('.hero h2.font-titolo-stazione, .hero p.font-sottotitolo').forEach(el => {
      if (el.parentElement) fitLabel(el, el.parentElement, el.tagName === 'H2' ? 48 : 25);
    });
    this.host.nativeElement.querySelectorAll<HTMLElement>('.toolbar .font-macro-area, .toolbar .eyebrow, .metrics .font-card-label').forEach(el => {
      if (el.parentElement) fitLabel(el, el.parentElement, el.classList.contains('font-macro-area') ? 46 : 24);
    });
    this.host.nativeElement.querySelectorAll<HTMLElement>('.panel .status.font-dettagli').forEach(el => {
      if (el.parentElement) fitLabel(el, el.parentElement, 19);
    });
    this.host.nativeElement.querySelectorAll<HTMLElement>('.metrics .font-card-valore').forEach(el => {
      el.style.removeProperty('--mc85963-fit');
      const cap = parseFloat(window.getComputedStyle(el).fontSize);
      if (!cap || !el.clientWidth) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      const width = range.getBoundingClientRect().width;
      const size = Math.max(1, Math.floor(Math.min(cap, width ? cap * Math.max(1, el.clientWidth - 2) / width : cap) * 10) / 10);
      el.style.setProperty('--mc85963-fit', `${size}px`);
    });
    // V859.66: uniform typography within each metric row on mobile/tablet.
    if (window.matchMedia('(max-width: 1100px), (pointer: coarse)').matches) {
      this.host.nativeElement.querySelectorAll<HTMLElement>('.panel .metrics').forEach(group => {
        for (const [selector, prop] of [
          ['.font-card-label', '--mc858-fit'],
          ['.font-card-valore', '--mc85963-fit']
        ]) {
          const elements = Array.from(group.querySelectorAll<HTMLElement>(selector));
          const sizes = elements.map(el => parseFloat(window.getComputedStyle(el).fontSize)).filter(n => Number.isFinite(n) && n > 0);
          if (sizes.length) {
            const size = Math.min(...sizes);
            elements.forEach(el => el.style.setProperty(prop, `${size}px`));
          }
        }
      });
    }
    tables.forEach(table => {
      table.querySelectorAll<HTMLElement>('th .font-tabella-header, th .font-tabella-unita').forEach(el => {
        const cell = el.closest('th');
        if (cell) fitLabel(el, cell, 19);
      });
      // Footer separato: la scritta MENSILE non rimpicciolisce i giorni.
      for (const section of ['tbody', 'tfoot']) {
        const groups = new Map<string, { elements: HTMLElement[]; size: number }>();
        table.querySelectorAll<HTMLElement>(`${section} td .fit-text`).forEach(el => {
          const cell = el.closest('td');
          const col = cell?.getAttribute('data-col');
          if (!cell || !col || !cell.clientWidth) return;
          const style = window.getComputedStyle(cell);
          const available = cell.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 3;
          if (available <= 0) return;
          const max = parseFloat(style.fontSize);
          if (!Number.isFinite(max) || max <= 0) return;
          ctx.font = `${style.fontWeight} ${max}px ${style.fontFamily}`;
          const text = el.textContent?.trim().replace(/\s+/g, ' ') || '—';
          const measured = ctx.measureText(text).width;
          const size = Math.floor(Math.min(max, measured > 0 ? max * available / measured : max) * 10) / 10;
          const group = groups.get(col) || { elements: [], size: max };
          group.elements.push(el);
          group.size = Math.min(group.size, Math.max(1, size));
          groups.set(col, group);
        });
        const commonSize = Math.min(...Array.from(groups.entries()).filter(([col]) => !['giorno', 'anno', 'pressione', 'umidita'].includes(col)).map(([, group]) => group.size));
        groups.forEach((group, col) => {
          const size = `${['giorno', 'anno', 'pressione', 'umidita'].includes(col) ? group.size : Math.min(group.size, commonSize)}px`;
          group.elements.forEach(el => {
            if (el.style.getPropertyValue('--fit-font') !== size) el.style.setProperty('--fit-font', size);
          });
        });
      }
    });
  }
}
