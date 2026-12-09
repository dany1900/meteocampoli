
import {
  Component,
  OnInit,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  NgZone,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import { DeviceDetectorService } from 'ngx-device-detector';

@Component({
  selector: 'publicita',
  templateUrl: './publicita.component.html',
  styleUrls: ['./publicita.component.css']
})
export class PublicitaComponent implements OnInit, AfterViewInit, OnDestroy {

  isMobile = false;
  adReady = false;
  private observer?: IntersectionObserver;
  private destroyed = false;

  constructor(
    private deviceService: DeviceDetectorService,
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
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      const activate = () => {
        if (this.adReady || this.destroyed) { return; }
        this.observer?.disconnect();
        this.zone.run(() => { this.adReady = true; });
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
