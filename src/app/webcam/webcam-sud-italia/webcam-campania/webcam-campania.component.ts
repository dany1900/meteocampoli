import { WEBCAM_V11_CAMPANIA } from '../../webcam-v11.data';
import { WEBCAM_V10_CAMPANIA } from '../../webcam-v10.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-campania',
    templateUrl: './webcam-campania.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-campania.component.css']
})
export class WebcamCampaniaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  // Webcam disattivate nel sorgente originale (non incluse nel conteggio):
  // AVELLINO (AV), 351 m, Windy 1550492988
  // PAGO VEIANO (BN), 585 m, https://www.campanialive.it/webcam/pagoveiano/pagoveiano.jpg
  // CERVINARA - VISTA MONTE TABURNO (1394) (BV nel sorgente), 320 m, https://www.campanialive.it/webcam/montetaburno/montetaburno.jpg


  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Campania Montagna - Meteo Campoli';
    this.description = 'Webcam della Campania con filtri per provincia e altitudine.';
    this.keywords = 'webcam campania, webcam montagna campania, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/campania';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_CAMPANIA,
    ...WEBCAM_V10_CAMPANIA,
    {
      "id": "campania-001",
      "luogo": "MONTE VALLATRONE (AV)",
      "quota": 1524,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montetavola/montevallatrone.jpg"
    },
    {
      "id": "campania-002",
      "luogo": "MONTE TAVOLA - PARTENIO - FAGGETA (AV)",
      "quota": 1500,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montetavola/monteparteniopostazione.jpg"
    },
    {
      "id": "campania-003",
      "luogo": "MERCOGLIANO - OSSERVATORIO DI MONTEVERGINE (AV)",
      "quota": 1477,
      "fonte": "www.campanialive.it",
      "immagine": "https://images-webcams.windy.com/90/1550494390/current/full/1550494390.jpg",
      "windyId": "1550494390"
    },
    {
      "id": "campania-004",
      "luogo": "MONTE VERGINE (AV)",
      "quota": 1280,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montevergine/montevergine.jpg"
    },
    {
      "id": "campania-005",
      "luogo": "MONTE PIZZONE (AV)",
      "quota": 1106,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/monteforte/pizzoneovest.jpg"
    },
    {"id": "campania-006", "luogo": "BAGNOLI IRPINO - LACENO (AV)", "quota": 1079, "fonte": "www.campanialive.it", "immagine": "https://www.campanialive.it/webcam/laceno/lacenoraiamagra.jpg", "windyId": "1651044265"},
    {
      "id": "campania-007",
      "luogo": "OSPEDALETTO D'ALPINOLO - VISTA PARTENIO (AV)",
      "quota": 1079,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/ospedaletto/ospedaletto.jpg"
    },
    {
      "id": "campania-008",
      "luogo": "MONTEFORTE IRPINO (AV)",
      "quota": 800,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/monteforte/monteforteirpino.jpg"
    },
    {
      "id": "campania-009",
      "luogo": "MONTAGUTO (AV)",
      "quota": 730,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montaguto/montaguto.jpg"
    },
    {
      "id": "campania-010",
      "luogo": "SUMMONTE (AV)",
      "quota": 720,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/summonte/summonte.jpg"
    },
    {
      "id": "campania-011",
      "luogo": "ARIANO IRPINO (AV)",
      "quota": 626,
      "fonte": "www.campanialive.it",
      "immagine": "https://images-webcams.windy.com/37/1378470737/current/full/1378470737.jpg",
      "windyId": "1378470737"
    },
    {
      "id": "campania-012",
      "luogo": "MONTELLA (AV)",
      "quota": 580,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montella/montella.jpg"
    },
    {
      "id": "campania-013",
      "luogo": "MERCOGLIANO - CENTRO STORICO (AV)",
      "quota": 550,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/mercogliano/paese/mercogliano.jpg"
    },
    {
      "id": "campania-014",
      "luogo": "MONTE TROCCHIO (AV)",
      "quota": 550,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/mercogliano/trocchio/cimatrocchio.jpg"
    },
    {
      "id": "campania-015",
      "luogo": "SAN SOSSIO (AV)",
      "quota": 545,
      "fonte": "www.autostrade.it",
      "immagine": "https://images-webcams.windy.com/99/1668236999/current/full/1668236999.jpg",
      "windyId": "1668236999"
    },
    {
      "id": "campania-016",
      "luogo": "PATERNOPOLI (AV)",
      "quota": 490,
      "fonte": "meteopaternopoli.altervista.org",
      "immagine": "https://images-webcams.windy.com/95/1549803895/current/full/1549803895.jpg",
      "windyId": "1549803895"
    },
    {
      "id": "campania-017",
      "luogo": "MONTE PARTENIO - OASI DI PANNARANO (BN)",
      "quota": 1185,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/pannarano/pannarano.jpg"
    },
    {
      "id": "campania-018",
      "luogo": "CAMPOLI DEL MONTE TABURNO (BN)",
      "quota": 432,
      "fonte": "www.campanialive.it",
      "immagine": "https://images-webcams.windy.com/12/1623669812/current/full/1623669812.jpg",
      "windyId": "1623669812"
    },
    {"id": "campania-019", "luogo": "SAN BARTOLOMEO IN GALDO (BN)", "quota": 607, "fonte": "meteo.sanbartolomeo.info", "immagine": "https://meteo.sanbartolomeo.info/webcam/cam.jpg", "windyId": "1544993958"},
    {
      "id": "campania-020",
      "luogo": "BENEVENTO (BN)",
      "quota": 117,
      "fonte": "www.sanniowebtv.it",
      "immagine": "https://images-webcams.windy.com/80/1661341280/current/full/1661341280.jpg",
      "windyId": "1661341280"
    },
    {"id": "campania-021", "luogo": "PADULA - PANORAMA DELLA VALLE DEL DIANO (SA)", "quota": 690, "fonte": "www.padulafoto.it", "immagine": "https://www.padulafoto.it/snap/webcam.php", "windyId": "1494437733"},
    {
      "id": "campania-022",
      "luogo": "ALBURNI (SA)",
      "quota": 410,
      "fonte": "meteoquadrivio.altervista.org",
      "immagine": "https://images-webcams.windy.com/90/1623531490/current/full/1623531490.jpg",
      "windyId": "1623531490"
    },
    {"id": "campania-023", "luogo": "ALTAVILLA SILENTINA (SA)", "quota": 309, "fonte": "content.meteobridge.com", "immagine": "https://content.meteobridge.com/cam/d9daa0c47fca2f92598b9029e95c55dd/camplus.jpg", "windyId": "1631623282"},
    {
      "id": "campania-024",
      "luogo": "NAPOLI - VISTA VESUVIO (NA)",
      "quota": 84,
      "fonte": "www.ariasana.org",
      "immagine": "https://images-webcams.windy.com/00/1423408800/current/full/1423408800.jpg",
      "windyId": "1423408800"
    },
    {
      "id": "campania-025",
      "luogo": "PIGNATARO MAGGIORE (CE)",
      "quota": 340,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/pignataromaggiore/pignataromaggiore.jpg"
    },
    {
      "id": "campania-026",
      "luogo": "MONDRAGONE (CE)",
      "quota": 10,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/mondragone/mondragonemare.jpg"
    }
  ];
}
