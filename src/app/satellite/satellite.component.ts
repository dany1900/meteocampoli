import { isPlatformBrowser } from '@angular/common';
import { Component, Input, OnChanges, SimpleChanges, ChangeDetectionStrategy, AfterViewInit, OnDestroy, ElementRef, ChangeDetectorRef, NgZone, inject, PLATFORM_ID } from '@angular/core';

@Component({
    selector: 'satellite',
    templateUrl: './satellite.component.html',
    styleUrls: ['./satellite.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class SatelliteComponent implements OnChanges, AfterViewInit, OnDestroy {
  private readonly mcHost = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly mcCdr = inject(ChangeDetectorRef);
  private readonly mcZone = inject(NgZone);
  private readonly mcBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private mcVisible = false;
  private mcDestroyedV57 = false;
  private static mcPoolV58?: {
    observer: IntersectionObserver;
    callbacks: Map<Element, (visible: boolean) => void>;
  };
  private mcObservedV58?: Element;
  @Input() titleImgRadar: string;
  @Input() srcImage: string;
  @Input() infoAlt: string;
  @Input() class = 'radar-test';
  @Input() zoom: string | number;
  imageLoader = true;
  immagineCorrente = '';
  private readonly fallback = './assets/img/immagine-indisponibile.png';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes.srcImage && this.mcVisible) { this.immagineCorrente = this.srcImage || this.fallback; }
  }

  ngAfterViewInit(): void {
    if (!this.mcBrowser) return;
    const update = (visible: boolean): void => {
      if (this.mcDestroyedV57 || this.mcVisible === visible) return;
      this.mcVisible = visible;
      if (visible) {
        this.immagineCorrente = this.srcImage || this.fallback;
        this.mcCdr.markForCheck();
      }
    };
    if (typeof IntersectionObserver === 'undefined') {
      // Avoid changing bindings synchronously during AfterViewInit.
      Promise.resolve().then(() => update(true));
      return;
    }
    this.mcZone.runOutsideAngular(() => {
      let pool = SatelliteComponent.mcPoolV58;
      if (!pool) {
        const callbacks = new Map<Element, (visible: boolean) => void>();
        const observer = new IntersectionObserver(entries => {
          for (const entry of entries) callbacks.get(entry.target)?.(entry.isIntersecting);
        }, {rootMargin: '100px 0px'});
        pool = {observer, callbacks};
        SatelliteComponent.mcPoolV58 = pool;
      }
      const target = this.mcHost.nativeElement;
      this.mcObservedV58 = target;
      pool.callbacks.set(target, update);
      pool.observer.observe(target);
    });
  }

  ngOnDestroy(): void {
    this.mcDestroyedV57 = true;
    const pool = SatelliteComponent.mcPoolV58;
    const target = this.mcObservedV58;
    this.mcObservedV58 = undefined;
    if (!pool || !target) return;
    pool.observer.unobserve(target);
    pool.callbacks.delete(target);
    if (!pool.callbacks.size) {
      pool.observer.disconnect();
      SatelliteComponent.mcPoolV58 = undefined;
    }
  }

  errorHandler(): void {
    if (this.immagineCorrente !== this.fallback) { this.immagineCorrente = this.fallback; }
  }
}
