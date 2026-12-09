import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MeteoLoadingComponent} from './meteo-loading/meteo-loading.component';

@NgModule({
  imports: [CommonModule],
  declarations: [MeteoLoadingComponent],
  exports: [MeteoLoadingComponent]
})
export class MeteoLoadingModule {}
