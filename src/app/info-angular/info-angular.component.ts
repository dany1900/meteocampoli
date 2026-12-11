import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'info-angular',
    templateUrl: './info-angular.component.html',
    styleUrls: ['./info-angular.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class InfoAngularComponent implements OnInit {

  constructor() {
  }

  ngOnInit() {
  }

}
