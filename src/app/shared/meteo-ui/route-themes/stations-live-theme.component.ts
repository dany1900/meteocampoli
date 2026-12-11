import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

// CSS condiviso tra le rotte stazioni e neve, incluso anche durante il prerender.
@Component({
  selector: 'mc-stations-live-theme',
  standalone: true,
  template: '',
  styleUrls: ['../../../../assets/css/stazioni-meteo-live.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.Eager,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class StationsLiveThemeComponent {}
