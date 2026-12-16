import { WEBCAM_V11_SICILIA } from '../../webcam-v11.data';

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

  readonly webcam = archivioAggregabile();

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

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_SICILIA,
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
    {"id": "sicilia-003", "luogo": "MILO - ETNA EST (CT)", "quota": 824, "fonte": "vedetta.org", "immagine": "https://vedetta.org/image-client/vulcano-etna-est/image.jpg"},
    
    
    
    
    
    
    
    
    
    
    
    
    
    {
      "id": "sicilia-017",
      "luogo": "AGIRA EST (EN)",
      "quota": 750,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/42/1630295342/current/full/1630295342.jpg",
      "windyId": "1630295342"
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
    }
  ];
}
