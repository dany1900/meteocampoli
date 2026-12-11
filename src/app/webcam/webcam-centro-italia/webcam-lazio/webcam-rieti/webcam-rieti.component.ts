import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-rieti',
    templateUrl: './webcam-rieti.component.html',
    styleUrls: ['./webcam-rieti.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamRietiComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
