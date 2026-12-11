import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-satellite-estero',
    templateUrl: './tab-satellite-estero.component.html',
    styleUrls: ['./tab-satellite-estero.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabSatelliteEsteroComponent implements OnInit {

  id: number;
  pathSatEuropa = '/satellite/europa';
  pathSatMondo = '/satellite/mondo';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathSatEuropa:
        this.id = 0;
        break;
      case this.pathSatMondo:
        this.id = 1;
        break;
      default:
        this.id = 0;
        break;
    }
    this.tabSelectionChanged(this.id);
  }

  ngOnInit() {
    const el = this.myElement.nativeElement.querySelector('mat-tab-group');
    this.utility.scrollIntoView(el);
  }

  tabSelectionChanged(event) {
    if (event === 0) {
      this.utility.titleMatTab = 'Radar Precipitazioni Europa - Satellite Meteo';
      this.utility.navigateTab(this.router, this.pathSatEuropa);
    } else if (event === 1) {
      this.utility.titleMatTab = 'Radar Precipitazioni Mondo - Satellite Meteo';
      this.utility.navigateTab(this.router, this.pathSatMondo);
    }
  }
}
