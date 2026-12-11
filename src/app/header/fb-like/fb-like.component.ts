import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import {
  AfterViewInit,
  Component,
  Input,
  OnInit,
  OnDestroy,
  Inject,
  PLATFORM_ID,
  DOCUMENT,
  ChangeDetectionStrategy
} from '@angular/core';

import {
  isPlatformBrowser
} from '@angular/common';

import {
  NavigationEnd,
  Router
} from '@angular/router';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
    selector: 'fb-like-custom',
    template: `
    <div [attr.data-href]="url"
         class="fb-share-button"
         data-type="button">
    </div>
  `,
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class FbLikeComponent
  implements OnInit, AfterViewInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  @Input() url: string;

  private readonly isBrowser: boolean;

  private readonly destroy$ = new Subject<void>();

  private readonly sdkUrl =
    'https://connect.facebook.net/en_US/sdk.js';

  constructor(
    private router: Router,
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document
  ) {

    this.isBrowser = isPlatformBrowser(this.platformId);

  }

  /* =====================================================
     INIZIALIZZAZIONE
     ===================================================== */

  ngOnInit(): void {

    // Facebook deve essere inizializzato
    // esclusivamente nel browser.

    if (!this.isBrowser) {
      return;
    }

    const browserWindow = this.document.defaultView;

    if (!browserWindow) {
      return;
    }

    if (!this.url) {

      this.url = browserWindow.location.href;

    }

    this.inizializzaFacebook();

    this.router.events
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        this.mcZonelessCdr.markForCheck();

        if (event instanceof NavigationEnd) {

          this.url = browserWindow.location.href;

          this.caricaSdk();

        }

      });

  }

  /* =====================================================
     INIZIALIZZAZIONE FACEBOOK SDK
     ===================================================== */

  private inizializzaFacebook(): void {

    if (!this.isBrowser) {
      return;
    }

    const browserWindow = this.document.defaultView as any;

    if (!browserWindow) {
      return;
    }

    if (!browserWindow.fbAsyncInit) {

      browserWindow.fbAsyncInit = () => {

        if (!browserWindow.FB) {
          return;
        }

        browserWindow.FB.init({
          appId: 'your-app-id',
          autoLogAppEvents: true,
          xfbml: true,
          version: 'v3.0'
        });

      };

    }

    this.caricaSdk();

  }

  /* =====================================================
     CARICAMENTO SDK
     ===================================================== */

  private caricaSdk(): void {

    if (!this.isBrowser || !this.document.body) {
      return;
    }

    const scriptEsistente = this.document.querySelector(
      `script[src="${this.sdkUrl}"]`
    );

    if (scriptEsistente) {
      return;
    }

    const script = this.document.createElement('script');

    script.src = this.sdkUrl;

    script.async = true;

    script.defer = true;

    this.document.body.appendChild(script);

  }

  /* =====================================================
     RENDERING PULSANTE FACEBOOK
     ===================================================== */

  ngAfterViewInit(): void {

    if (!this.isBrowser) {
      return;
    }

    const browserWindow = this.document.defaultView as any;

    if (
      browserWindow &&
      browserWindow.FB &&
      browserWindow.FB.XFBML
    ) {

      browserWindow.FB.XFBML.parse();

    }

  }

  /* =====================================================
     DISTRUZIONE COMPONENTE
     ===================================================== */

  ngOnDestroy(): void {

    this.destroy$.next();

    this.destroy$.complete();

  }

}
