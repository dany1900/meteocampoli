import { Directive, Input, OnInit, OnDestroy, ViewContainerRef, Type, ChangeDetectorRef, EnvironmentInjector, Inject, PLATFORM_ID, NgZone, ComponentRef, PendingTasks, inject } from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {RegionalLoadingComponent} from '../shared/meteo-ui/regional-loading.component';

const loaders: Record<string, () => Promise<Type<unknown>>> = {
  'stazioni-lazio': () => import('./centro-italia/stazioni-lazio/stazioni-lazio.component').then(m => m.StazioniLazioComponent),
  'stazioni-abruzzo': () => import('./centro-italia/stazioni-abruzzo/stazioni-abruzzo.component').then(m => m.StazioniAbruzzoComponent),
  'stazioni-molise': () => import('./centro-italia/stazioni-molise/stazioni-molise.component').then(m => m.StazioniMoliseComponent),
  'stazioni-umbria': () => import('./centro-italia/stazioni-umbria/stazioni-umbria.component').then(m => m.StazioniUmbriaComponent),
  'stazioni-marche': () => import('./centro-italia/stazioni-marche/stazioni-marche.component').then(m => m.StazioniMarcheComponent),
  'stazioni-toscana': () => import('./centro-italia/stazioni-toscana/stazioni-toscana.component').then(m => m.StazioniToscanaComponent),
  'stazioni-nord-est': () => import('./nord-italia/stazioni-nord-est/stazioni-nord-est.component').then(m => m.StazioniNordEstComponent),
  'stazioni-nord-ovest': () => import('./nord-italia/stazioni-nord-ovest/stazioni-nord-ovest.component').then(m => m.StazioniNordOvestComponent),
  'stazioni-emilia-romagna': () => import('./nord-italia/stazioni-emilia-romagna/stazioni-emilia-romagna.component').then(m => m.StazioniEmiliaRomagnaComponent),
  'stazioni-campania': () => import('./sud-italia/stazioni-campania/stazioni-campania.component').then(m => m.StazioniCampaniaComponent),
  'stazioni-calabria': () => import('./sud-italia/stazioni-calabria/stazioni-calabria.component').then(m => m.StazioniCalabriaComponent),
  'stazioni-puglia': () => import('./sud-italia/stazioni-puglia/stazioni-puglia.component').then(m => m.StazioniPugliaComponent),
  'stazioni-basilicata': () => import('./sud-italia/stazioni-basilicata/stazioni-basilicata.component').then(m => m.StazioniBasilicataComponent),
  'stazioni-sardegna': () => import('./isole/stazioni-sardegna/stazioni-sardegna.component').then(m => m.StazioniSardegnaComponent),
  'stazioni-sicilia': () => import('./isole/stazioni-sicilia/stazioni-sicilia.component').then(m => m.StazioniSiciliaComponent),
  'stazioni-generali': () => import('./stazioni-generali/stazioni-generali.component').then(m => m.StazioniGeneraliComponent),
};

@Directive({
    selector: '[mcStazioniRegional]',
    standalone: false
})
export class StazioniRegionalOutletDirective implements OnInit, OnDestroy {
  @Input('mcStazioniRegional') region = '';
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
