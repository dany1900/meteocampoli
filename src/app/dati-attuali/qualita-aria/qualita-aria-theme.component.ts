import {Component, ViewEncapsulation} from '@angular/core';

@Component({
  selector: 'mc-qa-theme',
  template: '',
  styleUrls: ['./qualita-aria-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class QualitaAriaThemeComponent {}
