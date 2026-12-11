import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-isole-stazioni',
    templateUrl: './tab-isole-stazioni.component.html',
    styleUrls: ['./tab-isole-stazioni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabIsoleStazioniComponent implements OnInit {

  id: number;
  pathSardegna = '/stazioni-meteo/sardegna';
  pathSicilia = '/stazioni-meteo/sicilia';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathSardegna:
        this.id = 0;
        break;
      case this.pathSicilia:
        this.id = 1;
        break;
      default:
        this.id = 0;
        break;
    }
  }

  ngOnInit() {
    const el = this.myElement.nativeElement.querySelector('mat-tab-group');
    this.utility.scrollIntoView(el);
  }

  tabSelectionChanged(event) {
    if (event === this.id) { return; }
    this.id = event;
     if (event === 0) {
       this.utility.titleMatTab = 'Stazioni Meteo Sardegna  ';
      this.utility.navigateTab(this.router, this.pathSardegna);
    } else if (event === 1) {
       this.utility.titleMatTab = 'Stazioni Meteo Sicilia  ';
      this.utility.navigateTab(this.router, this.pathSicilia);
    }
  }
}
