import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-sud-webcam',
    templateUrl: './tab-sud-webcam.component.html',
    styleUrls: ['./tab-sud-webcam.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabSudWebcamComponent implements OnInit {

  id: number;
  pathCampania = '/webcam/montagna/campania';
  pathCalabria = '/webcam/montagna/calabria';
  pathPuglia = '/webcam/montagna/puglia';
  pathBasilicata = '/webcam/montagna/basilicata';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathCampania:
        this.id = 1;
        break;
      case this.pathCalabria:
        this.id = 2;
        break;
      case this.pathPuglia:
        this.id = 3;
        break;
      case this.pathBasilicata:
        this.id = 4;
        break;
      case '/webcam/montagna/tutte-sud':
        this.id = 0;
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
    // MC_ARCHIVIO_COMPLESSIVO_V33
    // MC_TAB_AGGREGATO_PRIMO_V33_1
    if (event === 0) {
      this.utility.titleMatTab = 'Webcam Sud Italia';
      this.utility.navigateTab(this.router, '/webcam/montagna/tutte-sud');
      return;
    }
    if (event === 1) {
      this.utility.titleMatTab = 'WebCam Campania Montagna';
      this.utility.navigateTab(this.router, this.pathCampania);
    } else if (event === 2) {
      this.utility.titleMatTab = 'WebCam Calabria Montagna';
      this.utility.navigateTab(this.router, this.pathCalabria);
    } else if (event === 3) {
      this.utility.titleMatTab = 'WebCam Puglia Montagna';
      this.utility.navigateTab(this.router, this.pathPuglia);
    } else if (event === 4) {
      this.utility.titleMatTab = 'WebCam Basilicata Montagna';
      this.utility.navigateTab(this.router, this.pathBasilicata);
    }
  }
}
