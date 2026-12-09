import {MatSortModule} from '@angular/material/sort';
import {MatPaginatorModule} from '@angular/material/paginator';
import {MatTableModule} from '@angular/material/table';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatTabsModule} from '@angular/material/tabs';
import {TerremotiThemeComponent} from './terremoti-theme.component';
import {TerremotiItaliaComponent} from './terremoti-italia/terremoti-italia.component';
import {TerremotiComponent} from './terremoti.component';
import {NgModule} from '@angular/core';
import {TerremotiRoutingModule} from './terremoti-routing.module';
import {TerremotiMondoComponent} from './terremoti-mondo/terremoti-mondo.component';
import {TabTerremotiComponent} from './tab-terremoti/tab-terremoti.component';
import {CommonModule} from '@angular/common';


@NgModule({
  imports: [
    TerremotiRoutingModule,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    CommonModule
  ],

  declarations: [
    TerremotiThemeComponent,
    TerremotiComponent,
    TerremotiItaliaComponent,
    TerremotiMondoComponent,
    TabTerremotiComponent
  ],
  exports: []
})
export class TerremotiModule {

  constructor() {
  }

}
