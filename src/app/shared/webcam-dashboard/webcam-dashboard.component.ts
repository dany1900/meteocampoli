
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, Input, Output, EventEmitter, OnInit, TemplateRef, HostListener, AfterViewInit, OnDestroy, ElementRef, NgZone } from '@angular/core';
import { ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

export interface WebcamDashboardItem {
  id: string;
  luogo: string;
  quota: number;
  fonte: string;
  immagine?: string;
  streamUrl?: string;
  windyId?: string;
  storica?: boolean;
}

type Layout = 'panoramica' | 'compatta';
type Contenuto = 'immagini' | 'timelapse';
type Ordine = 'originale' | 'quota' | 'nome';

@Component({
    selector: 'app-webcam-dashboard',
    imports: [],
    templateUrl: './webcam-dashboard.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-dashboard.component.css']
})
export class WebcamDashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly mcZonelessCdr = mcInject(McZonelessCdr);
  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  // Compatibilità con le regioni che gestiscono già il filtro nel padre.
  @Input() province: { codice: string; nome: string }[] = [];
  @Input() provincia = '';
  @Output() provinciaChange = new EventEmitter<string>();

  private readonly nomiProvince: Record<string, string> = {
    FR: 'Frosinone', RM: 'Roma', RI: 'Rieti', LT: 'Latina', VT: 'Viterbo',
    AQ: 'L’Aquila', TE: 'Teramo', CH: 'Chieti', PE: 'Pescara',
    CB: 'Campobasso', IS: 'Isernia', PG: 'Perugia', TR: 'Terni',
    AN: 'Ancona', AP: 'Ascoli Piceno', FM: 'Fermo', MC: 'Macerata', PU: 'Pesaro e Urbino',
    AR: 'Arezzo', FI: 'Firenze', GR: 'Grosseto', LI: 'Livorno', LU: 'Lucca',
    MS: 'Massa Carrara', PI: 'Pisa', PT: 'Pistoia', PO: 'Prato', SI: 'Siena',
    AV: 'Avellino', BN: 'Benevento', BV: 'Benevento', CE: 'Caserta', NA: 'Napoli', SA: 'Salerno',
    CS: 'Cosenza', CZ: 'Catanzaro', KR: 'Crotone', RC: 'Reggio Calabria', VV: 'Vibo Valentia',
    BA: 'Bari', BT: 'Barletta-Andria-Trani', BR: 'Brindisi', FG: 'Foggia', LE: 'Lecce', TA: 'Taranto',
    PZ: 'Potenza', MT: 'Matera',
    NU: 'Nuoro', SS: 'Sassari', SU: 'Sud Sardegna', CA: 'Cagliari', OR: 'Oristano',
    CT: 'Catania', PA: 'Palermo', EN: 'Enna', AG: 'Agrigento', ME: 'Messina',
    CL: 'Caltanissetta', RG: 'Ragusa', SR: 'Siracusa', TP: 'Trapani',
    BZ: 'Bolzano', BL: 'Belluno', TN: 'Trento', BS: 'Brescia',
    AO: 'Aosta', VC: 'Vercelli', SO: 'Sondrio', TO: 'Torino',
    CN: 'Cuneo', CO: 'Como', PV: 'Pavia', MO: 'Modena',
    RE: 'Reggio Emilia', PR: 'Parma', FC: 'Forlì-Cesena', BO: 'Bologna'
  };

  @Input() filtroRegione = false;
  regione = '';

  private readonly regionePerProvincia: Record<string, string> = {
    AO: 'Valle d’Aosta', AL: 'Piemonte', AT: 'Piemonte', BI: 'Piemonte',
    CN: 'Piemonte', NO: 'Piemonte', TO: 'Piemonte', VB: 'Piemonte', VC: 'Piemonte',
    BG: 'Lombardia', BS: 'Lombardia', CO: 'Lombardia', CR: 'Lombardia',
    LC: 'Lombardia', LO: 'Lombardia', MB: 'Lombardia', MI: 'Lombardia',
    MN: 'Lombardia', PV: 'Lombardia', SO: 'Lombardia', VA: 'Lombardia',
    BZ: 'Trentino-Alto Adige', TN: 'Trentino-Alto Adige',
    BL: 'Veneto', PD: 'Veneto', RO: 'Veneto', TV: 'Veneto', VE: 'Veneto',
    VI: 'Veneto', VR: 'Veneto', GO: 'Friuli-Venezia Giulia', PN: 'Friuli-Venezia Giulia',
    TS: 'Friuli-Venezia Giulia', UD: 'Friuli-Venezia Giulia',
    GE: 'Liguria', IM: 'Liguria', SP: 'Liguria', SV: 'Liguria',
    BO: 'Emilia-Romagna', FC: 'Emilia-Romagna', FE: 'Emilia-Romagna',
    MO: 'Emilia-Romagna', PC: 'Emilia-Romagna', PR: 'Emilia-Romagna',
    RA: 'Emilia-Romagna', RE: 'Emilia-Romagna', RN: 'Emilia-Romagna',
    AR: 'Toscana', FI: 'Toscana', GR: 'Toscana', LI: 'Toscana', LU: 'Toscana',
    MS: 'Toscana', PI: 'Toscana', PO: 'Toscana', PT: 'Toscana', SI: 'Toscana'
  };

  getRegione(luogo: string): string {
    return this.regionePerProvincia[this.getProvincia(luogo)] || '';
  }

  get regioniDisponibili(): string[] {
    return Array.from(new Set(this.webcam.map(w => this.getRegione(w.luogo))
      .filter(Boolean))).sort((a, b) => a.localeCompare(b, 'it'));
  }

  cambiaRegione(regione: string): void {
    if (regione && !this.regioniDisponibili.includes(regione)) return;
    this.regione = regione;
    this.provincia = '';
    this.playerAttivo = null;
    this.provinciaChange.emit('');
    this.programmaTitoli();
  }

  get provinceDisponibili(): { codice: string; nome: string }[] {
    // Le liste esplicite restano autorevoli, anche se il padre filtra webcam.
    if (this.province.length) {
      return this.province.filter(p => !this.filtroRegione || !this.regione ||
        !p.codice || this.regionePerProvincia[p.codice] === this.regione);
    }

    const codici = Array.from(new Set(this.webcam
      .filter(w => !this.filtroRegione || !this.regione || this.getRegione(w.luogo) === this.regione)
      .map(w => this.getProvincia(w.luogo))
      .filter(codice => !!codice)));

    return [
      { codice: '', nome: 'Tutte le province' },
      ...codici.map(codice => ({ codice, nome: this.nomiProvince[codice] || codice }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'it'))
    ];
  }

  cambiaProvincia(codice: string): void {
    if (!this.provinceDisponibili.some(p => p.codice === codice)) return;
    this.playerAttivo = null;
    this.provincia = codice;
    this.provinciaChange.emit(codice);
    this.programmaTitoli();
  }

  @Input() titolo = 'Webcam';
  @Input() sottotitolo = '';
  @Input() webcam: WebcamDashboardItem[] = [];
  @Input() playerTemplate: TemplateRef<any> | null = null;

  private readonly storagePrefix = 'meteocampoli.webcam.v2';

  layout: Layout = 'compatta';
  contenuto: Contenuto = 'immagini';
  ordine: Ordine = 'quota';
  ricerca = '';
  soloTimelapse = false;
  zoomTimelapse = false;
  playerAttivo: string | null = null;
  errori = new Set<string>();
  versione = Date.now();
  // Ritardi tra tentativi, soltanto dopo un errore effettivo.
  readonly ritardiRetry = [3000, 8000, 15000];
  readonly tentativi = new Map<string, number>();
  readonly inAttesaRetry = new Set<string>();
  private readonly timerRetry = new Map<string, ReturnType<typeof setTimeout>>();
  private readonly nonceRetry = new Map<string, string>();

  private annullaRetry(): void {
    this.timerRetry.forEach(timer => clearTimeout(timer));
    this.timerRetry.clear();
    this.inAttesaRetry.clear();
    this.tentativi.clear();
    this.nonceRetry.clear();
  }
  zoom: WebcamDashboardItem | null = null;

  private readonly playerUrls = new Map<string, SafeResourceUrl>();

  private observer?: ResizeObserver;
  private mutations?: MutationObserver;
  private frame = 0;
  private destroyed = false;
  private ultimaLarghezza = -1;
  private readonly titoliMisurati = new WeakMap<HTMLElement, string>();

  constructor(
    private sanitizer: DomSanitizer,
    private host: ElementRef<HTMLElement>,
    private zone: NgZone
  ) {}

  ngAfterViewInit(): void {
    if (!this.mcIsBrowser) { return; }
    // Nessuna misurazione deve innescare un nuovo ciclo Angular.
    this.zone.runOutsideAngular(() => {
      const root = this.host.nativeElement;
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(entries => {
          const width = entries[0]?.contentRect.width;
          if (width === undefined || Math.abs(width - this.ultimaLarghezza) < 0.5) return;
          this.ultimaLarghezza = width;
          this.programmaTitoli();
        });
        this.observer.observe(root);
      }
      if (typeof MutationObserver !== 'undefined') {
        this.mutations = new MutationObserver(records => {
          const riguardaTitoli = records.some(record => {
            if (record.type === 'characterData') {
              return !!record.target.parentElement?.closest('.wc-fit');
            }
            return Array.from(record.addedNodes).some(node =>
              node instanceof Element &&
              (node.matches('.wc-fit, .wc-player, .wc-player iframe') || !!node.querySelector('.wc-fit, .wc-player'))
            );
          });
          if (riguardaTitoli) this.programmaTitoli();
        });
        this.mutations.observe(root, { childList: true, subtree: true, characterData: true });
      }
      this.programmaTitoli();
      if (document.fonts) document.fonts.ready.then(() => {
        if (this.destroyed) return;
        root.querySelectorAll<HTMLElement>('.wc-fit').forEach(el => this.titoliMisurati.delete(el));
        this.programmaTitoli();
      });
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.annullaRetry();
    this.observer?.disconnect();
    this.mutations?.disconnect();
    if (this.mcIsBrowser) {
      cancelAnimationFrame(this.frame);
      this.chiudiZoom();
    }
  }

  @HostListener('window:resize')
  programmaTitoli(): void {
    if (!this.mcIsBrowser) { return; }
    if (this.destroyed || this.frame) return;
    this.zone.runOutsideAngular(() => {
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        if (!this.destroyed) {
          this.adattaTitoli();
          this.adattaPlayerWindy();
        }
      });
    });
  }

  /**
   * V7.8 - Fix rendering Windy su mobile.
   *
   * Utilizza un viewport virtuale più grande e ridimensiona
   * l'intero iframe senza modificare le dimensioni della card.
   *
   * Compatibile con:
   * - Compatta
   * - Panoramica
   * - Fullscreen Meteo Campoli
   */
  private adattaPlayerWindy(): void {

    const root = this.host.nativeElement;

    const mobile =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth <= 1025;

    root.querySelectorAll<HTMLIFrameElement>(
      '.wc-player:not(.wc-stream) iframe, .wc-zoom-player iframe'
    ).forEach(iframe => {

      const contenitore = iframe.parentElement;

      if (!contenitore) {
        return;
      }

      const larghezza = contenitore.clientWidth;
      const altezza = contenitore.clientHeight;

      if (!larghezza || !altezza) {
        return;
      }

      const fullscreen =
        !!iframe.closest('.wc-zoom-player');

      const compatta =
        this.layout === 'compatta' && !fullscreen;

      // Viewport virtuale Windy.
      const larghezzaMinima = mobile
        ? 1024
        : compatta
          ? 640
          : larghezza;

      const scala = Math.min(
        1,
        larghezza / larghezzaMinima
      );

      const larghezzaVirtuale = larghezza / scala;
      const altezzaVirtuale = altezza / scala;

      iframe.style.setProperty(
        'width',
        `${larghezzaVirtuale}px`,
        'important'
      );

      iframe.style.setProperty(
        'height',
        `${altezzaVirtuale}px`,
        'important'
      );

      iframe.style.maxWidth = 'none';
      iframe.style.maxHeight = 'none';

      iframe.style.position = 'absolute';
      iframe.style.top = '0';
      iframe.style.left = '0';
      iframe.style.right = 'auto';
      iframe.style.bottom = 'auto';

      iframe.style.transformOrigin = 'top left';

      iframe.style.setProperty(
        'transform',
        scala < 1 ? `scale(${scala})` : 'none',
        'important'
      );

      contenitore.style.overflow = 'hidden';

    });
  }


  private adattaTitoli(): void {
    const compatta = this.layout === 'compatta';
    this.host.nativeElement.querySelectorAll<HTMLElement>('.wc-fit').forEach(el => {
      const width = el.clientWidth;
      if (!width) return;
      const isDetail = el.classList.contains('wc-title-sub');
      const main = isDetail ? el.parentElement?.querySelector<HTMLElement>('.wc-title-main') : null;
      const mainSize = main ? parseFloat(getComputedStyle(main).fontSize) : 0;
      const ratioValue = parseFloat(getComputedStyle(el).getPropertyValue('--rapporto-dettaglio'));
      const ratio = Number.isFinite(ratioValue) ? Math.max(0.1, Math.min(0.95, ratioValue)) : 0.76;
      const key = [width, window.innerWidth, window.innerHeight, this.layout, el.parentElement?.textContent, el.textContent, mainSize, ratio].join('|');
      if (this.titoliMisurati.get(el) === key) return;
      el.style.removeProperty('font-size');
      const cssBase = parseFloat(getComputedStyle(el).fontSize);
      // In compatta il sottotitolo parte dal proprio font CSS e si riduce solo se non entra.
      const base = isDetail && !compatta && mainSize > 0
        ? Math.min(cssBase, mainSize * ratio)
        : cssBase;
      if (!Number.isFinite(base) || base <= 0) return;
      // V6.0: i nomi principali in modalità compatta possono usare due righe,
      // indipendentemente dalla presenza del sottotitolo.
      const righe = el.classList.contains('wc-title-main') && compatta ? 2 : 1;
      let min = Math.min(1, base);
      let max = base;
      const entra = (size: number): boolean => {
        el.style.fontSize = size + 'px';
        const line = parseFloat(getComputedStyle(el).lineHeight) || size * 1.15;
        return el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= Math.ceil(line * righe) + 1;
      };
      if (!entra(base)) {
        for (let i = 0; i < 10; i++) {
          const medio = (min + max) / 2;
          if (entra(medio)) min = medio;
          else max = medio;
        }
        el.style.fontSize = Math.floor(min * 10) / 10 + 'px';
      }
      this.titoliMisurati.set(el, key);
    });
  }

  apriZoom(webcam: WebcamDashboardItem): void {

    this.zoomTimelapse =
      this.contenuto === 'timelapse' &&
      !!webcam.windyId;

    this.zoom = webcam;

    const root = this.host.nativeElement
      .querySelector<HTMLElement>('.wc-overlay');

    if (root &&
      !document.fullscreenElement &&
      root.requestFullscreen) {

      root.requestFullscreen().catch(() => {
        // Fallback tramite overlay CSS.
      });

    }
  }


  @HostListener('document:fullscreenchange')
  fullscreenCambiato(): void {
    if (!document.fullscreenElement) this.zoom = null;
    this.programmaTitoli();
  }

  windyPlayer(webcam: WebcamDashboardItem): SafeResourceUrl | null {
    const id = webcam.windyId;
    if (!id || !/^\d+$/.test(id)) return null;
    let url = this.playerUrls.get(id);
    if (!url) {
      url = this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://webcams.windy.com/webcams/public/embed/player?webcamId=${id}&playerType=day&interactive=true&loop=false&forceFullScreenOnOverlayPlay=false`
      );
      this.playerUrls.set(id, url);
    }
    return url;
  }

  @HostListener('document:keydown.escape')
  chiudiZoom(): void {
    this.zoom = null;
    if (document.fullscreenElement === this.host.nativeElement.querySelector('.wc-overlay') && !!document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  ngOnInit(): void {
    if (!this.mcIsBrowser) { return; }
    try {
      const l = localStorage.getItem(this.storageKey('layout-compatta-v1'));
      const c = localStorage.getItem(this.storageKey('contenuto'));
      const o = localStorage.getItem(this.storageKey('ordine'));

      if (l === 'panoramica' || l === 'compatta') {
        this.layout = l;
      }

      if (c === 'immagini' || c === 'timelapse') {
        this.contenuto = c;
      }

      if (o === 'originale' || o === 'quota' || o === 'nome') {
        this.ordine = o;
      }
    } catch {}
  }

  cambiaLayout(layout: Layout): void {
    this.layout = layout;
    this.programmaTitoli();

    try {
      localStorage.setItem(this.storageKey('layout-compatta-v1'), layout);
    } catch {}
  }

  cambiaContenuto(contenuto: Contenuto): void {
    this.contenuto = contenuto;
    this.playerAttivo = null;

    try {
      localStorage.setItem(this.storageKey('contenuto'), contenuto);
    } catch {}
  }

  cambiaOrdine(valore: string): void {
    if (valore !== 'originale' && valore !== 'quota' && valore !== 'nome') {
      return;
    }

    this.ordine = valore;

    try {
      localStorage.setItem(this.storageKey('ordine'), valore);
    } catch {}
  }

  get numeroTimelapse(): number {
    return this.webcam.filter((camera) => !!camera.windyId).length;
  }

  private cachedFilterSource: WebcamDashboardItem[] | null = null;
  private cachedFilterLength = -1;
  private cachedFilterKey = '';
  private cachedFilterResult: WebcamDashboardItem[] = [];

  get filtrate(): WebcamDashboardItem[] {
    const query = this.ricerca.trim().toLocaleLowerCase('it-IT');
    const key = JSON.stringify([query, this.filtroRegione, this.regione, this.province.length, this.provincia, this.soloTimelapse, this.ordine]);
    if (this.cachedFilterSource === this.webcam && this.cachedFilterLength === this.webcam.length && this.cachedFilterKey === key) {
      return this.cachedFilterResult;
    }

    const lista = this.webcam.filter((camera) =>
      (!this.filtroRegione || !this.regione || this.getRegione(camera.luogo) === this.regione) &&
      (this.province.length > 0 || !this.provincia ||
        this.getProvincia(camera.luogo) === this.provincia) &&
      (!this.soloTimelapse || !!camera.windyId) &&
      (!query || `${camera.luogo} ${camera.fonte} ${camera.quota}`
        .toLocaleLowerCase('it-IT')
        .includes(query))
    );

    if (this.ordine === 'quota') {
      lista.sort((a, b) => b.quota - a.quota);
    }

    if (this.ordine === 'nome') {
      lista.sort((a, b) => a.luogo.localeCompare(b.luogo, 'it'));
    }

    this.cachedFilterSource = this.webcam;
    this.cachedFilterLength = this.webcam.length;
    this.cachedFilterKey = key;
    this.cachedFilterResult = lista;
    return lista;
  }

  private readonly proxyWebcamMatchers: {
    cam: string;
    match: (url: URL) => boolean;
  }[] = [
    {
      cam: 'livata',
      match: url =>
        /^(?:www\.)?livata\.it$/i.test(url.hostname) &&
        url.pathname === '/ccam.jpg'
    },
    {
      cam: 'monna',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/monna002/foto/monna_arrivo2.jpg'
    },
    {
      cam: 'wterm-foscam',
      match: url =>
        /^(?:www\.)?wterm\.netsons\.org$/i.test(url.hostname) &&
        url.pathname === '/foscam/FoscamCamera_E8ABFAA5158D/snap/webcamlogo.php'
    },
    {
      cam: 'passolanciano',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/pl/upt360/foto/passolanciano_05gz2.jpg'
    },
    {
      cam: 'roccadimezzo',
      match: url =>
        /^(?:www\.)?caputfrigoris\.it$/i.test(url.hostname) &&
        url.pathname === '/rete-meteo/roccadimezzo/foscam/FI9900P_00626E9317F5/snap/webcam.jpg'
    },
    {
      cam: 'scanno-paese',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/scanno/webcam.php'
    },
    {
      cam: 'lago-scanno',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/lago/webcam.php'
    },
    {
      cam: 'meteotorre',
      match: url =>
        /^(?:www\.)?meteotorre\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam3/webcam.jpg'
    },
    {
      cam: 'meteoplanet-2',
      match: url => {
        const diretta =
          /^(?:www\.)?streaming\.vistalive\.cloud$/i.test(url.hostname) &&
          url.pathname === '/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg';

        if (diretta) {
          return true;
        }

        if (
          /^(?:www\.)?meteoplanet\.it$/i.test(url.hostname) &&
          url.pathname === '/layout/webcam/view/'
        ) {
          const destinazione = (url.searchParams.get('url') || '');
          return destinazione.includes(
            'streaming.vistalive.cloud/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg'
          );
        }

        return false;
      }
    }
  ];

  private urlProxyWebcam(originale: string): string {
    try {
      const url = new URL(originale, this.mcIsBrowser ? document.baseURI : 'https://meteocampoli.altervista.org/');
      const regola = this.proxyWebcamMatchers.find(item => item.match(url));
      return regola ? 'https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=' + encodeURIComponent(regola.cam) : originale;
    } catch { return originale; }
  }

  // Ramsat: conserva l'indirizzo originale al primo caricamento.
  isRamsat(webcam: WebcamDashboardItem): boolean {
    try {
      const host = new URL(webcam.immagine || '').hostname.toLowerCase();
      return host === 'ramsatwebcams.it' || host.endsWith('.ramsatwebcams.it');
    } catch { return false; }
  }

  immagine(webcam: WebcamDashboardItem): string {
    const originale = webcam.immagine || (webcam.windyId && /^\d+$/.test(webcam.windyId)
      ? `https://images-webcams.windy.com/${webcam.windyId.slice(-2)}/${webcam.windyId}/current/full/${webcam.windyId}.jpg`
      : '');

    if (!originale || webcam.storica) return originale;
    const url = this.urlProxyWebcam(originale);

    try {
      const parsed = new URL(url);
      const tentativo = this.tentativi.get(webcam.id) || 0;
      if (this.isRamsat(webcam)) {
        // Non alterare URL e parametri originali nel primo tentativo.
        if (tentativo === 0) return url;
        parsed.searchParams.delete('_mc');
        if (tentativo === 1) {
          parsed.searchParams.delete('d');
          // Se non ci sono parametri da togliere, usa un URL distinto.
          if (parsed.href === url) parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        } else if (tentativo === 2) {
          parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        } else {
          parsed.searchParams.delete('d');
          parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
        }
        return parsed.href;
      }
      if (tentativo === 2) return url;
      parsed.searchParams.set('_mc', this.nonceRetry.get(webcam.id) || String(this.versione));
      return parsed.toString();
    } catch {
      return url;
    }
  }

  streamPlayer(webcam: WebcamDashboardItem): SafeResourceUrl | null {
    const url = webcam.streamUrl;
    if (!url || !/^https:\/\/camstreamer\.com\/embed\/[A-Za-z0-9/?=&_-]+$/.test(url)) return null;
    const key = 'stream:' + url;
    let safe = this.playerUrls.get(key);
    if (!safe) {
      safe = this.sanitizer.bypassSecurityTrustResourceUrl(url);
      this.playerUrls.set(key, safe);
    }
    return safe;
  }

  fonteUrl(webcam: WebcamDashboardItem): string {
    if (webcam.streamUrl) return webcam.streamUrl;
    return webcam.windyId
      ? 'https://www.windy.com/webcams/' + encodeURIComponent(webcam.windyId)
      : 'https://' + webcam.fonte;
  }

  aggiorna(): void {
    this.annullaRetry();
    this.versione = Date.now();
    this.errori = new Set<string>();
    this.mcZonelessCdr.markForCheck();
  }

  errore(webcam: WebcamDashboardItem): void {
    if (!this.mcIsBrowser) { return; }
    const id = webcam.id;
    if (this.destroyed || this.inAttesaRetry.has(id) || this.errori.has(id)) return;
    const tentativo = this.tentativi.get(id) || 0;
    if (tentativo >= this.ritardiRetry.length || webcam.storica) {
      this.errori.add(id);
      this.mcZonelessCdr.markForCheck();
      return;
    }
    this.inAttesaRetry.add(id);
    this.mcZonelessCdr.markForCheck();
    const timer = setTimeout(() => {
      this.timerRetry.delete(id);
      if (this.destroyed) return;
      this.inAttesaRetry.delete(id);
      this.tentativi.set(id, tentativo + 1);
      this.nonceRetry.set(id, `${this.versione}-${tentativo + 1}-${Date.now()}`);
      this.mcZonelessCdr.markForCheck();
    }, this.ritardiRetry[tentativo]);
    this.timerRetry.set(id, timer);
  }

  caricata(webcam: WebcamDashboardItem): void {
    const timer = this.timerRetry.get(webcam.id);
    if (timer !== undefined) clearTimeout(timer);
    this.timerRetry.delete(webcam.id);
    this.inAttesaRetry.delete(webcam.id);
    this.errori.delete(webcam.id);
    this.mcZonelessCdr.markForCheck();
    // Mantiene l'URL riuscito: azzerare il tentativo qui causerebbe un nuovo download.
  }

  togglePlayer(webcam: WebcamDashboardItem): void {
    this.playerAttivo = this.playerAttivo === webcam.id ? null : webcam.id;
    this.programmaTitoli();
  }

  track(_index: number, webcam: WebcamDashboardItem): string {
    return webcam.id;
  }

  getProvincia(luogo: string): string {
    const match = luogo.match(/\(([A-Z]{2})\)\s*$/i);
    return match ? match[1].toUpperCase() : '';
  }

  private senzaProvincia(luogo: string): string {
    return luogo.replace(/\s*\([A-Z]{2}\)\s*$/i, '').trim();
  }

  getNomePrincipale(luogo: string): string {
    return this.senzaProvincia(luogo).split(/\s+[-–—]\s+/)[0].trim();
  }

  getDettaglioLuogo(luogo: string): string {
    return this.senzaProvincia(luogo).split(/\s+[-–—]\s+/).slice(1).join(' – ').trim();
  }

  private storageKey(key: string): string {
    return `${this.storagePrefix}.${key}`;
  }
}
