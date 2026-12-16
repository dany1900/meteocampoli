import {NgModule} from '@angular/core';
import {RouterModule} from '@angular/router';
import {TabWebcamComponent} from './tab-webcam/tab-webcam.component';


@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        children: [
          {
            path: 'montagna',
            children: [
              // MC_ARCHIVIO_COMPLESSIVO_V33
              { path: 'tutte-nord', component: TabWebcamComponent },
              { path: 'valle-daosta', component: TabWebcamComponent },
              { path: 'piemonte', component: TabWebcamComponent },
              { path: 'lombardia', component: TabWebcamComponent },
              { path: 'trentino-alto-adige', component: TabWebcamComponent },
              { path: 'veneto', component: TabWebcamComponent },
              { path: 'friuli-venezia-giulia', component: TabWebcamComponent },
              { path: 'liguria', component: TabWebcamComponent },
              { path: 'tutte-centro', component: TabWebcamComponent },
              { path: 'tutte-sud', component: TabWebcamComponent },
              { path: 'tutte-isole', component: TabWebcamComponent },
              { path: 'tutte', component: TabWebcamComponent },
              {
                path: 'lazio',
                component: TabWebcamComponent,
              },
              {
                path: 'abruzzo',
                component: TabWebcamComponent,
              },
              {
                path: 'molise',
                component: TabWebcamComponent,
              },
              {
                path: 'umbria',
                component: TabWebcamComponent,
              },
              {
                path: 'marche',
                component: TabWebcamComponent,
              },
              {
                path: 'toscana',
                component: TabWebcamComponent,
              },
              {
                path: 'nord-est', redirectTo: 'tutte-nord', pathMatch: 'full',
              },
              {
                path: 'nord-ovest', redirectTo: 'tutte-nord', pathMatch: 'full',
              },
              {
                path: 'emilia-romagna',
                component: TabWebcamComponent,
              },
              {
                path: 'campania',
                component: TabWebcamComponent,
              },
              {
                path: 'calabria',
                component: TabWebcamComponent,
              },
              {
                path: 'puglia',
                component: TabWebcamComponent,
              },
              {
                path: 'basilicata',
                component: TabWebcamComponent,
              },
              {
                path: 'sardegna',
                component: TabWebcamComponent,
              },
              {
                path: 'sicilia',
                component: TabWebcamComponent,
              },
            ]
          },
          {
            path: 'limitrofe',
            component: TabWebcamComponent,
          },
        ],
      },
    ]),
  ],
  exports: [
    RouterModule
  ]
})

export class WebcamRoutingModule {
}
