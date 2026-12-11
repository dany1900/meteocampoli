import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

// Stili specifici della rotta, presenti anche nel prerender SSR.
@Component({
  selector: 'mc-snow-route-theme',
  standalone: true,
  template: '',
  styleUrls: ['./snow-route-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class SnowRouteThemeComponent {}
