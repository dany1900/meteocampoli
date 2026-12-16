import { WEBCAM_V11_CALABRIA } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-calabria',
    templateUrl: './webcam-calabria.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-calabria.component.css']
})
export class WebcamCalabriaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Calabria Montagna - Meteo Campoli';
    this.description = 'Webcam della Calabria con filtri per provincia e altitudine.';
    this.keywords = 'webcam calabria, webcam montagna calabria, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/calabria';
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
    ...WEBCAM_V11_CALABRIA,
    {
      "id": "calabria-001",
      "luogo": "SAN GIOVANNI IN FIORE (CS)",
      "quota": 1089,
      "fonte": "www.silanet.com",
      "immagine": "https://images-webcams.windy.com/33/1294900733/current/full/1294900733.jpg",
      "windyId": "1294900733"
    },
    {
      "id": "calabria-002",
      "luogo": "APRIGLIANO (CS)",
      "quota": 725,
      "fonte": "meteocalabriacam",
      "immagine": "https://images-webcams.windy.com/13/1609800113/current/full/1609800113.jpg",
      "windyId": "1609800113"
    },
    {
      "id": "calabria-003",
      "luogo": "SPEZZANO DELLA SILA (CS)",
      "quota": 459,
      "fonte": "m.telemaconet.it",
      "immagine": "https://images-webcams.windy.com/97/1646056997/current/full/1646056997.jpg",
      "windyId": "1646056997"
    },
    {
      "id": "calabria-004",
      "luogo": "ALTOMONTE (CS)",
      "quota": 459,
      "fonte": "m.telemaconet.it",
      "immagine": "https://images-webcams.windy.com/02/1646294302/current/full/1646294302.jpg",
      "windyId": "1646294302"
    },
    {
      "id": "calabria-005",
      "luogo": "COSENZA (CS)",
      "quota": 298,
      "fonte": "m.telemaconet.it",
      "immagine": "https://images-webcams.windy.com/93/1642985393/current/full/1642985393.jpg",
      "windyId": "1642985393"
    },
    {
      "id": "calabria-006",
      "luogo": "TAVERNA - LOC PANTANE (CZ)",
      "quota": 1265,
      "fonte": "www.meteopresila.it",
      "immagine": "https://images-webcams.windy.com/89/1486364489/current/full/1486364489.jpg",
      "windyId": "1486364489"
    },
    {
      "id": "calabria-007",
      "luogo": "PETRONÀ (CZ)",
      "quota": 877,
      "fonte": "www.petronesinelmondo.webnode.it",
      "immagine": "https://images-webcams.windy.com/07/1251386007/current/full/1251386007.jpg",
      "windyId": "1251386007"
    }
  ];
}
