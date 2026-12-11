import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';

@Component({
    selector: 'stazioni-meteo',
    templateUrl: './stazioni-meteo.component.html',
    styleUrls: ['./stazioni-meteo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StazioniMeteoComponent implements OnInit {


  constructor() {
  }

  ngOnInit() {
  }

}
