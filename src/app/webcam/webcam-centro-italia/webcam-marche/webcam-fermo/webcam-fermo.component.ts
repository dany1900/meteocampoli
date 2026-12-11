import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-fermo',
    templateUrl: './webcam-fermo.component.html',
    styleUrls: ['./webcam-fermo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamFermoComponent implements OnInit {

  constructor() {
  }

  ngOnInit(): void {
  }

}
