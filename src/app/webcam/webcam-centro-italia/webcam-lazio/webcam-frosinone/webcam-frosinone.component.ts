import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {UtiliyService} from '../../../../service/utiliy.service';

@Component({
    selector: 'webcam-frosinone',
    templateUrl: './webcam-frosinone.component.html',
    styleUrls: ['./webcam-frosinone.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamFrosinoneComponent implements OnInit {

  constructor(public utilityService: UtiliyService) {
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
  }

}
