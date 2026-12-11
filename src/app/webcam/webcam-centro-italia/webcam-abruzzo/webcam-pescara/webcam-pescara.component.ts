import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-pescara',
    templateUrl: './webcam-pescara.component.html',
    styleUrls: ['./webcam-pescara.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamPescaraComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit() {
  }

}
