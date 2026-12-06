
import {
  Component,
  OnInit,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'slider',
  templateUrl: './slider.component.html',
  styleUrls: ['./slider.component.css']
})
export class SliderComponent implements OnInit {

  readonly isBrowser: boolean;

  readonly carouselInterval = 5000;

  constructor(
    @Inject(PLATFORM_ID) private platformId: object
  ) {

    // MDB Carousel viene inizializzato soltanto
    // nel browser, evitando timer durante SSR.

    this.isBrowser = isPlatformBrowser(this.platformId);

  }

  ngOnInit(): void {

  }

}
