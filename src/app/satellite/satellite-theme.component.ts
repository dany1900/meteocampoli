import { useRouteStyleV710 } from '../service/route-style-v710';
import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'mc-satellite-theme',
    template: '',
    encapsulation: ViewEncapsulation.None,
    host: { 'style': 'display:none', 'aria-hidden': 'true' },
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SatelliteThemeComponent {
  constructor() { void useRouteStyleV710('satellite'); }
}
