import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'webcam-macerata',
    templateUrl: './webcam-macerata.component.html',
    styleUrls: ['./webcam-macerata.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamMacerataComponent implements OnInit {

  imageLoader = true;

  constructor() {
  }

  ngOnInit(): void {
  }

}
