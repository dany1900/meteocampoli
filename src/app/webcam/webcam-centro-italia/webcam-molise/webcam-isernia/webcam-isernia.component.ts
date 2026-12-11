import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {UtiliyService} from '../../../../service/utiliy.service';

@Component({
    selector: 'webcam-isernia',
    templateUrl: './webcam-isernia.component.html',
    styleUrls: ['./webcam-isernia.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamIserniaComponent implements OnInit {

  imageLoader = true;

  constructor(public utilityService: UtiliyService) {
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
  }

}
