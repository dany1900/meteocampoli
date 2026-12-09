import {Component, ViewEncapsulation} from '@angular/core';

// Stili specifici della rotta, presenti anche nel prerender SSR.
@Component({
  selector: 'mc-article-route-theme',
  standalone: true,
  template: '',
  styleUrls: ['./article-route-theme.lazy.css'],
  encapsulation: ViewEncapsulation.None,
  host: {'style': 'display:none', 'aria-hidden': 'true'}
})
export class ArticleRouteThemeComponent {}
