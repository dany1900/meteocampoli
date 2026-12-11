import {Component, ElementRef, OnChanges, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-articoli',
    templateUrl: './tab-articoli.component.html',
    styleUrls: ['./tab-articoli.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabArticoliComponent implements OnInit, OnChanges {

  id: number;
  pathArticoliMeteo = '/info/articoli/meteo';
  pathArticoliGiardinaggio = '/info/articoli/giardinaggio';

  constructor(private router: Router, private myElement: ElementRef, public utility: UtiliyService) {
    const paramTab = this.utility.currentTabPath(this.router);
    const giardinaggio = paramTab === this.pathArticoliGiardinaggio ||
      paramTab.startsWith(this.pathArticoliGiardinaggio + '/');

    this.id = giardinaggio ? 1 : 0;
    this.utility.titleMatTab = giardinaggio
      ? 'Curiosità Giardinaggio - Articoli - Meteo Campoli'
      : 'Curiosità Metereologia - Articoli - Meteo Campoli';
  }

  ngOnInit(): void {
    const el = this.myElement.nativeElement.querySelector('mat-tab-group');
    this.utility.scrollIntoView(el);
  }

  ngOnChanges() {
  }

  tabSelectionChanged(event) {
    const current = this.utility.currentTabPath(this.router);
    if (event === 0) {
      this.utility.titleMatTab = 'Curiosità Metereologia - Articoli - Meteo Campoli';
      if (current !== this.pathArticoliMeteo && !current.startsWith(this.pathArticoliMeteo + '/')) {
        this.utility.navigateTab(this.router, this.pathArticoliMeteo);
      }
    } else if (event === 1) {
      this.utility.titleMatTab = 'Curiosità Giardinaggio - Articoli - Meteo Campoli';
      if (current !== this.pathArticoliGiardinaggio && !current.startsWith(this.pathArticoliGiardinaggio + '/')) {
        this.utility.navigateTab(this.router, this.pathArticoliGiardinaggio);
      }
    }
  }
}
