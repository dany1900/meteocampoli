import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-nord-webcam',
    templateUrl: './tab-nord-webcam.component.html',
    styleUrls: ['./tab-nord-webcam.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabNordWebcamComponent implements OnInit {

  id: number;
  pathWebNordEst = '/webcam/montagna/nord-est';
  pathWebNordOvest = '/webcam/montagna/nord-ovest';
  pathWebEmiliaRomagna = '/webcam/montagna/emilia-romagna';
  @Input() path;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService) {
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathWebNordEst:
        this.id = 0;
        break;
      case this.pathWebNordOvest:
        this.id = 1;
        break;
      case this.pathWebEmiliaRomagna:
        this.id = 2;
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
      this.utility.titleMatTab = 'WebCam Nord Est Montagna';
      this.utility.navigateTab(this.router, this.pathWebNordEst);
    } else if (event === 1) {
      this.utility.titleMatTab = 'WebCam Nord Ovest Montagna';
      this.utility.navigateTab(this.router, this.pathWebNordOvest);
    } else if (event === 2) {
      this.utility.titleMatTab = 'WebCam Emilia Romagna Montagna';
      this.utility.navigateTab(this.router, this.pathWebEmiliaRomagna);
    }
  }
}
