import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WebcamComponent} from '../../../webcam.component';

@Component({
    selector: 'webcam-siena',
    templateUrl: './webcam-pisa.component.html',
    styleUrls: ['./webcam-pisa.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamPisaComponent extends WebcamComponent implements OnInit {
}
