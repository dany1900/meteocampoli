
import {
  Inject,
  Injectable,
  PLATFORM_ID,
  DOCUMENT
} from '@angular/core';

import {
  isPlatformBrowser,
  ViewportScroller
} from '@angular/common';

import { HttpClient } from '@angular/common/http';
import {Router} from '@angular/router';
import {BehaviorSubject} from 'rxjs';
import {MESSAGE} from '../utils/message';

@Injectable({
  providedIn: 'root'
})
export class UtiliyService {

  preventCache: number;

  messageStazioni: string;

  private readonly isBrowser: boolean;

  private titoloMatTab = '';

  // Retain an explicit navigation intent until a lazily created station
  // subscribes. It is reset when leaving the route or going back/forward.
  private readonly ecowittNavigationSubject = new BehaviorSubject<string>('');
  readonly ecowittNavigation$ = this.ecowittNavigationSubject.asObservable();

  setEcowittNavigationPath(path: string): void {
    if (this.isBrowser && this.ecowittNavigationSubject.value !== path) {
      this.ecowittNavigationSubject.next(path);
    }
  }


  // URL being activated, including initial SSR navigation and lazy tabs.
  currentTabPath(router: Router): string {
    const url = router.getCurrentNavigation()?.finalUrl?.toString() || router.url;
    return url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  }

  navigateTab(router: Router, path: string): void {
    if (!path || this.currentTabPath(router) === path) { return; }
    void router.navigateByUrl(path).catch(error => console.error('Navigazione tab fallita', path, error));
  }

  /* =====================================================
     TITOLO TAB CENTRALIZZATO

     Normalizza i titoli per evitare differenze dovute
     a spazi iniziali, finali o multipli.
     ===================================================== */

  get titleMatTab(): string {

    return this.titoloMatTab;

  }

  set titleMatTab(valore: string) {

    const titoloNormalizzato = (valore || '')
      .replace(/\s+/g, ' ')
      .trim();

    if (this.titoloMatTab !== titoloNormalizzato) {

      this.titoloMatTab = titoloNormalizzato;

    }

  }

  constructor(
    private scroll: ViewportScroller,
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

    this.preventCache = Math.random();

    this.messageStazioni = MESSAGE.DISP_STAZIONI;

  }

  /* =====================================================
     SCROLL ELEMENTO - COMPATIBILE SSR
     ===================================================== */

  scrollIntoView(
    elemento: Element | null | undefined,
    opzioni?: ScrollIntoViewOptions,
    soloSeNecessario = false
  ): void {

    if (!this.isBrowser || !elemento) {
      return;
    }

    // Legacy tab ngOnInit calls scrollIntoView(el) with no options.
    // Ignore only these known navigation containers. Explicit section jumps,
    // scroll-to-top, and scrollIntoViewIfNeeded retain their original behavior.
    if (opzioni === undefined && !soloSeNecessario &&
        elemento.matches('mat-tab-group, .header-macro-section, .mc-navigation-panel')) {
      return;
    }

    const target = elemento as Element & {
      scrollIntoViewIfNeeded?: () => void;
    };

    if (
      soloSeNecessario &&
      typeof target.scrollIntoViewIfNeeded === 'function'
    ) {

      target.scrollIntoViewIfNeeded();

      return;

    }

    if (typeof target.scrollIntoView === 'function') {

      if (opzioni === undefined) {

        target.scrollIntoView();

      } else {

        target.scrollIntoView(opzioni);

      }

    }

  }

  /* =====================================================
     SCROLL INIZIO PAGINA
     ===================================================== */

  scrollToTop(): void {

    if (!this.isBrowser) {
      return;
    }

    this.scroll.scrollToPosition([0, 0]);

  }

  /* =====================================================
     SCROLL FINE PAGINA
     ===================================================== */

  scrollToDown(): void {

    if (!this.isBrowser || !this.document.body) {
      return;
    }

    const scrollHeight = this.document.body.scrollHeight;

    this.scroll.scrollToPosition([0, scrollHeight]);

  }

  /* =====================================================
     SCROLL POSIZIONE PREDEFINITA
     ===================================================== */

  scrollToSpecifyPosition(isDati?: boolean): void {

    // Lo scroll di navigazione e gestito centralmente da AppComponent.
    // Evita spostamenti automatici durante l\'inizializzazione.

  }

  /* =====================================================
     RILEVAMENTO DISPOSITIVO MOBILE
     ===================================================== */

  isMobile(): boolean {

    if (!this.isBrowser) {
      return false;
    }

    const browserWindow = this.document.defaultView;

    if (!browserWindow || !browserWindow.navigator) {
      return false;
    }

    return /iPhone|iPad|iPod|Android/i.test(
      browserWindow.navigator.userAgent
    );

  }

  /* =====================================================
     RILEVAMENTO PROTOCOLLO HTTPS
     ===================================================== */

  isHttps(): boolean {

    if (!this.isBrowser) {

      // Il sito di produzione utilizza HTTPS.
      return true;

    }

    const browserWindow = this.document.defaultView;

    return !!browserWindow &&
      browserWindow.location.protocol === 'https:';

  }

}
