import {QualitaAriaThemeComponent} from './qualita-aria-theme.component';
import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MainPipe} from '../../utils/pipe/main-pipe.module';
import {QualitaAriaComponent} from './qualita-aria.component';

@NgModule({
  imports: [
    CommonModule,
    MainPipe,
    MatProgressSpinnerModule,
    RouterModule.forChild([{path: '', component: QualitaAriaComponent}])
  ],
  declarations: [QualitaAriaComponent, QualitaAriaThemeComponent]
})
export class QualitaAriaModule {}
