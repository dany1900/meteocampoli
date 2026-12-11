
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

export interface MeteoFonte {

  nome: string;

  url: string;

  descrizione?: string;

}

@Component({
  selector: 'app-stazioni-meteo-fonti',

  standalone: false,

  templateUrl: './stazioni-meteo-fonti.component.html',

  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./stazioni-meteo-fonti.component.css']
})
export class StazioniMeteoFontiComponent {

  @Input() titolo = 'Fonti dei dati meteorologici';

  @Input() fonti: MeteoFonte[] = [];

  @Input() descrizione =
    'Ogni scheda riporta l’orario della rilevazione, ' +
    'la rete di provenienza e il collegamento alla fonte originale.';

  @Input() mostraFirma = true;

  trackFonte(
    _index: number,
    fonte: MeteoFonte
  ): string {

    return fonte.url;

  }
}
