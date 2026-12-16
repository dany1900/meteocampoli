import { WebcamAggregatoComponent } from './webcam-aggregato.component';
import { WebcamRegionalOutletDirective } from './regional-outlet.directive';
import {WebcamThemeComponent} from './webcam-theme.component';
import {WebcamComponent} from './webcam.component';
import {WebcamTerniComponent} from './webcam-centro-italia/webcam-umbria/webcam-terni/webcam-terni.component';
import {WebcamPerugiaComponent} from './webcam-centro-italia/webcam-umbria/webcam-perugia/webcam-perugia.component';
import {WebcamAnconaComponent} from './webcam-centro-italia/webcam-marche/webcam-ancona/webcam-ancona.component';
import {WebcamAquilaComponent} from './webcam-centro-italia/webcam-abruzzo/webcam-aquila/webcam-aquila.component';
import {WebcamAscoliComponent} from './webcam-centro-italia/webcam-marche/webcam-ascoli/webcam-ascoli.component';
import {WebcamCampobassoComponent} from './webcam-centro-italia/webcam-molise/webcam-campobasso/webcam-campobasso.component';
import {WebcamChietiComponent} from './webcam-centro-italia/webcam-abruzzo/webcam-chieti/webcam-chieti.component';
import {WebcamFermoComponent} from './webcam-centro-italia/webcam-marche/webcam-fermo/webcam-fermo.component';
import {WebcamFrosinoneComponent} from './webcam-centro-italia/webcam-lazio/webcam-frosinone/webcam-frosinone.component';
import {WebcamIserniaComponent} from './webcam-centro-italia/webcam-molise/webcam-isernia/webcam-isernia.component';
import {WebcamLatinaComponent} from './webcam-centro-italia/webcam-lazio/webcam-latina/webcam-latina.component';
import {WebcamMacerataComponent} from './webcam-centro-italia/webcam-marche/webcam-macerata/webcam-macerata.component';
import {WebcamMontagnaComponent} from './webcam-centro-italia/webcam-montagna/webcam-montagna.component';
import {WebcamPesaroUrbinoComponent} from './webcam-centro-italia/webcam-marche/webcam-pesaro-urbino/webcam-pesaro-urbino.component';
import {WebcamPescaraComponent} from './webcam-centro-italia/webcam-abruzzo/webcam-pescara/webcam-pescara.component';
import {WebcamRietiComponent} from './webcam-centro-italia/webcam-lazio/webcam-rieti/webcam-rieti.component';
import {WebcamRomaComponent} from './webcam-centro-italia/webcam-lazio/webcam-roma/webcam-roma.component';
import {WebcamViterboComponent} from './webcam-centro-italia/webcam-lazio/webcam-viterbo/webcam-viterbo.component';
import {NgModule} from '@angular/core';
import {TabCentroWebcamComponent} from './tab-centro-webcam/tab-centro-webcam.component';
import {WebcamCentroItaliaComponent} from './webcam-centro-italia/webcam-centro-italia.component';
import {WebcamSudItaliaComponent} from './webcam-sud-italia/webcam-sud-italia.component';
import {WebcamNordItaliaComponent} from './webcam-nord-italia/webcam-nord-italia.component';
import {TabWebcamComponent} from './tab-webcam/tab-webcam.component';
import {WebcamValleCominoComponent} from './webcam-centro-italia/webcam-valle-comino/webcam-valle-comino.component';
import {WebcamRoutingModule} from './webcam-routing.module';
import {MatTabsModule} from '@angular/material/tabs';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatDialogModule} from '@angular/material/dialog';
import {ModalComponent} from '../modal/modal.component';
import {WebcamDashboardComponent} from '../shared/webcam-dashboard/webcam-dashboard.component';
import {CommonModule} from '@angular/common';
import {WebcamPistoiaComponent} from './webcam-centro-italia/webcam-toscana/webcam-pistoia/webcam-pistoia.component';
import {WebcamFirenzeComponent} from './webcam-centro-italia/webcam-toscana/webcam-firenze/webcam-firenze.component';
import {WebcamGrossetoComponent} from './webcam-centro-italia/webcam-toscana/webcam-grosseto/webcam-grosseto.component';
import {WebcamSienaComponent} from './webcam-centro-italia/webcam-toscana/webcam-siena/webcam-siena.component';
import {WebcamTeramoComponent} from './webcam-centro-italia/webcam-abruzzo/webcam-teramo/webcam-teramo.component';
import {WebcamIsoleComponent} from './webcam-isole/webcam-isole.component';
import {TabIsoleWebcamComponent} from './tab-isole-webcam/tab-isole-webcam.component';
import {TabNordWebcamComponent} from './tab-nord-webcam/tab-nord-webcam.component';
import {TabSudWebcamComponent} from './tab-sud-webcam/tab-sud-webcam.component';
import {WebcamPisaComponent} from './webcam-centro-italia/webcam-toscana/webcam-pisa/webcam-pisa.component';
import {WebcamArezzoComponent} from './webcam-centro-italia/webcam-toscana/webcam-arezzo/webcam-arezzo.component';
import {MeteoUiModule} from '../shared/meteo-ui/meteo-ui.module';


@NgModule({
  imports: [
    WebcamRoutingModule,
    WebcamAggregatoComponent,
    WebcamComponent,
    MatTabsModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    ModalComponent,
    WebcamDashboardComponent,
    CommonModule,
    MeteoUiModule
  ],

  declarations: [
    WebcamRegionalOutletDirective,
    WebcamThemeComponent,

    WebcamMontagnaComponent,
    WebcamTerniComponent,
    WebcamPerugiaComponent,
    WebcamAnconaComponent,
    WebcamAquilaComponent,
    WebcamAscoliComponent,
    WebcamCampobassoComponent,
    WebcamChietiComponent,
    WebcamFermoComponent,
    WebcamFrosinoneComponent,
    WebcamIserniaComponent,
    WebcamLatinaComponent,
    WebcamMacerataComponent,
    WebcamPesaroUrbinoComponent,
    WebcamPescaraComponent,
    WebcamRietiComponent,
    WebcamRomaComponent,
    WebcamViterboComponent,
    TabCentroWebcamComponent,
    WebcamValleCominoComponent,
    WebcamNordItaliaComponent,
    WebcamSudItaliaComponent,
    WebcamCentroItaliaComponent,
    TabWebcamComponent,
    TabIsoleWebcamComponent,
    TabNordWebcamComponent,
    WebcamPistoiaComponent,
    WebcamFirenzeComponent,
    WebcamGrossetoComponent,
    WebcamSienaComponent,

    WebcamTeramoComponent,

    WebcamIsoleComponent,

    TabSudWebcamComponent,

    WebcamPisaComponent,
    WebcamArezzoComponent
  ],
  exports: []
})
export class WebCamModule {

  constructor() {
  }

}
