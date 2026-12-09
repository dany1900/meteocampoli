import {Component, ViewEncapsulation} from '@angular/core';

@Component({
  selector: 'mc-info-theme',
  template: '',
  styleUrls: ['./info-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class InfoThemeComponent {}
