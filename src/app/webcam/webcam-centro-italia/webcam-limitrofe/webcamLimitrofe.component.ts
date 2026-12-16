
import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SEOService } from '../../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-limitrofe',
    templateUrl: './webcamLimitrofe.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcamLimitrofe.component.css']
})
export class WebCamLimitrofeComponent implements OnInit {
  imageLoader = true;
  title = 'Webcam Valle di Comino - Frosinone - Meteo Campoli';
  description = 'Webcam della Valle di Comino e del centro Italia montano, con descrizione e altitudine. Focus sul Lazio e Abruzzo.';
  keywords = 'webcam, webcam limitrofe, webcam lazio, webcam pianura, webcam meteo campoli, webcam valle di comino, webcam atina, monte comino webcam, picinisco webcam';
  ogUrl = 'https://meteocampoli.altervista.org/webcam/limitrofe';
  ogImage = '';

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }
  ngOnInit(): void { this.utilityService.scrollToSpecifyPosition(); }
  indietro(): void { this.router.navigate([this.router.url.slice(0, this.router.url.lastIndexOf('/'))]); }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    {
      "id": "1",
      "luogo": "SAN DONATO VAL DI COMINO - STRADA REGIONALE 509 (FR)",
      "quota": 1400,
      "fonte": "windy.com",
      "windyId": "1793908062"
    },
    {
      "id": "2",
      "luogo": "SAN DONATO VAL DI COMINO - RIFUGIO (FR)",
      "quota": 1350,
      "fonte": "windy.com",
      "windyId": "1793910670"
    },
    {
      "id": "3",
      "luogo": "SAN DONATO VAL DI COMINO - PAESE (FR)",
      "quota": 728,
      "fonte": "windy.com",
      "windyId": "1744033633"
    },
    {
      "id": "4",
      "luogo": "SAN DONATO VAL DI COMINO - SUD OVEST (FR)",
      "quota": 640,
      "fonte": "windy.com",
      "windyId": "1758543237"
    },
    {
      "id": "5",
      "luogo": "SORA (FR)",
      "quota": 300,
      "fonte": "www.meteoliri.it",
      "immagine": "https://images-webcams.windy.com/61/1517151761/current/full/1517151761.jpg",
      "windyId": "1517151761"
    },
    {
      "id": "6",
      "luogo": "ISOLA DEL LIRI - VISTA MONTI ERNICI (FR)",
      "quota": 270,
      "fonte": "www.meteoliri.it",
      "immagine": "https://images-webcams.windy.com/94/1275214094/current/full/1275214094.jpg",
      "windyId": "1275214094"
    },
    {
      "id": "7",
      "luogo": "ISOLA DEL LIRI - SORA E MONTI MARSICANI (FR)",
      "quota": 290,
      "fonte": "www.meteoliri.it",
      "immagine": "https://images-webcams.windy.com/59/1275214259/current/full/1275214259.jpg",
      "windyId": "1275214259"
    },
    {
      "id": "8",
      "luogo": "ARPINO (FR)",
      "quota": 500,
      "fonte": "sre.altervista.org",
      "immagine": "https://sre.altervista.org/webcam/webcam.php"
    },
    {
      "id": "9",
      "luogo": "CASTELLIRI - VIA SELVA (FR)",
      "quota": 285,
      "fonte": "www.meteoliri.it",
      "immagine": "https://images-webcams.windy.com/76/1347722476/current/full/1347722476.jpg",
      "windyId": "1347722476"
    },
    {
      "id": "10",
      "luogo": "VALICO DI FORCA D ACERO (FR)",
      "quota": 1538,
      "fonte": "www.meteoregionelazio.it",
      "immagine": "https://www.meteoregionelazio.it/webcams/forca_acero/FI9900P_00626E9449B9/snap/webcam.php"
    },
    {
      "id": "11",
      "luogo": "FIUGGI (FR)",
      "quota": 747,
      "fonte": "www.meteoliri.it",
      "immagine": "https://www.meteoliri.it/davisFI/webcam.jpg"
    },
    {
      "id": "12",
      "luogo": "FROSINONE (FR)",
      "quota": 300,
      "fonte": "alatrimeteo.altervista.org",
      "immagine": "https://alatrimeteo.altervista.org/foscam/FoscamCamera_00626EECEA8F/snap/webcamlogo1.php"
    },
    {
      "id": "13",
      "luogo": "FERENTINO (FR)",
      "quota": 395,
      "fonte": "ferentinomet.it",
      "immagine": "https://www.meteoferentino.it/webcam/current.jpg"
    },
    {
      "id": "14",
      "luogo": "FILETTINO (FR)",
      "quota": 1063,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/cam.jpg"
    },
    {
      "id": "15",
      "luogo": "FILETTINO (FR)",
      "quota": 1063,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/piazza.jpg"
    },
    {
      "id": "16",
      "luogo": "COLLEPARDO - MONTI ERNICI (FR)",
      "quota": 586,
      "fonte": "www.meteocollepardomontiernici.it",
      "immagine": "https://www.meteocollepardomontiernici.it/webcam/FoscamCamera_00626EEDFFC3/snap/webcam.php"
    },
    {
      "id": "17",
      "luogo": "ALATRI (FR)",
      "quota": 320,
      "fonte": "webcams.ventusky.com",
      "immagine": "https://webcams.ventusky.com/data/38/934954238/hour/20261101_1100.jpg?1793532757",
      "storica": true
    },
    {
      "id": "18",
      "luogo": "TECCHIENA (FR)",
      "quota": 258,
      "fonte": "www.meteotecchiena.com",
      "immagine": "https://www.meteotecchiena.com/webcam/scatto/cam.jpg"
    },
    {
      "id": "19",
      "luogo": "PICO (FR)",
      "quota": 110,
      "fonte": "meteopiconline.altervista.org",
      "immagine": "https://meteopiconline.altervista.org/webcam8/webcam.php?"
    },
    {
      "id": "20",
      "luogo": "CERVARO (FR)",
      "quota": 70,
      "fonte": "www.meteoproject.it",
      "immagine": "https://www.meteoproject.it/ftp/webcam/cervaro/cervaro.jpg"
    },
    {
      "id": "21",
      "luogo": "ROCCASECCA (FR)",
      "quota": 70,
      "fonte": "www.meteoliri.it",
      "immagine": "https://www.meteoliri.it/stazione1/webcamRO.php"
    },
    {
      "id": "22",
      "luogo": "PONTECORVO (FR)",
      "quota": 97,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/43/1609104243/current/full/1609104243.jpg",
      "windyId": "1609104243"
    }
  ];
}
