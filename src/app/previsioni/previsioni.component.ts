import { scrollToSection } from '../service/navigation-scroll';
import { inject as mcPeriodicInject, NgZone as McPeriodicZone, ChangeDetectorRef } from '@angular/core';
import { mcPeriodicInterval } from '../service/meteo-periodic';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import {AfterViewInit, Component, ElementRef, OnDestroy, OnInit, Renderer2} from '@angular/core';
import {SEOService} from '../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../service/utiliy.service';
import {MeteoDeviceService} from '../service/meteo-device.service';

@Component({
    selector: 'previsioni',
    templateUrl: './previsioni.component.html',
    styleUrls: ['./previsioni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PrevisioniComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  date: string;
  linkGfs: string;
  linkGem: string;
  linkEcmwf: string;
  runGfs: string;
  runGem: string;
  runEcmwf: string;
  runEUkmo: string;

  // Le immagini vengono verificate prima di comparire nella pagina.
  statoAnimazioni: Record<string, 'caricamento' | 'pronta' | 'non-disponibile'> = {
    cape: 'caricamento',
    dust: 'caricamento',
    lammaWrfIfs: 'caricamento',
    lammaMolochGfs: 'caricamento',
    lammaMolochIfs: 'caricamento',
    lammaMolochIfs850: 'caricamento'
  };
  private componenteDistrutto = false;
  private readonly mcHostV42 = mcInject(ElementRef<HTMLElement>);
  private mcObserverV42?: IntersectionObserver;
  private readonly mcVisibleV42 = new Set<string>();
  private readonly mcJobsV42 = new Map<string, () => Promise<void>>();
  private readonly mcStartedV42 = new Set<string>();
  private mcActiveJobsV42 = 0;

  private mcPumpV42(): void {
    if (this.componenteDistrutto || document.hidden || this.mcActiveJobsV42 >= 1) return;
    for (const [name, job] of this.mcJobsV42) {
      if (!this.mcVisibleV42.has(name) || this.mcStartedV42.has(name)) continue;
      this.mcStartedV42.add(name);
      this.mcActiveJobsV42++;
      void job().finally(() => {
        this.mcActiveJobsV42--;
        this.mcPumpV42();
      });
      break;
    }
  }

  private readonly mcResumeV42 = () => this.mcPumpV42();

  ngAfterViewInit(): void {
    if (!this.mcIsBrowser) return;
    this.mcPeriodicZone.runOutsideAngular(() => {
      const nodes = (this.mcHostV42.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('[data-mc-animation-v42]');
      document.addEventListener('visibilitychange', this.mcResumeV42);
      if (typeof IntersectionObserver === 'undefined') {
        nodes.forEach(node => this.mcVisibleV42.add(node.dataset['mcAnimationV42']!));
        this.mcPumpV42();
        return;
      }
      this.mcObserverV42 = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const name = (entry.target as HTMLElement).dataset['mcAnimationV42']!;
          if (entry.isIntersecting) this.mcVisibleV42.add(name);
          else this.mcVisibleV42.delete(name);
        }
        this.mcPumpV42();
      }, {threshold: 0, rootMargin: '0px'});
      nodes.forEach(node => this.mcObserverV42!.observe(node));
    });
  }

  // Fix 25: the visible element is never assigned a new src while it is visible.
  readonly mcFrameBuffers: Record<string, {
    urls: [string | null, string | null]; active: number; pending: number;
    generation: number; timeout: ReturnType<typeof setTimeout> | null;
  }> = Object.fromEntries(Object.keys(this.statoAnimazioni).map(name => [name, {
    urls: [null, null] as [string | null, string | null], active: -1, pending: -1, generation: 0, timeout: null
  }]));

  private mcRequestFrame(name: string, url: string): void {
    const b = this.mcFrameBuffers[name];
    if (!this.mcIsBrowser || this.componenteDistrutto || !url || b.pending >= 0) { return; }
    if (b.active >= 0 && b.urls[b.active] === url) { return; }
    const slot = b.active === 0 ? 1 : 0;
    b.pending = slot;
    const generation = ++b.generation;
    b.urls[slot] = url;
    if (b.active < 0) { this.statoAnimazioni[name] = 'caricamento'; }
    this.mcPeriodicZone.runOutsideAngular(() => {
      b.timeout = setTimeout(() => this.mcFrameFailed(name, slot, generation), 10000);
    });
    this.mcCdr.markForCheck();
  }

  async mcFrameLoaded(name: string, slot: number, event: Event): Promise<void> {
    const b = this.mcFrameBuffers[name];
    const img = event.target as HTMLImageElement;
    if (this.componenteDistrutto || b.pending !== slot ||
        img.getAttribute('src') !== b.urls[slot] || !img.naturalWidth) { return; }
    const generation = b.generation;
    try { if (typeof img.decode === 'function') { await img.decode(); } }
    catch { this.mcFrameFailed(name, slot, generation); return; }
    if (this.componenteDistrutto || b.pending !== slot || b.generation !== generation ||
        img.getAttribute('src') !== b.urls[slot] || !img.complete || !img.naturalWidth) { return; }
    if (b.timeout !== null) { clearTimeout(b.timeout); b.timeout = null; }
    b.active = slot;
    b.urls[slot === 0 ? 1 : 0] = null;
    b.pending = -1;
    this.statoAnimazioni[name] = 'pronta';
    this.mcCdr.markForCheck();
  }

  mcFrameError(name: string, slot: number, event: Event): void {
    const b = this.mcFrameBuffers[name];
    const img = event.target as HTMLImageElement;
    if (b.pending === slot && img.getAttribute('src') === b.urls[slot]) {
      this.mcFrameFailed(name, slot, b.generation);
    }
  }

  private mcFrameFailed(name: string, slot: number, generation: number): void {
    const b = this.mcFrameBuffers[name];
    if (this.componenteDistrutto || b.pending !== slot || b.generation !== generation) { return; }
    if (b.timeout !== null) { clearTimeout(b.timeout); b.timeout = null; }
    b.pending = -1;
    b.generation++;
    b.urls[slot] = null;
    if (b.active < 0) { this.statoAnimazioni[name] = 'non-disponibile'; }
    this.mcCdr.markForCheck();
  }

  private mcCancelFrame(name: string): void {
    const b = this.mcFrameBuffers[name];
    // Let the first image finish on initial automatic start; cancel subsequent pending swaps on Stop.
    if (b.active < 0 && !this.componenteDistrutto) { return; }
    if (b.timeout !== null) { clearTimeout(b.timeout); b.timeout = null; }
    if (b.pending >= 0) { b.urls[b.pending] = null; }
    b.pending = -1;
    b.generation++;
    if (!this.componenteDistrutto) { this.mcCdr.markForCheck(); }
  }


  // animazione mappe
  capeImages: string[] = [];
  currentCapeImage = '';
  currentCapeIndex = 0;
  capeInterval: any = null;
  animationSpeed = 1500;

  dustImages: string[] = [];
  currentDustImage = '';
  currentDustIndex = 0;
  dustInterval: any = null;
  dustAnimationSpeed = 1500;

  lammaMolochGfsImages: string[] = [];
  currentLammaMolochGfsImage = '';
  currentLammaMolochGfsIndex = 0;
  lammaMolochGfsInterval: any = null;
  lammaMolochGfsAnimationSpeed = 1500;

  lammaMolochIfsImages: string[] = [];
  currentLammaMolochIfsImage = '';
  currentLammaMolochIfsIndex = 0;
  lammaMolochIfsInterval: any = null;
  lammaMolochIfsAnimationSpeed = 1200;

  lammaWrfIfsImages: string[] = [];
  currentLammaWrfIfsImage = '';
  currentLammaWrfIfsIndex = 0;
  lammaWrfIfsInterval: any = null;
  lammaWrfIfsAnimationSpeed = 1200;

  lammaMolochIfs850Images: string[] = [];
  currentLammaMolochIfs850Image = '';
  currentLammaMolochIfs850Index = 0;
  lammaMolochIfs850Interval: any = null;
  lammaMolochIfs850AnimationSpeed = 1200;


  constructor(private seo: SEOService, protected router: Router, public renderer: Renderer2, public utilityService: UtiliyService, public deviceService: MeteoDeviceService) {
    this.title = 'Previsioni Meteo - Meteogrammi';
    this.description = 'Previsioni meteo dettagliate locali e nazionali. Analisi radio sondaggi e meteogrammi con tendenza a lungo termine.';
    this.keywords = 'previsioni meteo campoli, previsioni italia, meteogrammi, meteogramma gfs, meteogramma ecmwf, previsiono campoli 3bmeteo, previsioni campoli appennino, Tendenza meteo, previsioni meteo campoli appennino';
    this.ogUrl = 'www.meteocampoli.altervista.org/previsioni';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    this.linkEcmwf = this.calculateDateEcmwf();
    this.linkGfs = this.calculateDateGfs();
  }

  vaiAllaSezione(id: string): void {
    if (!this.mcIsBrowser) { return; }
    if (typeof document === 'undefined') { return; }
    const sezione = document.getElementById('mc-fc-' + id);
    if (sezione) {
      scrollToSection(sezione);
    }
  }

  ngOnInit(): void {
    if (!this.mcIsBrowser) { return; }
    this.utilityService.scrollToSpecifyPosition();
    this.buildCapeImages();
    this.buildDustImages();
    this.buildLammaMolochGfsImages();
    this.buildLammaMolochIfsImages();
    this.buildLammaWrfIfsImages();
    this.buildLammaMolochIfs850Images();

    // Ogni animazione viene avviata solo dopo la verifica dei suoi fotogrammi.
    this.mcJobsV42.set('cape', () => this.preparaAnimazione('cape', this.capeImages, validi => {
      this.capeImages = validi;
      this.currentCapeIndex = 0;
      this.currentCapeImage = validi[0];
      this.mcRequestFrame('cape', this.currentCapeImage);
      this.startCapeAnimation();
    }));
    this.mcJobsV42.set('dust', () => this.preparaAnimazione('dust', this.dustImages, validi => {
      this.dustImages = validi;
      this.currentDustIndex = 0;
      this.currentDustImage = validi[0];
      this.mcRequestFrame('dust', this.currentDustImage);
      this.startDustAnimation();
    }));
    this.mcJobsV42.set('lammaWrfIfs', () => this.preparaAnimazione('lammaWrfIfs', this.lammaWrfIfsImages, validi => {
      this.lammaWrfIfsImages = validi;
      this.currentLammaWrfIfsIndex = 0;
      this.currentLammaWrfIfsImage = validi[0];
      this.mcRequestFrame('lammaWrfIfs', this.currentLammaWrfIfsImage);
      this.startLammaWrfIfsAnimation();
    }));
    this.mcJobsV42.set('lammaMolochGfs', () => this.preparaAnimazione('lammaMolochGfs', this.lammaMolochGfsImages, validi => {
      this.lammaMolochGfsImages = validi;
      this.currentLammaMolochGfsIndex = 0;
      this.currentLammaMolochGfsImage = validi[0];
      this.mcRequestFrame('lammaMolochGfs', this.currentLammaMolochGfsImage);
      this.startLammaMolochGfsAnimation();
    }));
    this.mcJobsV42.set('lammaMolochIfs', () => this.preparaAnimazione('lammaMolochIfs', this.lammaMolochIfsImages, validi => {
      this.lammaMolochIfsImages = validi;
      this.currentLammaMolochIfsIndex = 0;
      this.currentLammaMolochIfsImage = validi[0];
      this.mcRequestFrame('lammaMolochIfs', this.currentLammaMolochIfsImage);
      this.startLammaMolochIfsAnimation();
    }));
    this.mcJobsV42.set('lammaMolochIfs850', () => this.preparaAnimazione('lammaMolochIfs850', this.lammaMolochIfs850Images, validi => {
      this.lammaMolochIfs850Images = validi;
      this.currentLammaMolochIfs850Index = 0;
      this.currentLammaMolochIfs850Image = validi[0];
      this.mcRequestFrame('lammaMolochIfs850', this.currentLammaMolochIfs850Image);
      this.startLammaMolochIfs850Animation();
    }));
  }

  private async preparaAnimazione(
    nome: string,
    immagini: string[],
    onReady: (valide: string[]) => void
  ): Promise<void> {
    const valide = await this.verificaFotogrammi(immagini);
    if (this.componenteDistrutto) { return; }
    if (valide.length === 0) {
      this.statoAnimazioni[nome] = 'non-disponibile';
      this.mcCdr.markForCheck();
      return;
    }
    this.statoAnimazioni[nome] = 'pronta';
    onReady(valide);
  }

  // Controlla un massimo di 2 immagini in parallelo, un modello visibile alla volta,
  // senza caricare alla cieca tutti i file che potrebbero non esistere.
  private async verificaFotogrammi(immagini: string[]): Promise<string[]> {
    const disponibili: boolean[] = new Array(immagini.length).fill(false);
    let prossimo = 0;
    const lavoratore = async () => {
      while (prossimo < immagini.length && !this.componenteDistrutto) {
        const posizione = prossimo++;
        disponibili[posizione] = await this.verificaImmagine(immagini[posizione]);
      }
    };
    const quanti = Math.min(2, immagini.length);
    await Promise.all(Array.from({ length: quanti }, () => lavoratore()));
    return immagini.filter((_, i) => disponibili[i]);
  }

  private verificaImmagine(src: string): Promise<boolean> {
    if (!this.mcIsBrowser) { return Promise.resolve(false); }
    return new Promise(resolve => {
      const prova = new Image();
      let risolto = false;
      const chiudi = (valida: boolean) => {
        if (risolto) { return; }
        risolto = true;
        clearTimeout(timeout);
        prova.onload = null;
        prova.onerror = null;
        resolve(valida);
      };
      const timeout = setTimeout(() => { chiudi(false); prova.removeAttribute("src"); }, 8000);
      prova.onload = () => chiudi(prova.naturalWidth > 0);
      prova.onerror = () => chiudi(false);
      prova.src = src;
    });
  }

  ngOnDestroy(): void {
    this.componenteDistrutto = true;
    this.mcObserverV42?.disconnect();
    if (this.mcIsBrowser) document.removeEventListener('visibilitychange', this.mcResumeV42);
    this.mcJobsV42.clear();
    this.stopCapeAnimation();
    this.stopDustAnimation();
    this.stopLammaMolochGfsAnimation();
    this.stopLammaMolochIfsAnimation();
    this.stopLammaWrfIfsAnimation();
    this.stopLammaMolochIfs850Animation();
  }


  toggleClass(event: any, classe: string) {
    const hasClass = event.target.classList.contains(classe);
    if (hasClass) {
      this.renderer.removeClass(event.target, classe);
    } else {
      this.renderer.addClass(event.target, classe);
    }
  }

  calculateDateEcmwf(): string {
    const today = new Date();
    const year = today.getFullYear();
    let month = (today.getMonth() + 1).toString();
    const day = String(today.getDate());
    if (Number(month) > 0 && Number(month) < 10) {
      month = '0' + month;
    }
    const hours = today.getHours();
    this.runEcmwf = '00';
    if (hours >= 21) {
      this.runEcmwf = '12';
    }
    this.date = year + month + day + this.runEcmwf;
    //return this.linkEcmwf = 'https://charts.ecmwf.int/products/opencharts_meteogram?base_time=' + this.date-adapter.ts + '00&epsgram=classical_plume&lat=41.7357&lon=13.6837&station_name=Campoli%20Appennino';
    return this.linkEcmwf = 'https://www.wetterzentrale.de/de/ens_image.php?geoid=75620&var=201&run=' + this.runEcmwf + '&date-adapter.ts=' + year + '-' + month + '-' + day + '&model=ecm&member=ENS&bw=1';
  }

  calculateDateGfs(): string {
    const today = new Date();
    const hours = today.getHours();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    if (hours >= 1 && hours < 7) {
      this.runGfs = '18';
    }
    if (hours >= 7 && hours < 12) {
      this.runGfs = '00';
    }
    if (hours >= 12 && hours < 18) {
      this.runGfs = '06';
    }
    if (hours >= 18 || (hours >= 0 && hours < 1)) {
      this.runGfs = '12';
    }
    if ((hours >= 0 && hours < 7) || hours >= 19) {
      this.runGem = '12';
    }
    if (hours >= 7 && hours < 19) {
      this.runGem = '00';
    }
    this.linkGem = 'https://www.wetterzentrale.de/de/ens_image.php?geoid=75620&var=201&run=' + this.runGem + '&date-adapter.ts=' + year + '-' + month + '-' + day + '&model=gem&member=ENS&bw=1';
    return this.linkGfs = 'https://www.wetterzentrale.de/de/ens_image.php?geoid=75620&var=201&run=' + this.runGfs + '&date-adapter.ts=' + year + '-' + month + '-' + day + '&model=gfs&member=ENS&bw=1';
  }

  buildCapeImages(): void {
    this.capeImages = [
      'https://www.wetterzentrale.de/maps/GFSOPIT00_0_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_3_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_6_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_9_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_12_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_15_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_18_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_21_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_24_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_27_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_30_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_33_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_36_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_39_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_42_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_45_11.png',
      'https://www.wetterzentrale.de/maps/GFSOPIT00_48_11.png'
    ];
    this.currentCapeImage = '';
    this.currentCapeIndex = 0;
  }

  buildDustImages(): void {
    this.dustImages = [
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/006.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/012.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/018.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/024.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/030.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/036.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/042.zoomdepos_d.png',
      'https://forecast.uoa.gr/maps/0day/DUST/GRID1/zoomdepos_d/048.zoomdepos_d.png'
    ];
    this.currentDustImage = '';
    this.currentDustIndex = 0;
  }

  buildLammaMolochGfsImages(): void {
    this.lammaMolochGfsImages = [];

    for (let i = 1; i <= 25; i++) {
      this.lammaMolochGfsImages.push(
        `https://www.lamma.toscana.it/models/mol01gfs/last/pcp3h.z2.${i}.png`
      );
    }
    this.currentLammaMolochGfsImage = '';
    this.currentLammaMolochGfsIndex = 0;
  }

  buildLammaMolochIfsImages(): void {
    this.lammaMolochIfsImages = [];

    for (let i = 1; i <= 25; i++) {
      this.lammaMolochIfsImages.push(
        `https://www.lamma.toscana.it/models/mol01ecm/last/pcp3h.z2.${i}.png`
      );
    }
    this.currentLammaMolochIfsImage = '';
    this.currentLammaMolochIfsIndex = 0;
  }

  buildLammaWrfIfsImages(): void {
    this.lammaWrfIfsImages = [];

    for (let i = 1; i <= 25; i++) {
      this.lammaWrfIfsImages.push(
        `https://www.lamma.toscana.it/models/wrf03ecm/last/pcp3h.z2.${i}.png`
      );
    }
    this.currentLammaWrfIfsImage = '';
    this.currentLammaWrfIfsIndex = 0;
  }

  buildLammaMolochIfs850Images(): void {
    this.lammaMolochIfs850Images = [];

    for (let i = 1; i <= 25; i++) {
      this.lammaMolochIfs850Images.push(
        `https://www.lamma.toscana.it/models/mol01ecm/last/zt850.z2.${i}.png`
      );
    }
    this.currentLammaMolochIfs850Image = '';
    this.currentLammaMolochIfs850Index = 0;
  }

  startCapeAnimation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.capeImages.length) {
      return;
    }

    this.stopCapeAnimation();

    this.capeInterval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('cape') || document.hidden || this.mcFrameBuffers['cape'].pending >= 0) { return; }
      this.currentCapeIndex = (this.currentCapeIndex + 1) % this.capeImages.length;
      this.currentCapeImage = this.capeImages[this.currentCapeIndex];
      this.mcRequestFrame('cape', this.currentCapeImage);
      this.mcCdr.markForCheck();
    }, this.animationSpeed);
  }

  startDustAnimation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.dustImages.length) {
      return;
    }

    this.stopDustAnimation();

    this.dustInterval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('dust') || document.hidden || this.mcFrameBuffers['dust'].pending >= 0) { return; }
      this.currentDustIndex =
        (this.currentDustIndex + 1) % this.dustImages.length;

      this.currentDustImage =
        this.dustImages[this.currentDustIndex];
      this.mcRequestFrame('dust', this.currentDustImage);
      this.mcCdr.markForCheck();
    }, this.dustAnimationSpeed);
  }

  startLammaMolochGfsAnimation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.lammaMolochGfsImages.length) {
      return;
    }

    this.stopLammaMolochGfsAnimation();

    this.lammaMolochGfsInterval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('lammaMolochGfs') || document.hidden || this.mcFrameBuffers['lammaMolochGfs'].pending >= 0) { return; }
      this.currentLammaMolochGfsIndex =
        (this.currentLammaMolochGfsIndex + 1) % this.lammaMolochGfsImages.length;

      this.currentLammaMolochGfsImage =
        this.lammaMolochGfsImages[this.currentLammaMolochGfsIndex];
      this.mcRequestFrame('lammaMolochGfs', this.currentLammaMolochGfsImage);
      this.mcCdr.markForCheck();
    }, this.lammaMolochGfsAnimationSpeed);
  }

  startLammaMolochIfsAnimation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.lammaMolochIfsImages.length) {
      return;
    }

    this.stopLammaMolochIfsAnimation();

    this.lammaMolochIfsInterval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('lammaMolochIfs') || document.hidden || this.mcFrameBuffers['lammaMolochIfs'].pending >= 0) { return; }
      this.currentLammaMolochIfsIndex =
        (this.currentLammaMolochIfsIndex + 1) % this.lammaMolochIfsImages.length;

      this.currentLammaMolochIfsImage =
        this.lammaMolochIfsImages[this.currentLammaMolochIfsIndex];
      this.mcRequestFrame('lammaMolochIfs', this.currentLammaMolochIfsImage);
      this.mcCdr.markForCheck();
    }, this.lammaMolochIfsAnimationSpeed);
  }

  startLammaWrfIfsAnimation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.lammaWrfIfsImages.length) {
      return;
    }

    this.stopLammaWrfIfsAnimation();

    this.lammaWrfIfsInterval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('lammaWrfIfs') || document.hidden || this.mcFrameBuffers['lammaWrfIfs'].pending >= 0) { return; }
      this.currentLammaWrfIfsIndex =
        (this.currentLammaWrfIfsIndex + 1) % this.lammaWrfIfsImages.length;

      this.currentLammaWrfIfsImage =
        this.lammaWrfIfsImages[this.currentLammaWrfIfsIndex];
      this.mcRequestFrame('lammaWrfIfs', this.currentLammaWrfIfsImage);
      this.mcCdr.markForCheck();
    }, this.lammaWrfIfsAnimationSpeed);
  }

  startLammaMolochIfs850Animation(): void {
    if (!this.mcIsBrowser) { return; }
    if (!this.lammaMolochIfs850Images.length) {
      return;
    }

    this.stopLammaMolochIfs850Animation();

    this.lammaMolochIfs850Interval = mcPeriodicInterval(this.mcPeriodicZone, () => {
      if (!this.mcVisibleV42.has('lammaMolochIfs850') || document.hidden || this.mcFrameBuffers['lammaMolochIfs850'].pending >= 0) { return; }
      this.currentLammaMolochIfs850Index =
        (this.currentLammaMolochIfs850Index + 1) % this.lammaMolochIfs850Images.length;

      this.currentLammaMolochIfs850Image =
        this.lammaMolochIfs850Images[this.currentLammaMolochIfs850Index];
      this.mcRequestFrame('lammaMolochIfs850', this.currentLammaMolochIfs850Image);
      this.mcCdr.markForCheck();
    }, this.lammaMolochIfs850AnimationSpeed);
  }

  stopCapeAnimation(): void {
    this.mcCancelFrame('cape');
    if (this.capeInterval) {
      clearInterval(this.capeInterval);
      this.capeInterval = null;
    }
  }

  stopLammaMolochIfsAnimation(): void {
    this.mcCancelFrame('lammaMolochIfs');
    if (this.lammaMolochIfsInterval) {
      clearInterval(this.lammaMolochIfsInterval);
      this.lammaMolochIfsInterval = null;
    }
  }

  stopLammaMolochGfsAnimation(): void {
    this.mcCancelFrame('lammaMolochGfs');
    if (this.lammaMolochGfsInterval) {
      clearInterval(this.lammaMolochGfsInterval);
      this.lammaMolochGfsInterval = null;
    }
  }

  stopDustAnimation(): void {
    this.mcCancelFrame('dust');
    if (this.dustInterval) {
      clearInterval(this.dustInterval);
      this.dustInterval = null;
    }
  }

  stopLammaWrfIfsAnimation(): void {
    this.mcCancelFrame('lammaWrfIfs');
    if (this.lammaWrfIfsInterval) {
      clearInterval(this.lammaWrfIfsInterval);
      this.lammaWrfIfsInterval = null;
    }
  }

  stopLammaMolochIfs850Animation(): void {
    this.mcCancelFrame('lammaMolochIfs850');
    if (this.lammaMolochIfs850Interval) {
      clearInterval(this.lammaMolochIfs850Interval);
      this.lammaMolochIfs850Interval = null;
    }
  }

  nextCapeImage(): void {
    if (this.mcFrameBuffers['cape'].pending >= 0) { return; }
    if (!this.capeImages.length) {
      return;
    }

    this.currentCapeIndex = (this.currentCapeIndex + 1) % this.capeImages.length;
    this.currentCapeImage = this.capeImages[this.currentCapeIndex];
      this.mcRequestFrame('cape', this.currentCapeImage);
  }

  nextDustImage(): void {
    if (this.mcFrameBuffers['dust'].pending >= 0) { return; }
    if (!this.dustImages.length) {
      return;
    }

    this.currentDustIndex =
      (this.currentDustIndex + 1) % this.dustImages.length;

    this.currentDustImage =
      this.dustImages[this.currentDustIndex];
      this.mcRequestFrame('dust', this.currentDustImage);
  }

  nextLammaMolochGfsImage(): void {
    if (this.mcFrameBuffers['lammaMolochGfs'].pending >= 0) { return; }
    if (!this.lammaMolochGfsImages.length) {
      return;
    }

    this.currentLammaMolochGfsIndex =
      (this.currentLammaMolochGfsIndex + 1) % this.lammaMolochGfsImages.length;

    this.currentLammaMolochGfsImage =
      this.lammaMolochGfsImages[this.currentLammaMolochGfsIndex];
      this.mcRequestFrame('lammaMolochGfs', this.currentLammaMolochGfsImage);
  }

  nextLammaMolochIfsImage(): void {
    if (this.mcFrameBuffers['lammaMolochIfs'].pending >= 0) { return; }
    if (!this.lammaMolochIfsImages.length) {
      return;
    }

    this.currentLammaMolochIfsIndex =
      (this.currentLammaMolochIfsIndex + 1) % this.lammaMolochIfsImages.length;

    this.currentLammaMolochIfsImage =
      this.lammaMolochIfsImages[this.currentLammaMolochIfsIndex];
      this.mcRequestFrame('lammaMolochIfs', this.currentLammaMolochIfsImage);
  }

  nextLammaWrfIfsImage(): void {
    if (this.mcFrameBuffers['lammaWrfIfs'].pending >= 0) { return; }
    if (!this.lammaWrfIfsImages.length) {
      return;
    }

    this.currentLammaWrfIfsIndex =
      (this.currentLammaWrfIfsIndex + 1) % this.lammaWrfIfsImages.length;

    this.currentLammaWrfIfsImage =
      this.lammaWrfIfsImages[this.currentLammaWrfIfsIndex];
      this.mcRequestFrame('lammaWrfIfs', this.currentLammaWrfIfsImage);
  }

  nextLammaMolochIfs850Image(): void {
    if (this.mcFrameBuffers['lammaMolochIfs850'].pending >= 0) { return; }
    if (!this.lammaMolochIfs850Images.length) {
      return;
    }

    this.currentLammaMolochIfs850Index =
      (this.currentLammaMolochIfs850Index + 1) % this.lammaMolochIfs850Images.length;

    this.currentLammaMolochIfs850Image =
      this.lammaMolochIfs850Images[this.currentLammaMolochIfs850Index];
      this.mcRequestFrame('lammaMolochIfs850', this.currentLammaMolochIfs850Image);
  }

  prevCapeImage(): void {
    if (this.mcFrameBuffers['cape'].pending >= 0) { return; }
    if (!this.capeImages.length) {
      return;
    }

    this.currentCapeIndex = (this.currentCapeIndex - 1 + this.capeImages.length) % this.capeImages.length;
    this.currentCapeImage = this.capeImages[this.currentCapeIndex];
      this.mcRequestFrame('cape', this.currentCapeImage);
  }

  prevDustImage(): void {
    if (this.mcFrameBuffers['dust'].pending >= 0) { return; }
    if (!this.dustImages.length) {
      return;
    }

    this.currentDustIndex =
      (this.currentDustIndex - 1 + this.dustImages.length) % this.dustImages.length;

    this.currentDustImage =
      this.dustImages[this.currentDustIndex];
      this.mcRequestFrame('dust', this.currentDustImage);
  }

  prevLammaMolochGfsImage(): void {
    if (this.mcFrameBuffers['lammaMolochGfs'].pending >= 0) { return; }
    if (!this.lammaMolochGfsImages.length) {
      return;
    }

    this.currentLammaMolochGfsIndex =
      (this.currentLammaMolochGfsIndex - 1 + this.lammaMolochGfsImages.length) % this.lammaMolochGfsImages.length;

    this.currentLammaMolochGfsImage =
      this.lammaMolochGfsImages[this.currentLammaMolochGfsIndex];
      this.mcRequestFrame('lammaMolochGfs', this.currentLammaMolochGfsImage);
  }

  prevLammaMolochIfsImage(): void {
    if (this.mcFrameBuffers['lammaMolochIfs'].pending >= 0) { return; }
    if (!this.lammaMolochIfsImages.length) {
      return;
    }

    this.currentLammaMolochIfsIndex =
      (this.currentLammaMolochIfsIndex - 1 + this.lammaMolochIfsImages.length) % this.lammaMolochIfsImages.length;

    this.currentLammaMolochIfsImage =
      this.lammaMolochIfsImages[this.currentLammaMolochIfsIndex];
      this.mcRequestFrame('lammaMolochIfs', this.currentLammaMolochIfsImage);
  }

  prevLammaWrfIfsImage(): void {
    if (this.mcFrameBuffers['lammaWrfIfs'].pending >= 0) { return; }
    if (!this.lammaWrfIfsImages.length) {
      return;
    }

    this.currentLammaWrfIfsIndex =
      (this.currentLammaWrfIfsIndex - 1 + this.lammaWrfIfsImages.length) % this.lammaWrfIfsImages.length;

    this.currentLammaWrfIfsImage =
      this.lammaWrfIfsImages[this.currentLammaWrfIfsIndex];
      this.mcRequestFrame('lammaWrfIfs', this.currentLammaWrfIfsImage);
  }

  prevLammaMolochIfs850Image(): void {
    if (this.mcFrameBuffers['lammaMolochIfs850'].pending >= 0) { return; }
    if (!this.lammaMolochIfs850Images.length) {
      return;
    }

    this.currentLammaMolochIfs850Index =
      (this.currentLammaMolochIfs850Index - 1 + this.lammaMolochIfs850Images.length) % this.lammaMolochIfs850Images.length;

    this.currentLammaMolochIfs850Image =
      this.lammaMolochIfs850Images[this.currentLammaMolochIfs850Index];
      this.mcRequestFrame('lammaMolochIfs850', this.currentLammaMolochIfs850Image);
  }


  onImageCapeError(): void {
    this.stopCapeAnimation();
    this.currentCapeImage = '';
    this.statoAnimazioni['cape'] = 'non-disponibile';
  }

  onImageDustError(): void {
    this.stopDustAnimation();
    this.currentDustImage = '';
    this.statoAnimazioni['dust'] = 'non-disponibile';
  }

  onImageLammaMolochGfsError(): void {
    this.stopLammaMolochGfsAnimation();
    this.currentLammaMolochGfsImage = '';
    this.statoAnimazioni['lammaMolochGfs'] = 'non-disponibile';
  }

  onImageLammaMolochIfsError(): void {
    this.stopLammaMolochIfsAnimation();
    this.currentLammaMolochIfsImage = '';
    this.statoAnimazioni['lammaMolochIfs'] = 'non-disponibile';
  }

  onImageLammaWrfIfsError(): void {
    this.stopLammaWrfIfsAnimation();
    this.currentLammaWrfIfsImage = '';
    this.statoAnimazioni['lammaWrfIfs'] = 'non-disponibile';
  }

  onImageLammaMolochIfs850Error(): void {
    this.stopLammaMolochIfs850Animation();
    this.currentLammaMolochIfs850Image = '';
    this.statoAnimazioni['lammaMolochIfs850'] = 'non-disponibile';
  }


}
