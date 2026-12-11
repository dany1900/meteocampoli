import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WebcamComponent} from '../../../webcam.component';

@Component({
    selector: 'webcam-arezzo',
    templateUrl: './webcam-arezzo.component.html',
    styleUrls: ['./webcam-arezzo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamArezzoComponent extends WebcamComponent implements OnInit {
}
