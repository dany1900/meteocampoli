
import {
  Component,
  Input,
  ChangeDetectionStrategy
} from '@angular/core';

@Component({
    selector: 'app-meteo-loading',
    templateUrl: './meteo-loading.component.html',
    styleUrls: ['./meteo-loading.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class MeteoLoadingComponent {
  @Input() loading = false;
  @Input() rete = 'Rete meteorologica';
  @Input() titolo = 'Caricamento stazioni in corso';
  @Input() descrizione =
    'Sto recuperando le osservazioni e preparando le stazioni.';
}
