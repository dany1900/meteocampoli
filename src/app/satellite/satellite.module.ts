import { SatelliteLeafV68Module } from './satellite-leaf-v68.module';
import { SatelliteLazyV68Component } from './satellite-lazy-v68.component';
import {SatelliteThemeComponent} from './satellite-theme.component';
import {NgModule} from '@angular/core';
import {TabSatelliteComponent} from './tab-satellite/tab-satellite.component';
import {SatelliteRoutingModule} from './satellite-routing.module';
import {MatTabsModule} from '@angular/material/tabs';
import {CommonModule} from '@angular/common';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {SatelliteTestComponent} from './satellite-test/satellite-test.component';
import {TabSatelliteEsteroComponent} from './tab-satellite-estero/tab-satellite-estero.component';
import {TabSatelliteSudComponent} from './tab-satellite-sud/tab-satellite-sud.component';
import {MeteoUiModule} from '../shared/meteo-ui/meteo-ui.module';


@NgModule({
  imports: [
    SatelliteRoutingModule,
    SatelliteLeafV68Module,
    SatelliteLazyV68Component,
    MatTabsModule,
    CommonModule,
    MatProgressSpinnerModule,
    MeteoUiModule
  ],

  declarations: [
    SatelliteThemeComponent,
    TabSatelliteComponent,
    TabSatelliteEsteroComponent,
    SatelliteTestComponent,
    TabSatelliteSudComponent,
  ],
  exports: []
})
export class SatelliteModule {

  constructor() {
  }

}
