import { GeoExplorerComponent } from '../geoexplorer/geoexplorer.component';
import {StationsLiveThemeComponent} from '../shared/meteo-ui/route-themes/stations-live-theme.component';
import { StazioniRegionalOutletDirective } from './regional-outlet.directive';
import {StazioniNetworkThemeComponent} from './stazioni-network-theme.component';
import {NgModule} from '@angular/core';
import {StazioniMeteoRoutingModule} from './stazioni-meteo-routing.module';
import {MatTabsModule} from '@angular/material/tabs';
import {StazioniMeteoComponent} from './stazioni-meteo.component';
import {StazioniReteMeteoComponent} from './stazioni-rete-meteo/stazioni-rete-meteo.component';
import {TabStazioniComponent} from './tab-stazioni/tab-stazioni.component';
import {CommonModule} from '@angular/common';
import {TabCentroStazioniComponent} from './tab-centro-stazioni/tab-centro-stazioni.component';
import {TabNordStazioniComponent} from './tab-nord-stazioni/tab-nord-stazioni.component';
import {TabIsoleStazioniComponent} from './tab-isole-webcam/tab-isole-stazioni.component';
import {TabSudStazioniComponent} from './tab-sud-stazioni/tab-sud-stazioni.component';


@NgModule({
  imports: [
    StationsLiveThemeComponent,
    GeoExplorerComponent,
    StazioniMeteoRoutingModule,
    MatTabsModule,
    CommonModule
  ],

  declarations: [
    StazioniRegionalOutletDirective,
    StazioniNetworkThemeComponent,

    StazioniMeteoComponent,
    StazioniReteMeteoComponent,

    TabStazioniComponent,

    TabCentroStazioniComponent,
    TabNordStazioniComponent,
    TabIsoleStazioniComponent,

    TabSudStazioniComponent,

  ],
  exports: []
})
export class StazioniMeteoModule {

  constructor() {
  }

}
