import {AfterViewInit, Component, ElementRef, Inject, NgZone, OnDestroy, OnInit, PLATFORM_ID, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {Subscription} from 'rxjs';
import {SEOService} from '../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../service/utiliy.service';


@Component({
    selector: 'dati-attuali',
    templateUrl: './dati-attuali.component.html',
    styles: [`
    /* V27.2: reserve the same responsive height before and after iframe creation. */
    :host .mc-station-frame { --mc-frame-height: 3500px; min-height: calc(var(--mc-frame-height) + 8px); }
    :host .mc-station-frame iframe { height: var(--mc-frame-height); }
    @media (max-width: 1024px) {
      :host .mc-station-frame { --mc-frame-height: 2400px; }
    }
    .mc-ecowitt-wait {
      min-height: 240px; padding: 28px 20px; box-sizing: border-box;
      display: flex; flex-direction: column; align-items: center;
      justify-content: center; gap: 12px; text-align: center;
      background: linear-gradient(145deg, #102d42, #163d55);
      color: #e8f7ff;
    }
    .mc-ecowitt-wait--loading {
      position: absolute; z-index: 1; inset: 0 0 auto;
      min-height: 240px; pointer-events: none;
    }
    .mc-ecowitt-wait strong { font-size: 24px; font-weight: 700; }
    .mc-ecowitt-wait p { font-size: 18px; margin: 0; line-height: 1.4; }
    .mc-ecowitt-open {
      font: inherit; font-size: 20px; font-weight: 700;
      border: 1px solid #78d7ee; border-radius: 10px;
      color: #effbff; background: #205775;
      padding: 12px 24px; cursor: pointer;
    }
    .mc-ecowitt-open:hover, .mc-ecowitt-open:focus-visible { background: #286d8b; }
    .mc-ecowitt-spinner {
      width: 36px; height: 36px; border: 4px solid rgba(173,226,246,.3);
      border-top-color: #9cecff; border-radius: 50%;
      animation: mc-ecowitt-spin .9s linear infinite;
    }
    @keyframes mc-ecowitt-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { .mc-ecowitt-spinner { animation: none; } }
    @media (max-width: 1025px) and (orientation: portrait) {
      .mc-ecowitt-wait { padding: 24px 12px; }
      .mc-ecowitt-wait strong { font-size: 22px; }
      .mc-ecowitt-wait p { font-size: 18px; }
    }
  `],
    styleUrls: ['./dati-attuali.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class DatiAttualiComponent implements OnInit, AfterViewInit, OnDestroy {

  path: string;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  height: string;
  ecowittVisible = false;
  ecowittLoaded = false;
  private ecowittNavigationSub?: Subscription;
  @ViewChild('ecowittFrame', {static: true}) private ecowittFrame: ElementRef<HTMLElement>;
  private ecowittObserver: IntersectionObserver | null = null;
  private ecowittInView = false;
  private ecowittIntent = false;
  private ecowittDestroyed = false;
  private readonly ecowittUserIntent = (event: Event): void => {
    if (!event.isTrusted || this.ecowittDestroyed) {
      return;
    }
    if (event.type === 'keydown') {
      const keyEvent = event as KeyboardEvent;
      const target = keyEvent.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName))) {
        return;
      }
      if (!['ArrowDown', 'PageDown', 'End', ' '].includes(keyEvent.key) || keyEvent.ctrlKey || keyEvent.altKey || keyEvent.metaKey) {
        return;
      }
    }
    this.ecowittIntent = true;
    this.removeEcowittIntentListeners();
    if (this.ecowittInView) {
      this.caricaEcowitt();
    }
  };


  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService, @Inject(PLATFORM_ID) private platformId: Object, private ngZone: NgZone) {
    this.path = 'https://www.meteocampoliappennino.altervista.org/grafico.png?v=' + Math.random();
    this.title = 'Meteo Campoli - Monitoraggio Meteo';
    this.description = 'Tutte le stazioni locali e del centro italia visualizzabili con comodi script.Completo di Mappe, Radar, WebCam e Previsioni. Il miglior sito meteo di monitoraggio.';
    this.keywords = 'Previsioni meteo campoli, stazione meteo campoli, Dati attuali campoli, temperature stazioni meteo, stazioni meteo centro italia, Stazione campoli appennino';
    this.ogUrl = 'www.meteocampoli.altervista.org/dati-attuali';
    this.ogImage = 'http://meteocampoli.altervista.org/images/meteocampoli.jpg';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition(true);
    if (this.utilityService.isMobile()) {
      this.height = '2400';
    } else {
      this.height = '3500';
    }
    /*if (environment.production) {
      let headers = new HttpHeaders().set('header-name', 'header-value');
      headers = headers.set('header-name-2', 'header-value-2');
      this.http
        .get(this.router.url, {headers: headers})
        .subscribe();
    } */
  }

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) { return; }
    this.ecowittNavigationSub = this.utilityService.ecowittNavigation$.subscribe(path => {
      if (path !== '/dati-attuali') { return; }
      // A lazy Material tab may subscribe after NavigationEnd. The replayed
      // intent starts only the matching station, never the hidden sibling.
      Promise.resolve().then(() => {
        if (!this.ecowittDestroyed && this.router.url.split(/[?#]/)[0].replace(/\/$/, '') === path) {
          this.caricaEcowitt();
        }
      });
    });
    if (typeof IntersectionObserver === 'undefined') { return; }
    // On touch devices too, visibility alone is not a request for the full dashboard.
    this.ecowittIntent = false;
    this.ngZone.runOutsideAngular(() => {
      if (!this.ecowittIntent) {
        window.addEventListener('wheel', this.ecowittUserIntent, {passive: true});
        window.addEventListener('touchmove', this.ecowittUserIntent, {passive: true});
        window.addEventListener('keydown', this.ecowittUserIntent);
      }
      this.ecowittObserver = new IntersectionObserver(entries => {
        if (this.ecowittDestroyed) {
          return;
        }
        this.ecowittInView = entries.some(entry => entry.isIntersecting && entry.intersectionRect.height > 0);
        if (this.ecowittInView && this.ecowittIntent) {
          this.caricaEcowitt();
        }
      }, {rootMargin: '0px', threshold: 0});
      this.ecowittObserver.observe(this.ecowittFrame.nativeElement);
    });
  }

  caricaEcowitt(): void {
    if (this.ecowittVisible || this.ecowittDestroyed || !isPlatformBrowser(this.platformId)) {
      return;
    }
    this.stopEcowittObserver();
    this.ngZone.run(() => { this.ecowittVisible = true; });
  }

  private removeEcowittIntentListeners(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    window.removeEventListener('wheel', this.ecowittUserIntent);
    window.removeEventListener('touchmove', this.ecowittUserIntent);
    window.removeEventListener('keydown', this.ecowittUserIntent);
  }

  private stopEcowittObserver(): void {
    if (this.ecowittObserver) {
      this.ecowittObserver.disconnect();
      this.ecowittObserver = null;
    }
    this.removeEcowittIntentListeners();
  }

  ngOnDestroy(): void {
    this.ecowittDestroyed = true;
    this.ecowittNavigationSub?.unsubscribe();
    this.stopEcowittObserver();
  }

  indietro(): void {
    this.router.navigate([this.router.url.slice(0, this.router.url.lastIndexOf('/'))]);
  }

}
