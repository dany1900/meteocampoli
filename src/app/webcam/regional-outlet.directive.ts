import { Directive, Input, OnInit, OnDestroy, ViewContainerRef, Type, ChangeDetectorRef, EnvironmentInjector, Inject, PLATFORM_ID, NgZone, ComponentRef, PendingTasks, inject } from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {RegionalLoadingComponent} from '../shared/meteo-ui/regional-loading.component';

const loaders: Record<string, () => Promise<Type<unknown>>> = {
  'webcam-lazio': () => import('./webcam-centro-italia/webcam-lazio/webcam-lazio.component').then(m => m.WebcamLazioComponent),
  'webcam-abruzzo': () => import('./webcam-centro-italia/webcam-abruzzo/webcam-abruzzo.component').then(m => m.WebcamAbruzzoComponent),
  'webcam-molise': () => import('./webcam-centro-italia/webcam-molise/webcam-molise.component').then(m => m.WebcamMoliseComponent),
  'webcam-umbria': () => import('./webcam-centro-italia/webcam-umbria/webcam-umbria.component').then(m => m.WebcamUmbriaComponent),
  'webcam-marche': () => import('./webcam-centro-italia/webcam-marche/webcam-marche.component').then(m => m.WebcamMarcheComponent),
  'webcam-toscana': () => import('./webcam-centro-italia/webcam-toscana/webcam-toscana.component').then(m => m.WebcamToscanaComponent),
  'webcam-nord-est': () => import('./webcam-nord-italia/webcam-nord-est/webcam-nord-est.component').then(m => m.WebcamNordEstComponent),
  'webcam-nord-ovest': () => import('./webcam-nord-italia/webcam-nord-ovest/webcam-nord-ovest.component').then(m => m.WebcamNordOvestComponent),
  'webcam-emilia-romagna': () => import('./webcam-nord-italia/webcam-emilia-romagna/webcam-emilia-romagna.component').then(m => m.WebcamEmiliaRomagnaComponent),
  'webcam-campania': () => import('./webcam-sud-italia/webcam-campania/webcam-campania.component').then(m => m.WebcamCampaniaComponent),
  'webcam-calabria': () => import('./webcam-sud-italia/webcam-calabria/webcam-calabria.component').then(m => m.WebcamCalabriaComponent),
  'webcam-puglia': () => import('./webcam-sud-italia/webcam-puglia/webcam-puglia.component').then(m => m.WebcamPugliaComponent),
  'webcam-basilicata': () => import('./webcam-sud-italia/webcam-basilicata/webcam-basilicata.component').then(m => m.WebcamBasilicataComponent),
  'webcam-sardegna': () => import('./webcam-isole/webcam-sardegna/webcam-sardegna.component').then(m => m.WebcamSardegnaComponent),
  'webcam-sicilia': () => import('./webcam-isole/webcam-sicilia/webcam-sicilia.component').then(m => m.WebcamSiciliaComponent),
  'webcam-limitrofe': () => import('./webcam-centro-italia/webcam-limitrofe/webcamLimitrofe.component').then(m => m.WebCamLimitrofeComponent),
};

@Directive({
    selector: '[mcWebcamRegional]',
    standalone: false
})
export class WebcamRegionalOutletDirective implements OnInit, OnDestroy {
  @Input('mcWebcamRegional') region = '';
  private readonly pendingTasks = inject(PendingTasks);
  private destroyed = false;
  private loading = false;
  private timer = 0;
  private placeholder?: ComponentRef<RegionalLoadingComponent>;
  private readonly browser: boolean;
  constructor(private view: ViewContainerRef, private cdr: ChangeDetectorRef,
              private environmentInjector: EnvironmentInjector, private zone: NgZone,
              @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
  }
  ngOnInit(): void { this.loadRegion(); }

  private clearTimer(): void {
    if (this.browser && this.timer) { window.clearTimeout(this.timer); this.timer = 0; }
  }

  private showPlaceholder(failed: boolean): void {
    if (!this.browser || this.destroyed) { return; }
    if (!this.placeholder) {
      this.placeholder = this.view.createComponent(RegionalLoadingComponent, {environmentInjector: this.environmentInjector});
      this.placeholder.instance.retry.subscribe(() => this.loadRegion());
    }
    this.placeholder.instance.failed = failed;
    this.placeholder.changeDetectorRef.detectChanges();
    this.cdr.markForCheck();
  }

  private loadRegion(): void {
    if (this.destroyed || this.loading) { return; }
    const load = loaders[this.region];
    if (!load) { throw new Error('Regione non configurata: ' + this.region); }
    this.loading = true;
    if (this.placeholder) { this.placeholder.instance.failed = false; this.placeholder.changeDetectorRef.detectChanges(); }
    if (this.browser && !this.placeholder) {
      this.zone.runOutsideAngular(() => {
        this.timer = window.setTimeout(() => {
          this.timer = 0;
          if (this.loading && !this.destroyed) { this.zone.run(() => this.showPlaceholder(false)); }
        }, 150);
      });
    }
    const start = this.browser ? performance.now() : 0;
    const done = this.pendingTasks.add();
    load().then(component => {
      if (this.destroyed) { return; }
      this.clearTimer();
      this.loading = false;
      if (this.placeholder) { this.view.clear(); this.placeholder = undefined; }
      const ref = this.view.createComponent(component, { environmentInjector: this.environmentInjector });
      ref.changeDetectorRef.detectChanges();
      this.cdr.markForCheck();
      if (this.browser) {
        try {
          if (sessionStorage.getItem('mc-nav-debug') === '1') {
            console.debug('[Meteo Campoli regione]', this.region, Math.round(performance.now() - start) + ' ms');
          }
        } catch { /* optional diagnostics */ }
      }
    }).catch(error => {
      if (this.destroyed) { return; }
      this.clearTimer();
      this.loading = false;
      console.error('Caricamento regione fallito', this.region, error);
      if (!this.browser) { throw error; }
      this.view.clear();
      this.placeholder = undefined;
      this.showPlaceholder(true);
    }).finally(done);
  }
  ngOnDestroy(): void { this.destroyed = true; this.clearTimer(); }
}
