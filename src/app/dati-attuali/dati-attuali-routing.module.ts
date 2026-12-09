import {NgModule} from '@angular/core';
import {RouterModule} from '@angular/router';
import {TabDatiComponent} from './tab-dati/tab-dati.component';


@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        children: [
          {
            path: '',
            component: TabDatiComponent,
            data: {
              title: 'Meteo Campoli - Monitoraggio Meteo',
              description: 'Tutte le stazioni locali e del centro italia visualizzabili con comodi script.Completo di Mappe, Radar, WebCam e Previsioni. Il miglior sito meteo di monitoraggio.',
              ogUrl: 'www.meteocampoli.altervista.org'
            },
          },
          {
            path: 'stazione-prato',
            component: TabDatiComponent,
            data: {
              title: 'Stazione Meteo Loc Prato - Meteo Campoli',
              description: 'Stazione meteo località prato (586mt). Tutti i dati in tempo reale e le statistiche aggiornate 24/24 della nuova stazione.',
            },
          },
          {
            path: 'cicerone',
            component: TabDatiComponent,
            data: {
              title: 'Stazione Meteo Cicerone - Dati Attuali | Meteo Campoli',
              description: 'Consulta le osservazioni della stazione meteorologica Cicerone: temperatura, umidità, vento, precipitazioni e grafici delle ultime 24 ore.'
            },
          },
          {
            path: 'san-pancrazio',
            component: TabDatiComponent,
            data: {
              title: 'Stazione Meteo San Pancrazio - Dati Attuali | Meteo Campoli',
              description: 'Consulta le osservazioni della stazione meteorologica San Pancrazio: temperatura, umidità, vento, precipitazioni e grafici delle ultime 24 ore.'
            },
          },
        ],
      },
    ]),
  ],
  exports: [
    RouterModule
  ]
})

export class DatiAttualiRoutingModule {
}
