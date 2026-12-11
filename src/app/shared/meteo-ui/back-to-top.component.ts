
import {
  Component,
  HostListener,
  OnInit,
  Inject,
  PLATFORM_ID,
  DOCUMENT,
  ChangeDetectionStrategy
} from '@angular/core';

import {
  isPlatformBrowser
} from '@angular/common';

@Component({
    selector: 'mc-back-to-top',
    templateUrl: './back-to-top.component.html',
    styleUrls: ['./back-to-top.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BackToTopComponent implements OnInit {

  visibile = false;

  private readonly isBrowser: boolean;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

  }

  /* =====================================================
     INIZIALIZZAZIONE
     ===================================================== */

  ngOnInit(): void {

    if (!this.isBrowser) {
      return;
    }

    this.controllaScroll();

  }

  /* =====================================================
     CONTROLLO POSIZIONE SCROLL
     ===================================================== */

  @HostListener('window:scroll')
  controllaScroll(): void {

    if (!this.isBrowser) {
      return;
    }

    const browserWindow = this.document.defaultView;

    if (!browserWindow) {
      return;
    }

    this.visibile = browserWindow.scrollY > 350;

  }

  /* =====================================================
     TORNA ALL'INIZIO DELLA PAGINA
     ===================================================== */

  tornaSu(): void {

    if (!this.isBrowser) {
      return;
    }

    const browserWindow = this.document.defaultView;

    if (!browserWindow) {
      return;
    }

    const movimentoRidotto =
      typeof browserWindow.matchMedia === 'function' &&
      browserWindow.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;

    browserWindow.scrollTo({

      top: 0,

      behavior: movimentoRidotto
        ? 'auto'
        : 'smooth'

    });

  }

}
