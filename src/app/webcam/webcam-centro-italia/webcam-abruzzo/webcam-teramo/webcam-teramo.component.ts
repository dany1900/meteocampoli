import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-teramo',
    templateUrl: './webcam-teramo.component.html',
    styleUrls: ['./webcam-teramo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamTeramoComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
