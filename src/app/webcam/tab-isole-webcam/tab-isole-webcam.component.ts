import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-isole-webcam',
    templateUrl: './tab-isole-webcam.component.html',
    styleUrls: ['./tab-isole-webcam.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabIsoleWebcamComponent implements OnInit {

  id: number;
  pathWebSardegna = '/webcam/montagna/sardegna';
  pathWebSicilia = '/webcam/montagna/sicilia';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathWebSardegna:
        this.id = 0;
        break;
      case this.pathWebSicilia:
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
      this.utility.titleMatTab = 'WebCam Sardegna Montagna';
      this.utility.navigateTab(this.router, this.pathWebSardegna);
    } else if (event === 1) {
      this.utility.titleMatTab = 'WebCam Sicilia Montagna';
      this.utility.navigateTab(this.router, this.pathWebSicilia);
    }
  }
}
