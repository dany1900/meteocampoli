import {McV56ArchiveTheme} from './v56-archive-theme.component';
import {MatTabsModule} from '@angular/material/tabs';
import {RiepilogoComponent} from './riepilogo.component';
import {NgModule} from '@angular/core';
import {RiepilogoRoutingModule} from './riepilogo-routing.module';
import {CommonModule} from '@angular/common';
import {StatisticheStazionePratoComponent} from './statistiche-stazione-prato/statistiche-stazione-prato.component';
import {ReactiveFormsModule} from '@angular/forms';
import {TabRiepilogoComponent} from './tab-riepilogo/tab-riepilogo.component';
import {StatisticheStazioneCiceroneComponent} from './statistiche-stazione-cicerone/statistiche-stazione-cicerone.component';
import {StatisticheStazioneSanPancrazioComponent} from './statistiche-stazione-san-pancrazio/statistiche-stazione-san-pancrazio.component';
import {StatisticheStazioneTreoComponent} from './statistiche-stazione-treo/statistiche-stazione-treo.component';
import {StoricoStazioneComponent} from '../shared/storico-stazione/storico-stazione.component';


@NgModule({
  imports: [
    McV56ArchiveTheme,
    RiepilogoRoutingModule,
    MatTabsModule,
    StoricoStazioneComponent,
    CommonModule,
    ReactiveFormsModule,
  ],

  declarations: [
    RiepilogoComponent,
    StatisticheStazionePratoComponent,
    TabRiepilogoComponent,
    StatisticheStazioneCiceroneComponent,
    StatisticheStazioneSanPancrazioComponent,
    StatisticheStazioneTreoComponent,
  ],
  exports: []
})
export class RiepilogoModule {

  constructor() {
  }

}
