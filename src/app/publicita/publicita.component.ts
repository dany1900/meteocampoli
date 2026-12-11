
import {
  Component,
  OnInit,
  Input,
  OnChanges,
  AfterViewInit,
  OnDestroy,
  ElementRef,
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
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class PublicitaComponent implements OnInit, OnChanges, AfterViewInit, OnDestroy {

  private readonly mcCdr = inject(ChangeDetectorRef);
  @Input() enabled = false;
  private viewReady = false;
  private observing = false;
  isMobile = false;
  adReady = false;
  private observer?: IntersectionObserver;
  private destroyed = false;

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

    this.isMobile = this.deviceService.isMobile();

  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.startObservation();
  }

  ngOnChanges(): void {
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
    this.observer?.disconnect();
  }

}
