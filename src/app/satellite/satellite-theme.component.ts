import {Component, ViewEncapsulation} from '@angular/core';

@Component({
  selector: 'mc-satellite-theme',
  template: '',
  styleUrls: ['./satellite-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class SatelliteThemeComponent {}
