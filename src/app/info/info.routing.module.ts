///<reference path="tab-info/tab-info.component.ts"/>
import {TabInfoComponent} from './tab-info/tab-info.component';
import {RouterModule} from '@angular/router';
import {NgModule} from '@angular/core';
import {ArticoliMeteoComponent} from './articoli/meteo/articoli-meteo.component';
import {GiardinaggioComponent} from './articoli/giardinaggio/giardinaggio.component';


@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        children: [
          {
            path: 'curiosita',
            component: TabInfoComponent,
            data: {
              title: 'Curiosita - Meteo Campoli'
            }
          },
          {
            path: 'contatti',
            component: TabInfoComponent,
            data: {
              title: 'Contatti - Meteo Campoli'
            }
          },
          {
            path: 'effemeridi',
            component: TabInfoComponent,
            data: {
              title: 'Orari Alba Tramonto - Meteo Campoli'
            }
          },
          {
            path: 'articoli',
            component: TabInfoComponent,
            data: {
              title: 'Articoli - Meteo Campoli',
            },
            children: [
              {
                path: 'meteo',
                component: ArticoliMeteoComponent,
                data: {
                  title: 'Articoli - meteo - Meteo Campoli',
                  breadcrumb: 'meteo'
                },
              },
              {
                path: 'giardinaggio',
                component: GiardinaggioComponent,
                data: {
                  title: 'Articoli Giardinaggio - meteo - Meteo Campoli',
                  breadcrumb: 'giardinaggio'
                },
              },
            ],
          },
        ],
      },
    ]),
  ],
  exports: [
    RouterModule
  ]
})

export class InfoRoutingModule {
}
