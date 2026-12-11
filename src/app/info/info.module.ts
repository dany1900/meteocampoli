import {InfoRouteThemeComponent} from '../shared/meteo-ui/route-themes/info-route-theme.component';
import {MatSortModule} from '@angular/material/sort';
import {MatTableModule} from '@angular/material/table';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatTabsModule} from '@angular/material/tabs';
import {NgModule} from '@angular/core';
import {InfoRoutingModule} from './info.routing.module';
import {TabInfoComponent} from './tab-info/tab-info.component';
import {CuriositaComponent} from './curiosita/curiosita.component';
import {ArticoliComponent} from './articoli/articoli.component';
import {EffemeridiComponent} from './effemeridi/effemeridi.component';
import {InfoAngularComponent} from '../info-angular/info-angular.component';
import {TabArticoliComponent} from './tab-articoli/tab-articoli.component';
import {GiardinaggioComponent} from './articoli/giardinaggio/giardinaggio.component';
import {ArticoliMeteoComponent} from './articoli/meteo/articoli-meteo.component';
import {CommonModule} from '@angular/common';
import {AdsenseModule} from 'ng2-adsense';
import {ContattiComponent} from './contatti/contatti.component';
import { provideHttpClient, withInterceptorsFromDi, withXhr } from '@angular/common/http';
import {ReactiveFormsModule} from '@angular/forms';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatNativeDateModule} from '@angular/material/core';
import {MatCardModule} from '@angular/material/card';


@NgModule({ declarations: [
        CuriositaComponent,
        ArticoliComponent,
        ArticoliMeteoComponent,
        EffemeridiComponent,
        TabInfoComponent,
        InfoAngularComponent,
        TabArticoliComponent,
        GiardinaggioComponent,
        ContattiComponent
    ],
    exports: [], imports: [InfoRouteThemeComponent,
        InfoRoutingModule,
        MatTabsModule,
        MatProgressSpinnerModule,
        MatTableModule,
        MatSortModule,
        CommonModule,
        AdsenseModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        MatNativeDateModule,
        ReactiveFormsModule,
        MatCardModule], providers: [provideHttpClient(withXhr(), withInterceptorsFromDi())] })
export class InfoModule {

  constructor() {
  }

}
