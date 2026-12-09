import {ModelsRouteThemeComponent} from '../shared/meteo-ui/route-themes/models-route-theme.component';
import {MatTabsModule} from '@angular/material/tabs';
import {BollettinoThemeComponent} from './bollettino-theme.component';
import {PrevisioniComponent} from './previsioni.component';
import {NgModule} from '@angular/core';
import {PrevisioniRoutingModule} from './previsioni-routing.module';
import {CommonModule} from '@angular/common';
import {MainPipe} from '../utils/pipe/main-pipe.module';
import {IndiciClimaticiComponent} from './indici-climatici/indici-climatici.component';
import {TabModelliConfrontoComponent} from './modelli-confronto/tab-modelli-confronto/tab-modelli-confronto.component';
import {TabModelliTipologiaComponent} from './modelli-confronto/tab-modelli-tipologia/tab-modelli-tipologia.component';
import {ModelliConfrontoComponent} from './modelli-confronto/modelli-confronto.component';
import {BollettinoMeteoComponent} from './bollettino-meteo/bollettino-meteo.component';
import {MeteoUiModule} from '../shared/meteo-ui/meteo-ui.module';


@NgModule({
  imports: [ModelsRouteThemeComponent, 
    PrevisioniRoutingModule,
    MatTabsModule,
    CommonModule,
    MainPipe,
    MeteoUiModule
  ],

  declarations: [
    BollettinoThemeComponent,
    PrevisioniComponent,
    IndiciClimaticiComponent,
    ModelliConfrontoComponent,
    TabModelliConfrontoComponent,
    TabModelliTipologiaComponent,
    BollettinoMeteoComponent
  ],
  exports: []
})
export class PrevisioniModule {

  constructor() {
  }

}
