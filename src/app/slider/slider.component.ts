import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Inject, NgZone, OnDestroy, PLATFORM_ID, DOCUMENT, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

interface Slide {
  src: string;
  srcset?: string;
  alt: string;
  kicker: string;
  title: string;
  width: number;
  height: number;
  lacerno?: boolean;
}

@Component({
    selector: 'slider',
    templateUrl: './slider.component.html',
    styleUrls: ['./slider.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class SliderComponent implements AfterViewInit, OnDestroy {
  readonly carouselInterval = 5000;
  // V747: native viewport on mobile; desktop retains the .7 CSS zoom.
  readonly imageSizes = '(max-width: 1000px) 100vw, (max-width: 1025px) and (orientation: portrait) 100vw, (min-width: 1001px) and (max-width: 4999px) and (orientation: landscape) 760px, 1100px';
  readonly slides: Slide[] = [
    {src: '/assets/img/campoli-verde-min-slider-v95-v937-950.webp', srcset: '/assets/img/campoli-verde-min-slider-v95-v936-760.webp 760w, /assets/img/campoli-verde-min-slider-v95-v937-950.webp 950w', alt: 'Panorama verde di Campoli Appennino', kicker: 'PAESAGGI · CAMPOLI APPENNINO', title: 'La natura di Campoli', width: 950, height: 330},
    {src: '/assets/img/campoli-neve-min-slider-v95.webp', srcset: '/assets/img/campoli-neve-min-slider-v95-v936-760.webp 760w, /assets/img/campoli-neve-min-slider-v95.webp 1108w', alt: 'Campoli Appennino con la neve', kicker: 'INVERNO · CAMPOLI APPENNINO', title: 'Campoli sotto la neve', width: 1108, height: 330},
    {src: '/assets/img/rifugio-neve-vicino-slider-v93.webp', srcset: '/assets/img/rifugio-neve-vicino-slider-v93-v936-760.webp 760w, /assets/img/rifugio-neve-vicino-slider-v93.webp 1080w', alt: 'Rifugio tra gli alberi innevati e le montagne', kicker: 'INVERNO · PAESAGGI INNEVATI', title: 'Il rifugio sotto la neve', width: 1080, height: 608},
    {src: '/assets/img/dolina-alto-min-slider-v93.webp', srcset: '/assets/img/dolina-alto-min-slider-v93-v936-760.webp 760w, /assets/img/dolina-alto-min-slider-v93-v936-1080.webp 1080w, /assets/img/dolina-alto-min-slider-v93.webp 1108w', alt: 'Panorama della dolina dall’alto', kicker: 'TERRITORIO · PANORAMI', title: 'La dolina dall’alto', width: 1108, height: 330},
    {src: '/assets/img/tartufi-min-slider-v93.webp', srcset: '/assets/img/tartufi-min-slider-v93-v936-760.webp 760w, /assets/img/tartufi-min-slider-v93-v936-1080.webp 1080w, /assets/img/tartufi-min-slider-v93.webp 1108w', alt: 'Tartufi del territorio di Campoli Appennino', kicker: 'TERRITORIO · TRADIZIONI', title: 'I tesori del territorio', width: 1108, height: 330},
    {src: '/assets/img/campoli-notturna-2-slider-v93.webp', srcset: '/assets/img/campoli-notturna-2-slider-v93-v936-760.webp 760w, /assets/img/campoli-notturna-2-slider-v93.webp 950w', alt: 'Panorama notturno di Campoli Appennino con il borgo illuminato', kicker: 'NOTTE · CAMPOLI APPENNINO', title: 'Il borgo illuminato sotto la luna', width: 950, height: 430},
    {src: '/assets/img/big-bench-panoramica-slider-v93.webp', srcset: '/assets/img/big-bench-panoramica-slider-v93-v936-1080.webp 1080w, /assets/img/big-bench-panoramica-slider-v93.webp 2048w', alt: 'Big Bench verde affacciata sul panorama della valle e delle montagne', kicker: 'TERRITORIO · PANORAMI', title: 'La Big Bench panoramica', width: 2048, height: 682},
    {src: '/assets/img/lacerno-cascata-reale-slider-v93.webp', srcset: '/assets/img/lacerno-cascata-reale-slider-v93-v936-760.webp 760w, /assets/img/lacerno-cascata-reale-slider-v93.webp 950w', alt: 'Cascata del Cuccetto dell’Inferno tra le pareti rocciose delle Gole del Lacerno', kicker: 'NATURA · GOLE DEL LACERNO', title: 'La cascata del Cuccetto dell’Inferno', width: 950, height: 330, lacerno: true}
  ];
  activeIndex = 0;
  previousIndex = -1;
  visible = false;
  paused = false;
  private hovered = false;
  private focused = false;
  private destroyed = false;
  private timer: number | undefined;
  private fadeTimer: number | undefined;
  private progress: Animation | undefined;
  private observer: IntersectionObserver | undefined;
  private motion: MediaQueryList | undefined;
  private pending: HTMLImageElement | undefined;
  private mcAutomaticPendingV58 = false;
  private request = 0;
  private win: Window | null = null;

  constructor(@Inject(PLATFORM_ID) private platformId: object,
              @Inject(DOCUMENT) private doc: Document,
              private host: ElementRef<HTMLElement>,
              private zone: NgZone,
              private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) { return; }
    this.win = this.doc.defaultView;
    if (!this.win) { return; }
    this.zone.runOutsideAngular(() => {
      this.motion = this.win!.matchMedia('(prefers-reduced-motion: reduce)');
      this.motion.addEventListener('change', this.onVisibility);
      this.doc.addEventListener('visibilitychange', this.onVisibility);
      this.win!.addEventListener('load', this.onVisibility, {once: true});
      if (typeof IntersectionObserver !== 'undefined') {
        this.observer = new IntersectionObserver(entries => {
          this.visible = entries.some(entry => entry.isIntersecting);
          this.onVisibility();
        }, { threshold: 0 });
        this.observer.observe(this.host.nativeElement);
      } else {
        this.visible = true;
        this.schedule();
      }
    });
  }

  private onVisibility = (): void => {
    if ((!this.visible || this.doc.hidden || this.motion?.matches) && this.mcAutomaticPendingV58) {
      this.cancelPendingV58();
    }
    this.schedule();
  };

  private cancelPendingV58(): void {
    if (!this.pending) return;
    ++this.request;
    this.pending.onload = null;
    this.pending.onerror = null;
    this.pending.removeAttribute('srcset');
    this.pending.removeAttribute('src');
    this.pending = undefined;
    this.mcAutomaticPendingV58 = false;
  }

  private clearTimer(): void {
    if (this.timer !== undefined && this.win) { this.win.clearTimeout(this.timer); }
    this.timer = undefined;
    this.progress?.cancel();
    this.progress = undefined;
  }

  private schedule(): void {
    this.clearTimer();
    if (!this.win || this.destroyed || !this.visible || this.doc.hidden || this.paused || this.hovered || this.focused || this.motion?.matches || this.pending) { return; }
    // Give mobile readers more time to read the caption and avoid competing
    // image downloads during initial rendering. Desktop cadence is unchanged.
    if (this.doc.readyState !== 'complete') { return; }
    const mobile = this.win.matchMedia('(max-width: 1000px), (max-width: 1025px) and (orientation: portrait)').matches;
    const connection = (this.win.navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const constrained = connection?.saveData || /^(slow-)?2g$|^3g$/.test(connection?.effectiveType || '');
    // Do not race initial page assets on a slow connection.
    const interval = constrained ? 40000 : mobile ? 20000 : this.carouselInterval;
    this.zone.runOutsideAngular(() => {
      const fill = this.host.nativeElement.querySelector<HTMLElement>('.mc-slider-progress-fill');
      if (fill && !mobile && !constrained && typeof fill.animate === 'function') {
        this.progress = fill.animate([
          { transform: 'scaleX(0)' },
          { transform: 'scaleX(1)' }
        ], { duration: interval, easing: 'linear', fill: 'forwards' });
      }
      this.timer = this.win!.setTimeout(() => {
        this.timer = undefined;
        this.select(this.activeIndex + 1, true);
      }, interval);
    });
  }

  select(index: number, automaticV57 = false): void {
    if (!this.win || this.destroyed) { return; }
    const next = (index + this.slides.length) % this.slides.length;
    this.clearTimer();
    this.cancelPendingV58();
    const token = ++this.request;
    if (next === this.activeIndex) { this.schedule(); return; }
    this.zone.runOutsideAngular(() => {
      const image = this.doc.createElement('img');
      this.pending = image;
      this.mcAutomaticPendingV58 = automaticV57;
      image.onload = () => {
        if (this.destroyed || token !== this.request) { return; }
        this.pending = undefined;
        this.mcAutomaticPendingV58 = false;
        this.previousIndex = this.activeIndex;
        this.activeIndex = next;
        if (this.fadeTimer !== undefined) this.win!.clearTimeout(this.fadeTimer);
        if (this.motion?.matches) this.previousIndex = -1;
        else this.fadeTimer = this.win!.setTimeout(() => {
          this.fadeTimer = undefined;
          if (!this.destroyed) {
            this.previousIndex = -1;
            this.cdr.markForCheck();
          }
        }, 700);
        this.cdr.detectChanges();
        this.schedule();
      };
      image.onerror = () => {
        if (this.destroyed || token !== this.request) { return; }
        this.pending = undefined;
        this.mcAutomaticPendingV58 = false;
        this.schedule();
      };
      image.decoding = 'async';
      image.fetchPriority = automaticV57 ? 'low' : 'auto';
      image.sizes = this.imageSizes;
      if (this.slides[next].srcset) { image.srcset = this.slides[next].srcset!; }
      image.src = this.slides[next].src;
    });
  }

  setHover(value: boolean): void { this.hovered = value; this.schedule(); }
  setFocus(value: boolean): void {
    this.focused = value && !!this.host.nativeElement.querySelector(':focus-visible');
    this.schedule();
  }
  togglePause(): void { this.paused = !this.paused; this.schedule(); }
  trackSlide(index: number): number { return index; }

  ngOnDestroy(): void {
    this.destroyed = true;
    ++this.request;
    this.clearTimer();
    this.observer?.disconnect();
    this.motion?.removeEventListener('change', this.onVisibility);
    if (this.win) {
      this.doc.removeEventListener('visibilitychange', this.onVisibility);
      this.win.removeEventListener('load', this.onVisibility);
      if (this.fadeTimer !== undefined) this.win.clearTimeout(this.fadeTimer);
    }
    this.cancelPendingV58();
  }
}
