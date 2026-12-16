import { WEBCAM_V11_SARDEGNA } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-sardegna',
    templateUrl: './webcam-sardegna.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-sardegna.component.css']
})
export class WebcamSardegnaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Sardegna Montagna - Meteo Campoli';
    this.description = 'Webcam della Sardegna con filtri per provincia e altitudine.';
    this.keywords = 'webcam sardegna, webcam montagna sardegna, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/sardegna';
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
    ...WEBCAM_V11_SARDEGNA,
    {
      "id": "sardegna-001",
      "luogo": "BRUNCU SPINA - IMPIANTI DI RISALITA (NU)",
      "quota": 1570,
      "fonte": "prohu.altervista.org",
      "immagine": "https://prohu.altervista.org/bruncuspina/bruncuspina.php?1584266857"
    },
    {
      "id": "sardegna-002",
      "luogo": "SEPARADORGIU (NU)",
      "quota": 1440,
      "fonte": "prohu.altervista.org",
      "immagine": "https://prohu.altervista.org/FI9900P_00626E85DA19/snap/lellei.php"
    },
    {
      "id": "sardegna-003",
      "luogo": "SU FILARIU - VISTA BRUNCU SPINA (1829 MT) (NU)",
      "quota": 1370,
      "fonte": "prohu.altervista.org",
      "immagine": "https://prohu.altervista.org/FI9900P_00626E931911/snap/sufilariu.php?1584266857"
    },
    {
      "id": "sardegna-004",
      "luogo": "PASSO TASCUSI (NU)",
      "quota": 1245,
      "fonte": "prohu.altervista.org",
      "immagine": "http://prohu.altervista.org/FI9900P_00626E9239F5/snap/Tascusi.php"
    },
    {
      "id": "sardegna-005",
      "luogo": "PASSO GENNA SILANA (NU)",
      "quota": 1017,
      "fonte": "www.meteosilana.it",
      "immagine": "https://www.meteosilana.it/FI9901EP_00626EA2EF15/snap/silana.php"
    },
    {"id": "sardegna-006", "luogo": "FONNI - VISTA MONTE SPADA (NU)", "quota": 1000, "fonte": "prohu.altervista.org", "immagine": "https://prohu.altervista.org/fonni/fonni.php"},
    {
      "id": "sardegna-007",
      "luogo": "OLLOLAI (NU)",
      "quota": 960,
      "fonte": "www.ollolaimeteo.it",
      "immagine": "https://www.ollolaimeteo.it/FI9900P_00626EA285F1/snap/ollolai.php"
    },
    {
      "id": "sardegna-008",
      "luogo": "DESULO (NU)",
      "quota": 945,
      "fonte": "www.sardegna-clima.it",
      "immagine": "https://www.sardegna-clima.it/desulo/FI9900P_00626E85D87B/snap/desulo.php"
    },
    {"id": "sardegna-009", "luogo": "TONARA (NU)", "quota": 910, "fonte": "www.tonarameteo.it", "immagine": "https://www.tonarameteo.it/m1/grande.jpg"},
    {
      "id": "sardegna-010",
      "luogo": "ARITZO (NU)",
      "quota": 820,
      "fonte": "www.webcamsardinia.com",
      "immagine": "https://www.webcamsardinia.com/aritzo/webcam.php"
    },
    {
      "id": "sardegna-011",
      "luogo": "GAVOI (NU)",
      "quota": 740,
      "fonte": "prohu.altervista.org",
      "immagine": "https://prohu.altervista.org/FI9900P_00626EA7D7F6/snap/Gavoi_cam.php"
    },
    {
      "id": "sardegna-012",
      "luogo": "OSIDDA - ALTOPIANO BITTI (NU)",
      "quota": 670,
      "fonte": "www.webcamsardinia.com",
      "immagine": "https://www.webcamsardinia.com/osidda/webcam.php"
    },
    {
      "id": "sardegna-013",
      "luogo": "BARI SARDO (NU)",
      "quota": 98,
      "fonte": "camstreamer.com",
      "streamUrl": "https://camstreamer.com/embed/cd6231727f9fb51/S-13899?rel=0"
    },
    {"id": "sardegna-014", "luogo": "ILLORAI - VISTA SUD (SS)", "quota": 860, "fonte": "www.meteoillorai.it", "immagine": "https://www.meteoillorai.it/FI9901EP_00626E93F69C/snap/illorais.php"},
    {
      "id": "sardegna-015",
      "luogo": "NULE (SS)",
      "quota": 650,
      "fonte": "www.webcamsardinia.com",
      "immagine": "https://www.webcamsardinia.com/nule/webcam.php"
    },
    {
      "id": "sardegna-016",
      "luogo": "OSILO (SS)",
      "quota": 620,
      "fonte": "www.osilometeo.it",
      "immagine": "https://www.osilometeo.it/FI9900EP_00626ED82036/snap/osilo.php"
    },
    {
      "id": "sardegna-017",
      "luogo": "PEDRA BIANCA (SS)",
      "quota": 620,
      "fonte": "www.padrumeteo.it",
      "immagine": "https://www.padrumeteo.it/pedrabianca.jpg"
    },
    {
      "id": "sardegna-018",
      "luogo": "MONTE LUSEI (SU)",
      "quota": 1116,
      "fonte": "www.seuimeteo.it",
      "immagine": "https://www.seuimeteo.it/lusei.jpg"
    },
    {
      "id": "sardegna-019",
      "luogo": "SEUI (SU)",
      "quota": 820,
      "fonte": "www.seuimeteo.it",
      "immagine": "https://www.seuimeteo.it/cuccaioni.jpg"
    },
    {
      "id": "sardegna-020",
      "luogo": "SADALI (SU)",
      "quota": 740,
      "fonte": "www.webcamsardinia.com",
      "immagine": "https://www.webcamsardinia.com/sadali/webcam.php"
    },
    {
      "id": "sardegna-021",
      "luogo": "PRANU SANGUNI (SU)",
      "quota": 656,
      "fonte": "www.gerreimeteo.it",
      "immagine": "https://www.gerreimeteo.it/FI9901EP_00626EA78DB6/snap/sanguni.php"
    },
    {"id": "sardegna-022", "luogo": "SERRI - VISTA SE (SU)", "quota": 640, "fonte": "www.meteoserri.it", "immagine": "https://www.meteoserri.it/FI9901EP_00626EA2EDC2/snap/serri.php"},
    {
      "id": "sardegna-023",
      "luogo": "SILIUS (CA)",
      "quota": 585,
      "fonte": "www.gerreimeteo.it",
      "immagine": "https://www.gerreimeteo.it/silius.jpg"
    },
    {
      "id": "sardegna-024",
      "luogo": "SESTU - CORTEXANDRA (CA)",
      "quota": 50,
      "fonte": "camstreamer.com",
      "streamUrl": "https://camstreamer.com/embed/waj9nE8HLajmaBjtSLlW9dPdL7MyqE3xLtuy5luC?rel=0"
    }
  ];
}
