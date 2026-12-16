import { RouterLink } from '@angular/router';

import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../service/seoservice.service';

@Component({
    selector: 'app-page-error',
    templateUrl: './page-error.component.html',
    styleUrls: ['./page-error.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [RouterLink]
})
export class PageErrorComponent implements OnInit {

  constructor(
    private seoService: SEOService
  ) {
  }

  ngOnInit(): void {

    // Impedisce l'indicizzazione delle pagine inesistenti.
    // Rimuove canonical e dati strutturati residui.

    this.seoService.setPageNotFound();

  }

}
