import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {UtiliyService} from '../../../../service/utiliy.service';

@Component({
    selector: 'webcam-pistoia',
    templateUrl: './webcam-pistoia.component.html',
    styleUrls: ['./webcam-pistoia.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamPistoiaComponent implements OnInit {

  constructor(public utilityService: UtiliyService) {
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
  }

}
