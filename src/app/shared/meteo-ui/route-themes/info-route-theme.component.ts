import {Component, ViewEncapsulation} from '@angular/core';

// Stili specifici della rotta, presenti anche nel prerender SSR.
@Component({
  selector: 'mc-info-route-theme',
  standalone: true,
  template: '',
  styleUrls: ['./info-route-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class InfoRouteThemeComponent {}
