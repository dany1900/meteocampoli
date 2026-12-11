import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'mc-bollettino-theme',
    template: '',
    styleUrls: ['./bollettino-theme.lazy.css'],
    encapsulation: ViewEncapsulation.None,
    host: { 'style': 'display:none', 'aria-hidden': 'true' },
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class BollettinoThemeComponent {}
