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
  @Input() fallbackSourcesV669: readonly string[] = [];
  @Input() class = 'radar-test';
  @Input() zoom: string | number;
  imageLoader = true;
  immagineCorrente = '';
  private candidatesV669: string[] = [];
  private candidateIndexV669 = 0;
  imageUnavailableV669 = false;
  framesV20 = [{url:'',token:0}, {url:'',token:1}];
  activeV20 = -1;
  pendingV20 = -1;
  loadingV20 = false;
  private seqV20 = 1;
  private timerV20?: ReturnType<typeof setTimeout>;
  private clearTimerV20(): void {
    if (this.timerV20 !== undefined) clearTimeout(this.timerV20);
    this.timerV20 = undefined;
  }
  private startFrameV20(): void {
    this.clearTimerV20();
    const url = this.candidatesV669[this.candidateIndexV669] || '';
    if (!url) {
      this.loadingV20 = false;
      this.pendingV20 = -1;
      this.imageUnavailableV669 = true;
      this.mcCdr.markForCheck();
      return;
    }
    const slot = this.activeV20 === 0 ? 1 : 0;
    this.pendingV20 = slot;
    this.loadingV20 = true;
    const token = ++this.seqV20;
    this.framesV20 = this.framesV20.map((frame,i) => i === slot ? {url,token} : frame);
    this.timerV20 = setTimeout(() => this.frameErrorV20(slot,token), 35000);
    this.mcCdr.markForCheck();
  }
  frameLoadedV20(slot:number,token:number,event:Event): void {
    if (this.mcDestroyedV57 || this.pendingV20 !== slot || this.framesV20[slot].token !== token ||
        !(event.target as HTMLImageElement).naturalWidth) return;
    this.clearTimerV20();
    this.activeV20 = slot;
    this.pendingV20 = -1;
    this.immagineCorrente = this.framesV20[slot].url;
    this.loadingV20 = false;
    this.imageUnavailableV669 = false;
    this.mcCdr.markForCheck();
  }
  frameErrorV20(slot:number,token:number): void {
    if (this.mcDestroyedV57 || this.pendingV20 !== slot || this.framesV20[slot].token !== token) return;
    this.clearTimerV20();
    this.candidateIndexV669++;
    this.startFrameV20();
  }

  private loadImageV669(forceV746 = false): void {
    const primary = this.srcImage || '';
    const clean = primary.replace(/([?&])(?:v|cache)=\d+$/, '');
    const candidates = Array.from(new Set([primary, clean, ...this.fallbackSourcesV669].filter(Boolean)));
    if (!forceV746 && (this.immagineCorrente || this.loadingV20) && !this.imageUnavailableV669 &&
        candidates.length === this.candidatesV669.length &&
        candidates.every((value, index) => value === this.candidatesV669[index])) return;
    this.candidatesV669 = candidates;
    this.candidateIndexV669 = 0;
    this.imageUnavailableV669 = this.candidatesV669.length === 0;
    this.startFrameV20();
  }

  retryImageV669(): void {
    this.loadImageV669(true);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes.srcImage || changes.fallbackSourcesV669) && this.mcVisible) { this.loadImageV669(); }
  }

  ngAfterViewInit(): void {
    if (!this.mcBrowser) return;
    const update = (visible: boolean): void => {
      if (this.mcDestroyedV57 || this.mcVisible === visible) return;
      this.mcVisible = visible;
      if (visible) {
        this.loadImageV669();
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
        }, {rootMargin: '250px 0px'});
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
    this.clearTimerV20();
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

}
