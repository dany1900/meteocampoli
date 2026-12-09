import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  StickerMeteoComponent
} from './sticker-meteo/sticker-meteo.component';

import { MeteoLoadingModule } from './meteo-loading/meteo-loading.module';

import {
  StickerMeteoListComponent
} from './sticker-meteo/sticker-meteo-list/sticker-meteo-list.component';
import {StazioniMeteoPanelComponent} from './sticker-meteo/stazioni-meteo-panel/stazioni-meteo-panel.component';
import {StazioniMeteoStatusComponent} from './sticker-meteo/stazioni-meteo-status/stazioni-meteo-status.component';
import {StazioniMeteoFontiComponent} from './sticker-meteo/stazioni-meteo-fonti/stazioni-meteo-fonti.component';
import {RadiosondaggiSintesiComponent} from './radiosondaggi-sintesi/radiosondaggi-sintesi.component';

@NgModule({
  imports: [CommonModule, MeteoLoadingModule, MatTabsModule, MatProgressSpinnerModule],
  declarations: [
    StickerMeteoComponent,
    StickerMeteoListComponent,
    StazioniMeteoPanelComponent,
    StazioniMeteoStatusComponent,
    StazioniMeteoFontiComponent,
    RadiosondaggiSintesiComponent
  ],
  exports: [
    MatTabsModule,
    MatProgressSpinnerModule,
    MeteoLoadingModule,
    StickerMeteoComponent,
    StickerMeteoListComponent,
    StazioniMeteoPanelComponent,
    StazioniMeteoStatusComponent,
    StazioniMeteoFontiComponent,
    RadiosondaggiSintesiComponent
  ]
})
export class SharedModule {}
