import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-chieti',
    templateUrl: './webcam-chieti.component.html',
    styleUrls: ['./webcam-chieti.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamChietiComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
