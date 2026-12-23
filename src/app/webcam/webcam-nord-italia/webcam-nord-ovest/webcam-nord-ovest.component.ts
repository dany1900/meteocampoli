import { WEBCAM_V11_OVEST } from '../../webcam-v11.data';
import { WEBCAM_V10_OVEST } from '../../webcam-v10.data';
import { WEBCAM_V9_OVEST } from '../webcam-v9.data';
import { WEBCAM_V8_OVEST } from '../webcam-v8.data';
import { WEBCAM_V7_OVEST } from '../webcam-v7.data';
import { WEBCAM_LOMBARDIA_V4 } from '../webcam-lombardia-v4.data';
import { WEBCAM_LIGURIA_LOMBARDIA } from '../webcam-liguria-lombardia.data';
import { WEBCAM_PIEMONTE } from '../webcam-piemonte.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-nord-ovest',
    templateUrl: './webcam-nord-ovest.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-nord-ovest.component.css']
})
export class WebcamNordOvestComponent {
  readonly webcam = archivioAggregabile();
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_OVEST,
    ...WEBCAM_V10_OVEST,
    ...WEBCAM_V7_OVEST,
    ...WEBCAM_V8_OVEST,
    ...WEBCAM_V9_OVEST,
    ...WEBCAM_LOMBARDIA_V4,

    ...WEBCAM_PIEMONTE,
    // MC V838: Lakeview; quota indicativa del resort, non della telecamera.
    {"id": "mc-v838-cannobio-lakeview", "luogo": "CANNOBIO - LAGO MAGGIORE (VB)", "quota": 230, "fonte": "lakeview.eu", "sourcePage": "https://lakeview.eu/it/webcam-cannobio/", "immagine": "https://lakeview.eu/Webcam/webcam.jpg"},
    ...WEBCAM_LIGURIA_LOMBARDIA,
    {
      id: "nord-027",
      luogo: "PASSO DEL TONALE (BS)",
      quota: 1884,
      fonte: "www.neveitalia.it",
      immagine: "https://real.adamelloski.com/adamelloski/tonale.jpg"
    },
    {
      id: "nord-028",
      luogo: "MONTE BIANCO - PUNTA HELBRONNER (AO)",
      quota: 3462,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_courma2.jpg"
    },
    {
      id: "nord-029",
      luogo: "ALAGNA - PASSO SALATI (VC)",
      quota: 2971,
      fonte: "www.visitmonterosa.com",
      immagine: "https://www.visitmonterosa.com/phpwebcam/webcam.php?wid=2&ext=.jpg"
    },
    {
      id: "nord-030",
      luogo: "CERVINIA - PLAN MAISON (AO)",
      quota: 2550, // quota indicativa della località
      fonte: "www.cervinia.it",
      immagine: "https://cervinia-api.devtherocks.it/api/webcam/CEWC_AREA_PLANMAISON.jpg"
    },
    {
      id: "nord-031",
      luogo: "VALTOURNENCHE - SALETTE (AO)",
      quota: 2245,
      fonte: "www.cervinia.it",
      immagine: "https://cervinia-api.devtherocks.it/api/webcam/CBWC_AREA_SALETTE.jpg"
    },
    {
      id: "nord-032",
      luogo: "LA THUILE - LES SOUCHES (AO)",
      quota: 2200,
      fonte: "www.meteosystem.com",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_lathuile.jpg"
    },
    {
      id: "nord-033",
      luogo: "PASSO PICCOLO SAN BERNARDO - LA THUILE (AO)",
      quota: 2188,
      fonte: "www.meteolathuile.com",
      immagine: "https://www.meteolathuile.com/montebianco.jpg"
    },
    {
      id: "nord-034",
      luogo: "CERVINIA (AO)",
      quota: 2120,
      fonte: "www.meteosystem.com",
      immagine: "https://www.meteosystem.com/webcam/cervinia/cervinia.jpg"
    },
    {
      id: "nord-035",
      luogo: "CHAMOIS - LAGO DI LOD (AO)",
      quota: 2018,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_chamois.jpg"
    },
    {
      id: "nord-036",
      luogo: "CHAMPOLUC - VEDUTA DAL CREST (AO)",
      quota: 1935,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_champoluc.jpg"
    },
    {
      id: "nord-037",
      luogo: "COURMAYEUR (AO)",
      quota: 1704,
      fonte: "www.meteosystem.com",
      immagine: "https://www.courmayeur-montblanc.com/themes/funivie/img/webcam/meteoeye04.jpg"
    },
    {
      id: "nord-038",
      luogo: "SAINT RHEMY - CREVACOL (AO)",
      quota: 1632,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_crevacol.jpg"
    },
    {
      id: "nord-039",
      luogo: "COGNE - CATENA GRAN PARADISO (AO)",
      quota: 1544,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_cogne.jpg"
    },
    {
      id: "nord-040",
      luogo: "BRUSSON (AO)",
      quota: 1300,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_brusson.jpg"
    },
    {
      id: "nord-041",
      luogo: "PASSO GAVIA - VALFURVA (SO)",
      quota: 2560,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/passogavia-rifugio-berni/image.jpg"
    },
    {
      id: "nord-042",
      luogo: "MONTE VAGO (SO)",
      quota: 1910,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/montevago/livigno.jpg"
    },
    {
      id: "nord-043",
      luogo: "LIVIGNO (SO)",
      quota: 1800,
      fonte: "www.parkchaletvillage.com",
      immagine: "https://www.parkchaletvillage.com/webcam/WebCam02.jpg"
    },
    {
      id: "nord-044",
      luogo: "MADESIMO (SO)",
      quota: 1534,
      fonte: "www.weathercam.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/madesimo/madesimo.jpg"
    },
    {
      id: "nord-045",
      luogo: "BORMIO (SO)",
      quota: 1225,
      fonte: "www.webcam.valtline.it",
      immagine: "https://www.webcam.valtline.it/bormio.jpg"
    },
    {
      id: "nord-046",
      luogo: "OSSERVATORIO REGINA MARGHERITA - MONTE ROSA (VC)",
      quota: 4556,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-capanna-regina-margherita/image.jpg"
    },
    {
      id: "nord-047",
      luogo: "CAPANNA GNIFFETTI - MONTE ROSA (VC)",
      quota: 3647,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-capanna-gnifetti-nord/image.jpg"
    },
    {
      id: "nord-048",
      luogo: "RIFUGIO MANTOVA - MONTE ROSA (VC)",
      quota: 3498,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-rifugio-mantova/image.jpg"
    },
    {
      id: "nord-049",
      luogo: "RIFUGIO PASTORE - MONTE ROSA (VC)",
      quota: 1575,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-rifugio-pastore/image.jpg"
    },
    {
      id: "nord-050",
      luogo: "BARDONECCHIA (TO)",
      quota: 1312,
      fonte: "www.meteosystem.com",
      immagine: "https://www.trinum.com/ibox/ftpcam/bardonecchia_melezet.jpg"
    },
    {
      id: "nord-051",
      luogo: "LIVIGNO - LAGO (SO)",
      quota: 1312,
      fonte: "www.meteosystem.com",
      immagine: "https://www.meteosystem.com/webcam/lagolivigno/livigno.jpg"
    },
    {
      id: "nord-052",
      luogo: "MONTE MUSINE (TO)",
      quota: 1150,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/caselette/musine.jpg"
    },
    {
      id: "nord-053",
      luogo: "LIMONE - RISERVA BIANCA (CN)",
      quota: 590,
      fonte: "www.lovevda.it",
      immagine: "https://webcam.riservabianca.it/T5/"
    },
    {
      id: "nord-054",
      luogo: "FALCHETTO BRUNATE - LAGO DI COMO (CO)",
      quota: 1534,
      fonte: "www.weathercam.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/falchetto/falchetto.jpg"
    },
    {
      id: "nord-055",
      luogo: "MONTE PENICE (PV)",
      quota: 1430,
      fonte: "www.linkradio.it",
      immagine: "https://www.linkradio.it/WEBCAM/PENICE/penice.jpg"
    }
  ];
}
