
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { ModalComponent } from '../modal/modal.component';

import {
  StickerMeteoComponent
} from './sticker-meteo/sticker-meteo.component';

import {
  MeteoLoadingComponent
} from './meteo-loading/meteo-loading/meteo-loading.component';

import {
  StickerEcowittComponent
} from './sticker-ecowitt/sticker-ecowitt.component';

import {
  StickerMeteoListComponent
} from './sticker-meteo/sticker-meteo-list/sticker-meteo-list.component';
import {StazioniMeteoPanelComponent} from './sticker-meteo/stazioni-meteo-panel/stazioni-meteo-panel.component';
import {StazioniMeteoStatusComponent} from './sticker-meteo/stazioni-meteo-status/stazioni-meteo-status.component';
import {StazioniMeteoFontiComponent} from './sticker-meteo/stazioni-meteo-fonti/stazioni-meteo-fonti.component';
import {StoricoStazioneComponent} from './storico-stazione/storico-stazione.component';
import {WebcamDashboardComponent} from './webcam-dashboard/webcam-dashboard.component';
import {RadiosondaggiSintesiComponent} from './radiosondaggi-sintesi/radiosondaggi-sintesi.component';

@NgModule({

  imports: [

    CommonModule,

    MatTabsModule,

    MatProgressSpinnerModule,

    NgbModule,

    MatDialogModule,

    MatTableModule,

    MatPaginatorModule,

    MatSortModule,

    MatFormFieldModule,

    MatInputModule,

    MatNativeDateModule,

    MatDatepickerModule

  ],

  declarations: [

    ModalComponent,

    StickerMeteoComponent,

    MeteoLoadingComponent,

    StickerEcowittComponent,

    StickerMeteoListComponent,
    StazioniMeteoPanelComponent,
    StazioniMeteoStatusComponent,
    StazioniMeteoFontiComponent,
    StoricoStazioneComponent,
    WebcamDashboardComponent,
    RadiosondaggiSintesiComponent

  ],

  exports: [

    MatTabsModule,

    MatProgressSpinnerModule,

    NgbModule,

    MatDialogModule,

    MatFormFieldModule,

    MatTableModule,

    MatPaginatorModule,

    MatSortModule,

    MatInputModule,

    MatNativeDateModule,

    MatDatepickerModule,

    StickerMeteoComponent,

    MeteoLoadingComponent,

    StickerEcowittComponent,

    StickerMeteoListComponent,
    StazioniMeteoPanelComponent,
    StazioniMeteoStatusComponent,
    StazioniMeteoFontiComponent,
    StoricoStazioneComponent,
    WebcamDashboardComponent,
    RadiosondaggiSintesiComponent

  ]

})
export class SharedModule {

  constructor() {}

}
