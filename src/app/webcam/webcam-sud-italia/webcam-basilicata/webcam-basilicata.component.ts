import { WEBCAM_V11_BASILICATA } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-basilicata',
    templateUrl: './webcam-basilicata.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-basilicata.component.css']
})
export class WebcamBasilicataComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Basilicata Montagna - Meteo Campoli';
    this.description = 'Webcam della Basilicata con filtri per provincia e altitudine.';
    this.keywords = 'webcam basilicata, webcam montagna basilicata, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/basilicata';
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
    ...WEBCAM_V11_BASILICATA,
    {
      "id": "basilicata-001",
      "luogo": "MONTE SIRINO (PZ)",
      "quota": 2050,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montagna/sirino/sirino.jpg"
    },
    {
      "id": "basilicata-002",
      "luogo": "MONTE PAPA (PZ)",
      "quota": 1890,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montagna/sirino/sirinomontepapa.jpg"
    },
    {
      "id": "basilicata-003",
      "luogo": "LAGONEGRO (PZ)",
      "quota": 1659,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/49/1642144849/current/full/1642144849.jpg",
      "windyId": "1642144849"
    },
    {
      "id": "basilicata-004",
      "luogo": "LAGONEGRO - LAGO LAUDEMIO (PZ)",
      "quota": 1563,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/31/1640249931/current/full/1640249931.jpg",
      "windyId": "1640249931"
    },
    {
      "id": "basilicata-005",
      "luogo": "LATRONICO (PZ)",
      "quota": 1443,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/31/1642145231/current/full/1642145231.jpg",
      "windyId": "1642145231"
    },
    {
      "id": "basilicata-006",
      "luogo": "LAURIA (PZ)",
      "quota": 1413,
      "fonte": "meteosirino.altervista.org",
      "immagine": "https://images-webcams.windy.com/44/1639082444/current/full/1639082444.jpg",
      "windyId": "1639082444"
    },
    {
      "id": "basilicata-007",
      "luogo": "CASTELSARACENO (PZ)",
      "quota": 1255,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/54/1642143754/current/full/1642143754.jpg",
      "windyId": "1642143754"
    },
    {
      "id": "basilicata-008",
      "luogo": "MARSICOVETERE (PZ)",
      "quota": 1016,
      "fonte": "www.pergolameteo.it",
      "immagine": "https://images-webcams.windy.com/09/1644083109/current/full/1644083109.jpg",
      "windyId": "1644083109"
    },
    {
      "id": "basilicata-009",
      "luogo": "PIGNOLA (PZ)",
      "quota": 926,
      "fonte": "pignolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/14/1605616014/current/full/1605616014.jpg",
      "windyId": "1605616014"
    },
    {
      "id": "basilicata-010",
      "luogo": "PERGOLA (PZ)",
      "quota": 888,
      "fonte": "www.pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/16/1494613416/current/full/1494613416.jpg",
      "windyId": "1494613416"
    },
    {
      "id": "basilicata-011",
      "luogo": "MOLITERNO (PZ)",
      "quota": 864,
      "fonte": "www.pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/55/1642519055/current/full/1642519055.jpg",
      "windyId": "1642519055"
    },
    {
      "id": "basilicata-012",
      "luogo": "CASTELMEZZANO (PZ)",
      "quota": 812,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/70/1638786670/current/full/1638786670.jpg",
      "windyId": "1638786670"
    },
    {
      "id": "basilicata-013",
      "luogo": "FORENZA (PZ)",
      "quota": 806,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/01/1383615001/current/full/1383615001.jpg",
      "windyId": "1383615001"
    },
    {
      "id": "basilicata-014",
      "luogo": "CHIAROMONTE (PZ)",
      "quota": 760,
      "fonte": "www.stigliano.net",
      "immagine": "https://images-webcams.windy.com/50/1638786550/current/full/1638786550.jpg",
      "windyId": "1638786550"
    },
    {
      "id": "basilicata-015",
      "luogo": "MARSICO NUOVO (PZ)",
      "quota": 738,
      "fonte": "www.comune.marsiconuovo.pz",
      "immagine": "https://images-webcams.windy.com/61/1635723661/current/full/1635723661.jpg",
      "windyId": "1635723661"
    },
    {
      "id": "basilicata-016",
      "luogo": "OPPIDO LUCANO (PZ)",
      "quota": 716,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/29/1495374629/current/full/1495374629.jpg",
      "windyId": "1495374629"
    },
    {
      "id": "basilicata-017",
      "luogo": "BELLA (PZ)",
      "quota": 676,
      "fonte": "www.associazionefilemone.it",
      "immagine": "https://images-webcams.windy.com/79/1660131479/current/full/1660131479.jpg",
      "windyId": "1660131479"
    },
    {"id": "basilicata-018", "luogo": "RIONERO IN VULTURE (PZ)", "quota": 656, "fonte": "www.meteorionero.it", "immagine": "https://www.meteorionero.it/webcam/webcam.jpg", "windyId": "1614327828"},
    {
      "id": "basilicata-019",
      "luogo": "CALVERA (PZ)",
      "quota": 603,
      "fonte": "pergolameteo.altervista.org",
      "immagine": "https://images-webcams.windy.com/07/1647427907/current/full/1647427907.jpg",
      "windyId": "1647427907"
    },
    {"id": "basilicata-020", "luogo": "TRAMUTOLA (PZ)", "quota": 583, "fonte": "www.pergolameteo.it", "immagine": "https://www.pergolameteo.it/joomla/tramutola/FI9805W_00626E61FEE4/snap/webcam.php", "windyId": "1642143540"},
    {
      "id": "basilicata-021",
      "luogo": "MELFI - VISTA SUD - MONTE VULTURE (PZ)",
      "quota": 483,
      "fonte": "www.meteolucania.it",
      "immagine": "https://images-webcams.windy.com/05/1424281105/current/full/1424281105.jpg",
      "windyId": "1424281105"
    },
    {"id": "basilicata-022", "luogo": "VENOSA (PZ)", "quota": 415, "fonte": "www.omlmeteo.it", "immagine": "https://www.omlmeteo.it/webcamvenosa/FoscamCamera_00626EEE3FC2/snap/webcam.php", "windyId": "1581882537"},
    {
      "id": "basilicata-023",
      "luogo": "STIGLIANO (MT)",
      "quota": 910,
      "fonte": "www.stigliano.net",
      "immagine": "https://images-webcams.windy.com/26/1647515126/current/full/1647515126.jpg",
      "windyId": "1647515126"
    },
    {
      "id": "basilicata-024",
      "luogo": "GRASSANO (MT)",
      "quota": 518,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/73/1413459673/current/full/1413459673.jpg",
      "windyId": "1413459673"
    }
  ];
}
