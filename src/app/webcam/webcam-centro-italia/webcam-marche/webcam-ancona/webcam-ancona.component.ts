import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-ancona',
    templateUrl: './webcam-ancona.component.html',
    styleUrls: ['./webcam-ancona.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamAnconaComponent implements OnInit {

  constructor() {
  }

  ngOnInit(): void {
  }

}
