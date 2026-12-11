import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WebcamComponent} from '../../../webcam.component';

@Component({
    selector: 'webcam-firenze',
    templateUrl: './webcam-firenze.component.html',
    styleUrls: ['./webcam-firenze.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamFirenzeComponent extends WebcamComponent implements OnInit {
}
