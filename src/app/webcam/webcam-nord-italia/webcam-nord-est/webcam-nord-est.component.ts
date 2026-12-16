import { WEBCAM_V11_EST } from '../../webcam-v11.data';
import { WEBCAM_V10_EST } from '../../webcam-v10.data';
import { WEBCAM_V9_EST } from '../webcam-v9.data';
import { WEBCAM_V8_EST } from '../webcam-v8.data';
import { WEBCAM_V7_EST } from '../webcam-v7.data';
import { WEBCAM_VENETO_V4 } from '../webcam-veneto-v4.data';
import { WEBCAM_FRIULI } from '../webcam-friuli.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-nord-est',
    templateUrl: './webcam-nord-est.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-nord-est.component.css']
})
export class WebcamNordEstComponent {
  readonly webcam = archivioAggregabile();
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_EST,
    ...WEBCAM_V10_EST,
    ...WEBCAM_V7_EST,
    ...WEBCAM_V8_EST,
    ...WEBCAM_V9_EST,
    ...WEBCAM_VENETO_V4,

    ...WEBCAM_FRIULI,
    {
      id: "nord-001",
      luogo: "VAL MARTELLO - GHIACCIAI DEL CEVEDALE (BZ)",
      quota: 3300,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/langenferner/current/400.jpg?1673010052"
    },
    {
      id: "nord-002",
      luogo: "RIFUGIO BICCHIERE - VAL RIDANNA (BZ)",
      quota: 3195,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/becherhaus/current/400.jpg?1673009960"
    },
    {
      id: "nord-003",
      luogo: "GHIACCIAIO DI FONTANA BIANCA - VAL D ULTIMO (BZ)",
      quota: 2955,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/weissbrunnferner/current/400.jpg?1673010020"
    },
    {
      id: "nord-004",
      luogo: "PIZ CHAVALTSCH (BZ)",
      quota: 2763,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/chavalatsch/current/400.jpg?1673010009"
    },
    {
      id: "nord-005",
      luogo: "PASSO DELLO STELVIO (BZ)",
      quota: 2700,
      fonte: "www.nordestmeteo.it",
      immagine: "https://jpeg.popso.it/webcam/webcam_online/stelviolive_04.jpg"
    },
    {
      id: "nord-006",
      luogo: "TRE CIME DI LAVAREDO - SESTO (BZ)",
      quota: 2438,
      fonte: "api.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/rifugiolocatelli-tre-cime-lavaredo/image.jpg"
    },
    {
      id: "nord-007",
      luogo: "PLAN DE CORONES (BZ)",
      quota: 2275,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/kronplatz/current/400.jpg?1673010001"
    },
    {
      id: "nord-008",
      luogo: "PASSO GARDENA (BZ)",
      quota: 2122,
      fonte: "www.altabadia.org",
      immagine: "https://wtvhspt.feratel.com/hotspot/37/6322/1.jpeg?design=v3"
    },
    {
      id: "nord-009",
      luogo: "VALLE DI TRAFOI - GHIACCIAI ORTLES (BZ)",
      quota: 2090,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/trafoi/current/400.jpg?1673010297895"
    },
    {
      id: "nord-010",
      luogo: "SAN CASSIANO (BZ)",
      quota: 1530,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/st-kassian/current/400.jpg?1673010896868"
    },
    {
      id: "nord-011",
      luogo: "MONGUELFO TESIDO (BZ)",
      quota: 1320,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/taisten/current/400.jpg?1673009998"
    },
    {
      id: "nord-012",
      luogo: "DOBBIACO - LAGO DI DOBBIACO (BZ)",
      quota: 1259,
      fonte: "altapusteria.it-wms.com",
      immagine: "https://altapusteria.it-wms.com/huge_current29.jpg"
    },
    {
      id: "nord-013",
      luogo: "SAN CANDIDO (BZ)",
      quota: 1200,
      fonte: "altapusteria.it-wms.com",
      immagine: "https://altapusteria.it-wms.com/big_panorama5.jpg"
    },
    {
      id: "nord-014",
      luogo: "MERANO (BZ)",
      quota: 780,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/meran/current/400.jpg?1673010005"
    },
    {
      id: "nord-015",
      luogo: "APPIANO (BZ)",
      quota: 620,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/eppan-berg/current/400.jpg?1673009996"
    },
    {
      id: "nord-016",
      luogo: "RIFUGIO LAGAZUOI - VISTA TOFANA (BL)",
      quota: 2690,
      fonte: "www.montagnaitalia.it",
      immagine: "https://www.montagnaitalia.it/webcam/original/TofanaRozes.jpg?61dd34a3-b67f-49ec-9e00-ece7082d360b"
    },
    {
      id: "nord-017",
      luogo: "PISTA TONDI DI FALORIA (BL)",
      quota: 2120,
      fonte: "webcam.faloriacristallo.it",
      immagine: "https://webcam.faloriacristallo.it/img/rfaloria.jpg?3764c398-a4c0-469a-bc69-7fad3c3d8efb"
    },
    {
      id: "nord-018",
      luogo: "RIFUGIO GALASSI (BL)",
      quota: 2018,
      fonte: "www.meteoproject.it",
      immagine: "http://www.meteoproject.it/ftp/webcam/rifugiogalassi/rifugiogalassi.jpg"
    },
    {
      id: "nord-019",
      luogo: "BORCA DI CADORE (BL)",
      quota: 1834,
      fonte: "www.dolomitiwebcam.com",
      immagine: "https://www.rifuginrete.com/rifugio/carestiato/webcam/cam.jpg"
    },
    {
      id: "nord-020",
      luogo: "MONTE AGUDO (BL)",
      quota: 1573,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monte-agudo-auronzo-di-cadore/image.jpg"
    },
    {
      id: "nord-021",
      luogo: "CORTINA D AMPEZZO (BL)",
      quota: 1224,
      fonte: "www.montagnaitalia.it",
      immagine: "https://www.montagnaitalia.it/webcam/original/cortina.jpg"
    },
    {
      id: "nord-022",
      luogo: "GHIACCIAIO PRESENA (TN)",
      quota: 2756,
      fonte: "www.pontedilegnotonale.com",
      immagine: "https://real.adamelloski.com:8100/Jpeg/0?authToken=23f6de9e-82a8-4c85-95cf-8b9b8aed6090&1673012156056"
    },
    {
      id: "nord-023",
      luogo: "MADONNA DI CAMPIGLIO (TN)",
      quota: 2500,
      fonte: "www.campiglio.it",
      immagine: "https://www.ski.it/files/getbyid/4733.jpg"
    },
    {
      id: "nord-024",
      luogo: "SASSOLUNGO (TN)",
      quota: 2413,
      fonte: "panodata.panomax.com",
      immagine: "https://panodata.panomax.com/cams/1343/sassolungo_e_sella.jpg"
    },
    {
      id: "nord-025",
      luogo: "CORTINA D AMPEZZO - CINQUE TORRI (BL)",
      quota: 2092,
      fonte: "www.dolomitisuperski.com",
      immagine: "https://live-image.panomax.com/cams/2883/5torri.jpg?69fb4d30-50a8-4b08-aa75-d472ef6480cb"
    },
    {
      id: "nord-026",
      luogo: "CANAZEI (TN)",
      quota: 1520,
      fonte: "www.dolomitiwebcam.com",
      immagine: "https://www.dolomitiwebcam.com/penia/mega.jpg"
    }
  ];
}
