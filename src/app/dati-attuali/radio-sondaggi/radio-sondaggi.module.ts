import {RadioSondaggiThemeComponent} from './radio-sondaggi-theme.component';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MainPipe} from '../../utils/pipe/main-pipe.module';
import {RadioSondaggiComponent} from './radio-sondaggi.component';

@NgModule({
  imports: [
    CommonModule,
    MainPipe,
    MatProgressSpinnerModule,
    RouterModule.forChild([{path: '', component: RadioSondaggiComponent}])
  ],
  declarations: [RadioSondaggiComponent, RadioSondaggiThemeComponent]
})
export class RadioSondaggiModule {}
