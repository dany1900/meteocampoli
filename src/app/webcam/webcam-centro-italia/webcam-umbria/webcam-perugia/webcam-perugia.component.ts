import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {UtiliyService} from '../../../../service/utiliy.service';

@Component({
    selector: 'webcam-perugia',
    templateUrl: './webcam-perugia.component.html',
    styleUrls: ['./webcam-perugia.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamPerugiaComponent implements OnInit {

  imageLoader = true;

  constructor(public utilityService: UtiliyService) {
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
  }

}
