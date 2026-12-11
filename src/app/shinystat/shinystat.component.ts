import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    host: { ngSkipHydration: 'true' },
    selector: 'shinystat',
    templateUrl: './shinystat.component.html',
    styleUrls: ['./shinystat.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ShinystatComponent implements OnInit {

  constructor() {
  }

  ngOnInit() {
  }

}
