import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {WebcamComponent} from '../../../webcam.component';

@Component({
    selector: 'webcam-grosseto',
    templateUrl: './webcam-grosseto.component.html',
    styleUrls: ['./webcam-grosseto.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamGrossetoComponent extends WebcamComponent implements OnInit {
}
