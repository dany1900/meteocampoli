
import {
  Component,
  Inject,
  OnInit,
  PLATFORM_ID
} from '@angular/core';

import {
  isPlatformBrowser,
  ViewportScroller
} from '@angular/common';

import {SEOService} from './service/seoservice.service';
import {UtiliyService} from './service/utiliy.service';
import {DeviceDetectorService} from 'ngx-device-detector';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {

  data: any;

  isMobile = false;

  constructor(
    private seo: SEOService,
    private scroll: ViewportScroller,
    public utilityService: UtiliyService,
    private deviceService: DeviceDetectorService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
  }

  ngOnInit(): void {

    // Inizializzazione centralizzata SEO.
    // Aggiornamento automatico ad ogni navigazione.

    this.seo.initialize();

    // Operazioni disponibili soltanto nel browser.

    if (isPlatformBrowser(this.platformId)) {

      this.scroll.scrollToPosition([0, 570]);

      this.isMobile = this.deviceService.isMobile();

    }

  }

}
