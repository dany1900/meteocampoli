import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'mc-stazioni-network-theme',
    template: '',
    styleUrls: ['./stazioni-network-theme.lazy.css'],
    encapsulation: ViewEncapsulation.None,
    host: { 'style': 'display:none', 'aria-hidden': 'true' },
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StazioniNetworkThemeComponent {}
