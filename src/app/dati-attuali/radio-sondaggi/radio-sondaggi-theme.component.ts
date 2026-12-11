import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'mc-rs-theme',
    template: '',
    styleUrls: ['./radio-sondaggi-theme.lazy.css'],
    encapsulation: ViewEncapsulation.None,
    host: { 'style': 'display:none', 'aria-hidden': 'true' },
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class RadioSondaggiThemeComponent {}
