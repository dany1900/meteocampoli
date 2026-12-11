import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-terni',
    templateUrl: './webcam-terni.component.html',
    styleUrls: ['./webcam-terni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamTerniComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit(): void {
  }

}
