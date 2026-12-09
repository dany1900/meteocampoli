import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterModule} from '@angular/router';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MainPipe} from '../../utils/pipe/main-pipe.module';
import {IncendiComponent} from './incendi.component';

@NgModule({
  imports: [
    CommonModule,
    MainPipe,
    MatProgressSpinnerModule,
    RouterModule.forChild([{path: '', component: IncendiComponent}])
  ],
  declarations: [IncendiComponent]
})
export class IncendiModule {}
