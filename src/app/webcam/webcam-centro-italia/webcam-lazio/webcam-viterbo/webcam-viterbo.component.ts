import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-viterbo',
    templateUrl: './webcam-viterbo.component.html',
    styleUrls: ['./webcam-viterbo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamViterboComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
