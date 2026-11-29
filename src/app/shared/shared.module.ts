import {NgModule} from '@angular/core';
import {MatTabsModule} from '@angular/material/tabs';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {NgbModule} from '@ng-bootstrap/ng-bootstrap';
import {MatDialogModule} from '@angular/material/dialog';
import {ModalComponent} from '../modal/modal.component';
import {CommonModule} from '@angular/common';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatTableModule} from '@angular/material/table';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatSortModule} from '@angular/material/sort';
import {MatInputModule} from '@angular/material/input';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatNativeDateModule} from '@angular/material/core';
import {StickerMeteoComponent} from './sticker-meteo/sticker-meteo.component';
import {MeteoLoadingComponent} from './meteo-loading/meteo-loading/meteo-loading.component';
import {StickerEcowittComponent} from './sticker-ecowitt/sticker-ecowitt.component';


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
    StickerEcowittComponent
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
    StickerEcowittComponent]
})
export class SharedModule {

  constructor() {
  }
}
