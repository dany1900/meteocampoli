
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
    {"id": "maq-v85945-004", "luogo": "PESCASSEROLI MONTE DELLE VITELLE (AQ)", "quota": 1820, "fonte": "www.meteoregioneabruzzo.it", "immagine": "https://www.meteoregioneabruzzo.it/rete-meteo/pescasseroli_centro/webcam-montevitelle.php"},
    {"id": "maq-v85945-006", "luogo": "VALICO DI FORCA D'ACERO (AQ)", "quota": 1538, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-forca-rasp/webcam.php"},

    {"id": "mra-v85944-012", "luogo": "IL FUCINO DAL MONTE ALTO (AQ)", "quota": 1787, "fonte": "www.meteoregioneabruzzo.it", "immagine": "https://www.meteoregioneabruzzo.it/rete-meteo/fucino-borgo8000/webcamfucino.php"},
    

    
    {"id": "mrl-v85937-010", "luogo": "ANAGNI - LOC. PANTANELLO (FR)", "quota": 234, "fonte": "www.meteoliri.it", "immagine": "http://www.meteoliri.it/weatherAN/webcam.jpg"},
    
    
    {"id": "mrl-v85937-043", "luogo": "CECCANO (FR)", "quota": 220, "fonte": "www.meteoliri.it", "immagine": "https://www.meteoliri.it/meteoceccano/webcam/webcam2.php"},
    {"id": "mrl-v85937-057", "luogo": "FERENTINO (FR)", "quota": 365, "fonte": "www.meteoferentino.it", "immagine": "https://www.meteoferentino.it/webcam/current2.jpg"},
    {"id": "mrl-v85937-067", "luogo": "FROSINONE CENTRO (FR)", "quota": 270, "fonte": "frosinonemeteo.it", "immagine": "https://frosinonemeteo.it/webcam2/webcam.php"},
    
    {"id": "mrl-v85937-124", "luogo": "PONTECORVO (FR)", "quota": 98, "fonte": "meteopontecorvo.altervista.org", "immagine": "https://meteopontecorvo.altervista.org/webcam/webcam.jpg?"},
    {"id": "lazio-fr-02", "luogo": "CAMPOCATINO – IL PIAZZALE DEL PAESE (FR)", "quota": 1800, "fonte": "www.campocatinometeo.it", "windyId": "1258320410", "immagine": "https://www.campocatinometeo.it/capture1.jpg"},
    {"id": "lazio-fr-03", "luogo": "CAMPOSTAFFI - MONTE TARINO (FR)", "quota": 1961, "fonte": "www.hellotelwifi.it", "immagine": "https://www.hellotelwifi.it/campostaffi/webcamcampostaffi1.jpg"},
    {"id": "lazio-fr-04", "luogo": "CAMPOSTAFFI - RIFUGIO VIPERELLA (FR)", "quota": 1806, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/campo_staffi_2021/FoscamCamera_00626EEF6572/snap/webcam.php"},

    {"id":"mc-v121-meteoliri-0","luogo":"ISOLA DEL LIRI - PANORAMA 0 (FR)","quota": 217 /* quota indicativa del centro abitato */,"fonte":"www.meteoliri.it","immagine":"https://www.meteoliri.it/webcam0.jpg"},
    {"id":"mc-v121-meteoliri-1","luogo":"ISOLA DEL LIRI - PANORAMA 1 (FR)","quota": 217 /* quota indicativa del centro abitato */,"fonte":"www.meteoliri.it","immagine":"https://www.meteoliri.it/webcam1.jpg"},
    {"id":"mc-v121-meteoliri-2","luogo":"ISOLA DEL LIRI - PANORAMA 2 (FR)","quota": 217 /* quota indicativa del centro abitato */,"fonte":"www.meteoliri.it","immagine":"https://www.meteoliri.it/webcam2.jpg"},
    {"id":"mc-v121-meteoliri-3","luogo":"ISOLA DEL LIRI - PANORAMA 3 (FR)","quota": 217 /* quota indicativa del centro abitato */,"fonte":"www.meteoliri.it","immagine":"https://www.meteoliri.it/webcam3.jpg"},
    {"id":"mc-v121-meteoliri-7","luogo":"ISOLA DEL LIRI - PANORAMA 7 (FR)","quota": 217 /* quota indicativa del centro abitato */,"fonte":"www.meteoliri.it","immagine":"https://www.meteoliri.it/webcam7.jpg"},
    {
      "id": "mc-v121-filettino-albanetti",
      "luogo": "FILETTINO - ALBANETTI (FR)",
      "quota": 1014 /* quota indicativa del centro abitato */,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/albanetti/filettino4.jpg?a=1873801838"
},
    {"id":"1","luogo":"SAN DONATO VAL DI COMINO - COLLE NERO - RIFUGIO LA CASTELLUCCIA (FR)","quota":1350,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/collenero/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {"id":"2","luogo":"SAN DONATO VAL DI COMINO - MONTE PANICO - RIFUGIO LA CASTELLUCCIA (FR)","quota":1350,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/rifugiolacastelluccia/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {"id":"3","luogo":"SAN DONATO VAL DI COMINO - VIALE MARCONI (FR)","quota":728,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/gmarconi/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {"id":"4","luogo":"SAN DONATO VAL DI COMINO - VALLE DI COMINO (FR)","quota":650,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/valledicomino/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {
      "id": "5",
      "luogo": "SORA (FR)",
      "quota": 300,
      "fonte": "www.meteoliri.it",
      "immagine": "https://www.meteoliri.it/stazioneSO/bannerino.php"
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
      "id": "13",
      "luogo": "FERENTINO (FR)",
      "quota": 395,
      "fonte": "ferentinomet.it",
      "immagine": "https://www.meteoferentino.it/webcam/current.jpg"
    },
    {
      "id": "14",
      "luogo": "FILETTINO - PAESE (FR)",
      "quota": 1063,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/cam.jpg?a=1111182661"
},
    {
      "id": "15",
      "luogo": "FILETTINO - PIAZZA (FR)",
      "quota": 1063,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/piazza.jpg?a=1778363648"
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
      "fonte": "alatrimeteo.altervista.org",
      "immagine": "https://alatrimeteo.altervista.org/foscam/FoscamCamera_00626EECEA8F/snap/webcamlogo1.php"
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
