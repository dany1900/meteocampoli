import {McV56DailyTheme} from './v56-daily-theme.component';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {DatiAttualiRoutingModule} from './dati-attuali-routing.module';
import {DatiAttualiComponent} from './dati-attuali.component';
import {StazionePratoComponent} from './stazione-prato/stazione-prato.component';
import {TabDatiComponent} from './tab-dati/tab-dati.component';
import {StazioneLazioComponent} from './stazione-lazio/stazione-lazio.component';
import {MainPipe} from '../utils/pipe/main-pipe.module';
import {StickerEcowittModule} from '../shared/sticker-ecowitt/sticker-ecowitt.module';
import {MeteoLoadingModule} from '../shared/meteo-loading/meteo-loading.module';

// Solo la UI delle quattro stazioni. Le altre pagine sono lazy-loaded.
@NgModule({
  imports: [
    McV56DailyTheme,
    DatiAttualiRoutingModule,
    CommonModule,
    MainPipe,
    StickerEcowittModule,
    MeteoLoadingModule
  ],
  declarations: [
    DatiAttualiComponent,
    StazionePratoComponent,
    TabDatiComponent,
    StazioneLazioComponent
  ],
  exports: []
})
export class DatiAttualiModule {}
