import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WebcamComponent} from '../../../webcam.component';

@Component({
    selector: 'webcam-pisa',
    templateUrl: './webcam-siena.component.html',
    styleUrls: ['./webcam-siena.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamSienaComponent extends WebcamComponent implements OnInit {
}
