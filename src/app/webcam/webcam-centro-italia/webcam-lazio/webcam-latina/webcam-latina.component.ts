import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-latina',
    templateUrl: './webcam-latina.component.html',
    styleUrls: ['./webcam-latina.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamLatinaComponent implements OnInit {

  // imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
