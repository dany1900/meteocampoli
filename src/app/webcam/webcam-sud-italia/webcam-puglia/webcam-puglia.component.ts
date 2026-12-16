import { WEBCAM_V11_PUGLIA } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-puglia',
    templateUrl: './webcam-puglia.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-puglia.component.css']
})
export class WebcamPugliaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Puglia Montagna - Meteo Campoli';
    this.description = 'Webcam della Puglia con filtri per provincia e altitudine.';
    this.keywords = 'webcam puglia, webcam montagna puglia, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/puglia';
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
    ...WEBCAM_V11_PUGLIA,
    {"id": "puglia-001", "luogo": "ALTAMURA (BA)", "quota": 467, "fonte": "www.meteoproject.it", "immagine": "https://www.meteoproject.it/ftp/webcam/altamura/altamura.jpg", "windyId": "1619072420"},
    {
      "id": "puglia-002",
      "luogo": "NOCI (BA)",
      "quota": 411,
      "fonte": "pugliawebcam.it",
      "immagine": "https://images-webcams.windy.com/92/1391514392/current/full/1391514392.jpg",
      "windyId": "1391514392"
    },
    {
      "id": "puglia-003",
      "luogo": "SANT' ERAMO IN COLLE (BA)",
      "quota": 384,
      "fonte": "www.meteoplanet.it",
      "immagine": "https://images-webcams.windy.com/78/1635093778/current/full/1635093778.jpg",
      "windyId": "1635093778"
    },
    {
      "id": "puglia-004",
      "luogo": "ACQUAVIVA DELLE FONTI (BA)",
      "quota": 303,
      "fonte": "www.meteoacquaviva.it",
      "immagine": "https://images-webcams.windy.com/99/1389105499/current/full/1389105499.jpg",
      "windyId": "1389105499"
    },
    {
      "id": "puglia-005",
      "luogo": "BARI - MOLA (BA)",
      "quota": 18,
      "fonte": "www.meteomola.com",
      "immagine": "https://images-webcams.windy.com/66/1425377566/current/full/1425377566.jpg",
      "windyId": "1425377566"
    },
    {
      "id": "puglia-006",
      "luogo": "LECCE (LE)",
      "quota": 50,
      "fonte": "www.ivancapirola.com",
      "immagine": "https://images-webcams.windy.com/68/1425650668/current/full/1425650668.jpg",
      "windyId": "1425650668"
    },
    {
      "id": "puglia-007",
      "luogo": "MARTINA FRANCA (TA)",
      "quota": 431,
      "fonte": "www.meteovalleditria.it",
      "immagine": "https://images-webcams.windy.com/15/1579682315/current/full/1579682315.jpg",
      "windyId": "1579682315"
    },
    {"id": "puglia-008", "luogo": "CRISPIANO (TA)", "quota": 243, "fonte": "meteo.bauline.it", "immagine": "https://meteo.bauline.it/webcam/crispiano-image.jpg", "windyId": "1578713059"},
    {
      "id": "puglia-009",
      "luogo": "MARUGGIO (TA)",
      "quota": 4,
      "fonte": "vedetta.org",
      "immagine": "https://images-webcams.windy.com/19/1650493719/current/full/1650493719.jpg",
      "windyId": "1650493719"
    },
    {
      "id": "puglia-010",
      "luogo": "OSTUNI (BR)",
      "quota": 218,
      "fonte": "www.meteovalleditria.it",
      "immagine": "https://images-webcams.windy.com/26/1579681626/current/full/1579681626.jpg",
      "windyId": "1579681626"
    },
    {"id": "puglia-011", "luogo": "FASANO (BR)", "quota": 111, "fonte": "stazioni.meteovalleditria.it", "immagine": "https://stazioni.meteovalleditria.it/fasanoind/webcam/2/watermark.php?img=webcam.jpg", "windyId": "1648822866"},
    {
      "id": "puglia-012",
      "luogo": "BRINDISI (BR)",
      "quota": 28,
      "fonte": "stazionemeteobrindisi.altervista.org",
      "immagine": "https://images-webcams.windy.com/30/1638890730/current/full/1638890730.jpg",
      "windyId": "1638890730"
    },
    {
      "id": "puglia-013",
      "luogo": "BARLETTA (BT)",
      "quota": 15,
      "fonte": "meteoborgovillabarletta.altervista.org",
      "immagine": "https://images-webcams.windy.com/52/1606918052/current/full/1606918052.jpg",
      "windyId": "1606918052"
    },
    {
      "id": "puglia-014",
      "luogo": "VIESTE (FG)",
      "quota": 32,
      "fonte": "vieste.it",
      "immagine": "https://vieste.it/foto/cam.jpg"
    },
    {
      "id": "puglia-015",
      "luogo": "LUCERA (FG)",
      "quota": 250,
      "fonte": "pugliawebcam.it",
      "immagine": "https://images-webcams.windy.com/50/1610179450/current/full/1610179450.jpg",
      "windyId": "1610179450"
    }
  ];
}
