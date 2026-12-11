import {Component, ViewEncapsulation, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'mc-qa-theme',
    template: '',
    styleUrls: ['./qualita-aria-theme.lazy.css'],
    encapsulation: ViewEncapsulation.None,
    host: { 'style': 'display:none', 'aria-hidden': 'true' },
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class QualitaAriaThemeComponent {}
