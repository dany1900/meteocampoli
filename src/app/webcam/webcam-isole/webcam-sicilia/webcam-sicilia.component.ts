
import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-sicilia',
    templateUrl: './webcam-sicilia.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-sicilia.component.css']
})
export class WebcamSiciliaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = [
    {
      "id": "sicilia-001",
      "luogo": "ETNA - CRATERI SOMMINALI (CT)",
      "quota": 2505,
      "fonte": "www.neveitalia.it",
      "immagine": "https://www.neveitalia.it/cache/mod/Webcam/500/490.jpg"
    },
    {
      "id": "sicilia-002",
      "luogo": "ETNA - PIAZZALE RIFUGIO PAZIENZA (CT)",
      "quota": 1910,
      "fonte": "www.skylinewebcams.com",
      "immagine": "https://weather-cams.visioray.com/snap/1376.jpg"
    },
    {
      "id": "sicilia-003",
      "luogo": "FORNAZZO - MILO (CT)",
      "quota": 824,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=73&1675115777"
    },
    {
      "id": "sicilia-004",
      "luogo": "RANDAZZO (CT)",
      "quota": 765,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=26&1675115777"
    },
    {
      "id": "sicilia-005",
      "luogo": "ZAFFERANA ETNEA (CT)",
      "quota": 580,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=98&1675115777"
    },
    {
      "id": "sicilia-006",
      "luogo": "VILLA MIRADOR (CT)",
      "quota": 570,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=71&1675115777"
    },
    {
      "id": "sicilia-007",
      "luogo": "PIANO BATTAGLIA - PARCO DELLE MADONIE (PA)",
      "quota": 1570,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=67&1663166243"
    },
    {
      "id": "sicilia-008",
      "luogo": "MONTAGNA LONGA (PA)",
      "quota": 975,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=68&1663166243"
    },
    {
      "id": "sicilia-009",
      "luogo": "PIZZO PANALFO (PA)",
      "quota": 750,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=76&1663166243"
    },
    {
      "id": "sicilia-010",
      "luogo": "COLLINE DI ALIA (PA)",
      "quota": 700,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=13&1663166243"
    },
    {
      "id": "sicilia-011",
      "luogo": "CIMINNA (PA)",
      "quota": 600,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=6&1663166243"
    },
    {
      "id": "sicilia-012",
      "luogo": "BAUCINA (PA)",
      "quota": 591,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=99&1676051407"
    },
    {
      "id": "sicilia-013",
      "luogo": "MARINEO (PA)",
      "quota": 500,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=17&1675116435"
    },
    {
      "id": "sicilia-014",
      "luogo": "CACCAMO (PA)",
      "quota": 500,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=83&1676051407"
    },
    {
      "id": "sicilia-015",
      "luogo": "MONTE PELLEGRINO (PA)",
      "quota": 450,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=10&1663166243"
    },
    {
      "id": "sicilia-016",
      "luogo": "TROINA (EN)",
      "quota": 1121,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=12&1675114738"
    },
    {
      "id": "sicilia-017",
      "luogo": "AGIRA EST (EN)",
      "quota": 750,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/42/1630295342/current/full/1630295342.jpg",
      "windyId": "1630295342"
    },
    {
      "id": "sicilia-018",
      "luogo": "PIAZZA ARMERINA (EN)",
      "quota": 729,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=96&1675114830"
    },
    {
      "id": "sicilia-019",
      "luogo": "CALTABELOTTA (AG)",
      "quota": 950,
      "fonte": "www.caltabellottameteo.com",
      "immagine": "https://www.caltabellottameteo.com/Resources/WebCam.jpg"
    },
    {
      "id": "sicilia-020",
      "luogo": "CAMMARATA (AG)",
      "quota": 883,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/56/1402750956/current/full/1402750956.jpg",
      "windyId": "1402750956"
    },
    {
      "id": "sicilia-021",
      "luogo": "SANTO STEFANO QUISQUINA (AG)",
      "quota": 732,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=39&1675115727"
    },
    {
      "id": "sicilia-022",
      "luogo": "MONTI NEBRODI - CASARO' (ME)",
      "quota": 1500,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=56&1675116587"
    },
    {
      "id": "sicilia-023",
      "luogo": "FLORESTA (ME)",
      "quota": 1275,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=65&1675116587"
    },
    {
      "id": "sicilia-024",
      "luogo": "S. DOMENICA VITTORIA (ME)",
      "quota": 1027,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=15&1675116587"
    },
    {
      "id": "sicilia-025",
      "luogo": "BRAIDI - MONTALBANO ELICONA (ME)",
      "quota": 572,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=59&1675116587"
    },
    {
      "id": "sicilia-026",
      "luogo": "BASICO' - MONTI NEBRODI (ME)",
      "quota": 550,
      "fonte": "www.weathersicily.it",
      "immagine": "https://www.weathersicily.it/Services/Webcam/getImageLow.php?id=29&1675116587"
    }
  ];

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Sicilia Montagna - Meteo Campoli';
    this.description = 'Webcam della Sicilia con filtri per provincia e altitudine.';
    this.keywords = 'webcam sicilia, webcam montagna sicilia, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/sicilia';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
  }
}
