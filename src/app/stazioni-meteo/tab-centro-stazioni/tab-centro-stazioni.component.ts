import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-centro-stazioni',
    templateUrl: './tab-centro-stazioni.component.html',
    styleUrls: ['./tab-centro-stazioni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabCentroStazioniComponent implements OnInit {

  id: number;
  pathWebLazio = '/stazioni-meteo/lazio';
  pathWebAbruzzo = '/stazioni-meteo/abruzzo';
  pathWebMolise = '/stazioni-meteo/molise';
  pathWebUmbria = '/stazioni-meteo/umbria';
  pathWebMarche = '/stazioni-meteo/marche';
  pathWebToscana = '/stazioni-meteo/toscana';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathWebLazio:
        this.id = 0;
        break;
      case this.pathWebAbruzzo:
        this.id = 1;
        break;
      case this.pathWebMolise:
        this.id = 2;
        break;
      case this.pathWebUmbria:
        this.id = 3;
        break;
      case this.pathWebMarche:
        this.id = 4;
        break;
      case this.pathWebToscana:
        this.id = 5;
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
      this.utility.titleMatTab = 'Stazioni Meteo Lazio ';
      this.utility.navigateTab(this.router, this.pathWebLazio);
    } else if (event === 1) {
      this.utility.titleMatTab = 'Stazioni Meteo Abruzzo ';
      this.utility.navigateTab(this.router, this.pathWebAbruzzo);
    } else if (event === 2) {
      this.utility.titleMatTab = 'Stazioni Meteo Molise ';
      this.utility.navigateTab(this.router, this.pathWebMolise);
    } else if (event === 3) {
      this.utility.titleMatTab = 'Stazioni Meteo Umbria ';
      this.utility.navigateTab(this.router, this.pathWebUmbria);
    } else if (event === 4) {
      this.utility.titleMatTab = 'Stazioni Meteo Marche ';
      this.utility.navigateTab(this.router, this.pathWebMarche);
    } else if (event === 5) {
      this.utility.titleMatTab = 'Stazioni Meteo Toscana ';
      this.utility.navigateTab(this.router, this.pathWebToscana);
    }
  }
}
