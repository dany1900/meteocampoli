import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {CumulusSiteRoutingModule} from './cumulus-site-routing.module';
import {CumulusSiteComponent} from './cumulus-site.component';

@NgModule({
  imports: [CumulusSiteRoutingModule, CommonModule, MatProgressSpinnerModule],
  declarations: [CumulusSiteComponent]
})
export class CumulusSiteModule {}
