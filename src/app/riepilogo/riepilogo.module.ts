import {SharedModule} from '../shared/shared.module';
import {RiepilogoComponent} from './riepilogo.component';
import {NgModule} from '@angular/core';
import {RiepilogoRoutingModule} from './riepilogo-routing.module';
import {CommonModule} from '@angular/common';
import {StatisticheStazionePratoComponent} from './statistiche-stazione-prato/statistiche-stazione-prato.component';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {DateAdapter, MAT_DATE_FORMATS, MatNativeDateModule} from '@angular/material/core';
import {ReactiveFormsModule} from '@angular/forms';
import {MatInputModule} from '@angular/material/input';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MY_DATE_FORMATS, MyDateAdapter} from '../utils/adapter/date-adapter';
import {TabRiepilogoComponent} from './tab-riepilogo/tab-riepilogo.component';
import {StatisticheStazioneCiceroneComponent} from './statistiche-stazione-cicerone/statistiche-stazione-cicerone.component';
import {StatisticheStazioneSanPancrazioComponent} from './statistiche-stazione-san-pancrazio/statistiche-stazione-san-pancrazio.component';
import {MatExpansionModule} from '@angular/material/expansion';
import {StatisticheStazioneTreoComponent} from './statistiche-stazione-treo/statistiche-stazione-treo.component';
import {StoricoStazioneComponent} from '../shared/storico-stazione/storico-stazione.component';
import {MatTableModule} from '@angular/material/table';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';


@NgModule({
  imports: [
    RiepilogoRoutingModule,
    SharedModule,
    StoricoStazioneComponent,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    CommonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatNativeDateModule,
    ReactiveFormsModule,
    MatExpansionModule
  ],

  declarations: [
    RiepilogoComponent,
    StatisticheStazionePratoComponent,
    TabRiepilogoComponent,
    StatisticheStazioneCiceroneComponent,
    StatisticheStazioneSanPancrazioComponent,
    StatisticheStazioneTreoComponent,
  ],
  providers: [
    { provide: DateAdapter, useClass: MyDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
  ],
  exports: []
})
export class RiepilogoModule {

  constructor() {
  }

}
