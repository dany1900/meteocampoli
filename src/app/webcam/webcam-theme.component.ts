import {Component, ViewEncapsulation} from '@angular/core';

@Component({
  selector: 'mc-webcam-theme',
  template: '',
  styleUrls: ['./webcam-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class WebcamThemeComponent {}
