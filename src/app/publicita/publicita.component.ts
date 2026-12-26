
import {
  Component,
  OnInit,
  Input,
  OnChanges,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  NgZone,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { MeteoDeviceService } from '../service/meteo-device.service';

@Component({
    selector: 'publicita',
    templateUrl: './publicita.component.html',
    styleUrls: ['./publicita.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class PublicitaComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {

  private readonly mcCdr = inject(ChangeDetectorRef);
  @Input() enabled = false;
  @Input() placement: 'mobile' | 'desktop' | null = null;
  private viewReady = false;
  private observing = false;
  isMobile = false;
  adReady = false;
  private observer?: IntersectionObserver;
  private destroyed = false;
  private mc847AdRequested = false;
  private mc847AdFrame?: number;

  @ViewChild('mc847MobileAd')
  set mc847MobileAd(ref: ElementRef<HTMLElement> | undefined) {
    if (!ref || this.mc847AdRequested || !isPlatformBrowser(this.platformId)) { return; }
    this.zone.runOutsideAngular(() => {
      this.mc847AdFrame = window.requestAnimationFrame(() => {
        if (this.destroyed || this.mc847AdRequested || !this.enabled ||
            !ref.nativeElement.isConnected || ref.nativeElement.getBoundingClientRect().width <= 0) { return; }
        this.mc847AdRequested = true;
        try {
          const adWindow = window as Window & { adsbygoogle?: Array<Record<string, unknown>> };
          (adWindow.adsbygoogle ??= []).push({});
        } catch (error) {
          console.warn('AdSense mobile: annuncio non disponibile', error);
        }
      });
    });
  }

  constructor(
    private deviceService: MeteoDeviceService,
    private host: ElementRef<HTMLElement>,
    private zone: NgZone,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isMobile = this.placement === null ? this.deviceService.isMobile() : this.placement === 'mobile';

  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.startObservation();
  }

  ngOnChanges(): void {
    if (!this.enabled && !this.adReady) {
      this.observer?.disconnect();
      this.observer = undefined;
      this.observing = false;
    }
    this.startObservation();
  }

  private startObservation(): void {
    if (!isPlatformBrowser(this.platformId) || !this.enabled ||
        !this.viewReady || this.observing || this.destroyed) {
      return;
    }
    this.observing = true;

    this.zone.runOutsideAngular(() => {
      const activate = () => {
        if (this.adReady || this.destroyed || !this.enabled) { return; }
        this.observer?.disconnect();
        this.observing = false;
        this.zone.run(() => {
          this.adReady = true;
          this.mcCdr.markForCheck();
        });
      };

      if (typeof IntersectionObserver === 'undefined') {
        Promise.resolve().then(activate);
        return;
      }

      this.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting && entry.boundingClientRect.width > 0)) {
          activate();
        }
      }, { rootMargin: '200px 0px', threshold: 0 });
      this.observer.observe(this.host.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    if (this.mc847AdFrame !== undefined && isPlatformBrowser(this.platformId)) {
      window.cancelAnimationFrame(this.mc847AdFrame);
    }
    this.observer?.disconnect();
  }

}
