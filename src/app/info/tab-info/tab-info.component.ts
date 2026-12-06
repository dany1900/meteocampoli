import {Component, ElementRef, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
  selector: 'tab-info',
  templateUrl: './tab-info.component.html',
  styleUrls: ['./tab-info.component.css']
})
export class TabInfoComponent implements OnInit {

  id: number;
  pathArticoli = '/info/articoli/meteo';
  pathCuriosita = '/info/curiosita';
  pathEffemeridi = '/info/effemeridi';
  pathContattaci = '/info/contatti';

  constructor(private router: Router, private myElement: ElementRef, public utility: UtiliyService) {
    const paramTab = this.router.url.split(/[?#]/)[0];

    if (paramTab === this.pathCuriosita || paramTab.startsWith(this.pathCuriosita + '/')) {
      this.id = 1;
      this.utility.titleMatTab = 'Curiosita - Meteo Campoli';
    } else if (paramTab === this.pathEffemeridi) {
      this.id = 2;
      this.utility.titleMatTab = 'Orari Alba Tramonto - Meteo Campoli';
    } else if (paramTab === this.pathContattaci) {
      this.id = 3;
      this.utility.titleMatTab = 'Contattaci - Meteo Campoli';
    } else {
      this.id = 0;
      const giardinaggio = '/info/articoli/giardinaggio';
      this.utility.titleMatTab =
        paramTab === giardinaggio || paramTab.startsWith(giardinaggio + '/')
          ? 'Curiosità Giardinaggio - Articoli - Meteo Campoli'
          : 'Curiosità Metereologia - Articoli - Meteo Campoli';
    }
  }

  tabSelectionChanged(event) {
    if (event === 0) {
      const current = this.router.url.split(/[?#]/)[0];
      if (current === '/info/articoli' || current.startsWith('/info/articoli/')) {
        return;
      }
      this.router.navigate([this.pathArticoli]);
    } else if (event === 1) {
      const current = this.router.url.split(/[?#]/)[0];
      if (current === this.pathCuriosita || current.startsWith(this.pathCuriosita + '/')) { return; }
      this.router.navigate([this.pathCuriosita]);
    } else if (event === 2) {
      this.router.navigate([this.pathEffemeridi]);
    } else if (event === 3) {
      this.router.navigate([this.pathContattaci]);
    }
  }

  ngOnInit() {
    const el = this.myElement.nativeElement.querySelector('mat-tab-group');
    this.utility.scrollIntoView(el);
  }

}
