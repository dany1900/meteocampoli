
import {
  Component,
  OnInit,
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
export class PublicitaComponent implements OnInit {

  isMobile = false;

  constructor(
    private deviceService: DeviceDetectorService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isMobile = this.deviceService.isMobile();

  }

}
