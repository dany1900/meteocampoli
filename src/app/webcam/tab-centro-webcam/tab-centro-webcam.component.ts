import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-centro-webcam',
    templateUrl: './tab-centro-webcam.component.html',
    styleUrls: ['./tab-centro-webcam.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabCentroWebcamComponent implements OnInit {

  id: number;
  pathWebLazio = '/webcam/montagna/lazio';
  pathWebAbruzzo = '/webcam/montagna/abruzzo';
  pathWebMolise = '/webcam/montagna/molise';
  pathWebUmbria = '/webcam/montagna/umbria';
  pathWebMarche = '/webcam/montagna/marche';
  pathWebToscana = '/webcam/montagna/toscana';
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
      case '/webcam/montagna/tutte-centro':
        this.id = 6;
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
    if (event === 6) {
      this.utility.titleMatTab = 'Webcam Centro Italia';
      this.utility.navigateTab(this.router, '/webcam/montagna/tutte-centro');
      return;
    }
    if (event === 0) {
      this.utility.titleMatTab = 'WebCam Lazio Montagna';
      this.utility.navigateTab(this.router, this.pathWebLazio);
    } else if (event === 1) {
      this.utility.titleMatTab = 'WebCam Abruzzo Montagna';
      this.utility.navigateTab(this.router, this.pathWebAbruzzo);
    } else if (event === 2) {
      this.utility.titleMatTab = 'WebCam Molise Montagna';
      this.utility.navigateTab(this.router, this.pathWebMolise);
    } else if (event === 3) {
      this.utility.titleMatTab = 'WebCam Umbria Montagna';
      this.utility.navigateTab(this.router, this.pathWebUmbria);
    } else if (event === 4) {
      this.utility.titleMatTab = 'WebCam Marche Montagna';
      this.utility.navigateTab(this.router, this.pathWebMarche);
    } else if (event === 5) {
      this.utility.titleMatTab = 'WebCam Toscana Montagna';
      this.utility.navigateTab(this.router, this.pathWebToscana);
    }
  }
}
