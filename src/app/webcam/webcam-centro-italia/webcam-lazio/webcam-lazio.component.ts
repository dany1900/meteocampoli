import { archivioAggregabile as archivioLimitrofeV122 } from '../webcam-limitrofe/webcamLimitrofe.component';
import { WEBCAM_V11_LAZIO } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SEOService } from '../../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../../service/utiliy.service';
import { WebcamDashboardItem } from '../../../shared/webcam-dashboard/webcam-dashboard.component';

type ProvinciaLazio = '' | 'FR' | 'RM' | 'RI' | 'LT' | 'VT';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-lazio',
    templateUrl: './webcam-lazio.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-lazio.css']
})
export class WebcamLazioComponent implements OnInit {
  title = 'WebCam Lazio Montagna - Meteo Campoli';
  description = 'Tutte le Webcam del lazio montano ordinate per localita. Descrizione e altitudine facilmente visualizzabili. Link alle migliori fonti.';
  keywords = 'webcam montagna lazio, webcam centro italia montagna, webcam lazio, webcam meteo campoli lazio, webcam meteo campoli lazio montagna,webcam campocatino';
  ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/lazio';
  ogImage = '';

  provincia: ProvinciaLazio = '';
  readonly province: { codice: ProvinciaLazio; nome: string }[] = [
    { codice: '', nome: 'Tutte le province' },
    { codice: 'FR', nome: 'Frosinone' },
    { codice: 'RM', nome: 'Roma' },
    { codice: 'RI', nome: 'Rieti' },
    { codice: 'LT', nome: 'Latina' },
    { codice: 'VT', nome: 'Viterbo' }
  ];

  readonly archivio: WebcamDashboardItem[] = archivioAggregabile();

  webcam: WebcamDashboardItem[] = [];

  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.cambiaProvincia('');
    this.utilityService.scrollToSpecifyPosition();
  }

  cambiaProvincia(codice: ProvinciaLazio): void {
    if (!this.province.some(p => p.codice === codice)) return;
    this.provincia = codice;
    this.webcam = this.archivio.filter(w =>
      (!codice || w.luogo.endsWith('(' + codice + ')')) &&
      !(this.utilityService.isHttps() && w.immagine?.startsWith('http://'))
    );
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
function archivioLazioOriginaleV122() {
  return [
    ...WEBCAM_V11_LAZIO,
    // MC_V123_FORCA_ACERO: alias Windy rimosso; fonte diretta condivisa ID 10.
    {"id":"lazio-fr-02","luogo":"CAMPOCATINO – IL PIAZZALE DEL PAESE (FR)","quota":1800,"fonte":"www.campocatinometeo.it","windyId":"1258320410","immagine":"https://www.campocatinometeo.it/capture1.jpg"},
    {
      "id": "lazio-fr-03",
      "luogo": "CAMPOSTAFFI - MONTE TARINO (FR)",
      "quota": 1961,
      "fonte": "www.hellotelwifi.it",
      "immagine": "https://www.hellotelwifi.it/campostaffi/webcamcampostaffi1.jpg"
},
    {
      "id": "lazio-fr-04",
      "luogo": "CAMPOSTAFFI - RIFUGIO VIPERELLA (FR)",
      "quota": 1806,
      "fonte": "www.meteo-lazio.it",
      "immagine": "https://www.meteo-lazio.it/webcams/campo_staffi_2021/FoscamCamera_00626EEF6572/snap/webcam.php"
},
    {
      "id": "lazio-fr-05",
      "luogo": "SERRONE - MONTE SCALAMBRA (FR)",
      "quota": 1073,
      "fonte": "windy.com",
      "windyId": "1716451720"
    },
    {
      "id": "lazio-fr-06",
      "luogo": "FILETTINO - PAESE (FR)",
      "quota": 1063,
      "fonte": "www.meteofilettino.it",
      "immagine": "https://www.meteofilettino.it/cam.jpg?a=1111182661"
},
    
    {"id":"lazio-fr-08","luogo":"SAN DONATO VAL DI COMINO - COLLE NERO - RIFUGIO LA CASTELLUCCIA (FR)","quota":1350,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/collenero/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {"id":"lazio-fr-09","luogo":"SAN DONATO VAL DI COMINO - MONTE PANICO - RIFUGIO LA CASTELLUCCIA (FR)","quota":1350,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/rifugiolacastelluccia/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {
      "id": "lazio-fr-10",
      "luogo": "FIUGGI (FR)",
      "quota": 747,
      "fonte": "www.meteoliri.it",
      "immagine": "https://www.meteoliri.it/davisFI/webcam.jpg"
},
    {"id":"lazio-fr-11","luogo":"SAN DONATO VAL DI COMINO - VIALE MARCONI (FR)","quota":728,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/gmarconi/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {"id":"lazio-fr-12","luogo":"SAN DONATO VAL DI COMINO - VALLE DI COMINO (FR)","quota":650,"fonte":"visitsandonatovaldicomino.it","immagine":"https://webcamsrc.visitsandonatovaldicomino.it/valledicomino/webcam.php","sourcePage":"https://visitsandonatovaldicomino.it/webcam/"},
    {
      "id": "lazio-fr-13",
      "luogo": "COLLEPARDO - MONTI ERNICI (FR)",
      "quota": 586,
      "fonte": "www.meteocollepardomontiernici.it",
      "immagine": "https://www.meteocollepardomontiernici.it/webcam/FoscamCamera_00626EEDFFC3/snap/webcam.php"
    },
    {
      "id": "lazio-fr-14",
      "luogo": "ARPINO (FR)",
      "quota": 500,
      "fonte": "sre.altervista.org",
      "immagine": "http://sre.altervista.org/webcam/webcam.php"
    },
    {
      "id": "lazio-fr-15",
      "luogo": "FERENTINO (FR)",
      "quota": 395,
      "fonte": "ferentinomet.it",
      "immagine": "https://www.meteoferentino.it/webcam/current.jpg"
    },
    {
      "id": "lazio-fr-16",
      "luogo": "ALATRI (FR)",
      "quota": 320,
      "fonte": "webcams.ventusky.com",
      "immagine": "https://webcams.ventusky.com/data/38/934954238/hour/20261101_1100.jpg?1793532757",
      "storica": true
    },
    {
      "id": "lazio-rm-17",
      "luogo": "MONNA DELL ORSO - MONTE LIVATA (RM)",
      "quota": 1758,
      "fonte": "www.ramsatwebcams.it",
      "immagine": "https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=monna"
    },
    {
      "id": "lazio-rm-18",
      "luogo": "CAMPAEGLI - RIFUGIO (RM)",
      "quota": 1426,
      "fonte": "www.meteo-lazio.it",
      "immagine": "https://www.meteo-lazio.it/webcams/campaegli/FI9901EP_00626E8B72EB/snap/webcam.php"
    },
    {
      "id": "lazio-rm-19",
      "luogo": "CAMPAEGLI - CAMERATA NUOVA (RM)",
      "quota": 1426,
      "fonte": "www.meteo-lazio.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1286220336/original.jpg"
    },
    {
      "id": "lazio-rm-20",
      "luogo": "MONTE LIVATA (RM)",
      "quota": 1350,
      "fonte": "livata.it",
      "immagine": "https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=livata"
    },
    {
      "id": "lazio-rm-21",
      "luogo": "MONTE GUADAGNOLO (RM)",
      "quota": 1218,
      "fonte": "windy.com",
      "windyId": "1541326530"
    },
    {"id": "lazio-rm-22", "luogo": "CERVARA DI ROMA (RM)", "quota": 1053, "fonte": "meteocampaegli.altervista.org", "windyId": "1725198366", "immagine": "https://meteocampaegli.altervista.org/webcam/cervara/webcam.php"},
    {
      "id": "lazio-rm-23",
      "luogo": "VALLEPIETRA (RM)",
      "quota": 820,
      "fonte": "meteoregionelazio.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1732790062/original.jpg"
    },
    {
      "id": "lazio-rm-24",
      "luogo": "ROCCA PRIORA (RM)",
      "quota": 700,
      "fonte": "www.meteoroccapriora.it",
      "immagine": "https://www.meteoroccapriora.it/webcam/webcam.jpg"
    },
    {
      "id": "lazio-rm-25",
      "luogo": "ROCCA DI PAPA (RM)",
      "quota": 934,
      "fonte": "www.meteoregionelazio.it",
      "immagine": "https://images-webcams.windy.com/69/1631220069/current/full/1631220069.jpg"
    },
    {
      "id": "lazio-rm-26",
      "luogo": "CAPRANICA PRENESTINA (RM)",
      "quota": 908,
      "fonte": "www.capranicaprenestina.org",
      "immagine": "https://webcampalestrina2.altervista.org/foicam/maddalena/webcam.php"
    },
    {"id": "lazio-rm-27", "luogo": "MACERE - MONTE ARTEMISIO (RM)", "quota": 812, "fonte": "windy.com", "windyId": "1519388015"},
    {"id": "lazio-rm-28", "luogo": "SAN VITO ROMANO (RM)", "quota": 650, "fonte": "sanvitoromano.altervista.org", "windyId": "1793891296", "immagine": "https://sanvitoromano.altervista.org/san_vito/webcam.php"},
    {
      "id": "lazio-rm-30",
      "luogo": "CASTEL SAN PIETRO ROMANO - PALESTRINA (RM)",
      "quota": 499,
      "fonte": "www.meteopalestrina.it",
      "immagine": "https://images-webcams.windy.com/33/1415113833/current/full/1415113833.jpg"
    },
    
    {
      "id": "lazio-rm-32",
      "luogo": "ARICCIA (RM)",
      "quota": 412,
      "fonte": "www.meteoariccia.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1380938287/original.jpg"
    },
    {
      "id": "lazio-rm-33",
      "luogo": "GENAZZANO (RM)",
      "quota": 337,
      "fonte": "www.meteo.protezionecivile-genazzano.it",
      "immagine": "https://images-webcams.windy.com/83/1393932183/current/full/1393932183.jpg"
    },
    
    {
      "id": "lazio-ri-36",
      "luogo": "MONTE TERMINILLO - RIFUGIO RINALDI (RI)",
      "quota": 2108,
      "fonte": "www.meteoproject.it",
      "immagine": "https://www.meteoproject.it/ftp/webcam/rifugiorinaldi/terminillo.jpg"
    },
    {"id":"mc-v810-rinaldi-cai","luogo":"MONTE TERMINILLO - RIFUGIO RINALDI CAI (RI)","quota":2108,"fonte":"www.cairieti.it","immagine":"https://www.cairieti.it/WebCam_Rinaldi/192.168.1.168/MotionDetection/0_last_image.jpg","sourcePage":"https://organizzazione.cai.it/sez-rieti/webcam/webcam-cai-rieti-terminillo-rifugio-rinaldi/"},
    {"id":"lazio-ri-37","luogo":"TERMINILLO – CAMPOFOROGNA (RIETI) E LE MONTAGNE (RI)","quota":1690,"fonte":"www.meteoterminillo.it","windyId":"1632557523","immagine":"https://www.meteoterminillo.it/webcam/webcam.php"},
    {
      "id": "lazio-ri-38",
      "luogo": "LEONESSA - LOCALITA FONTENOVA (RI)",
      "quota": 1456,
      "fonte": "admin.meteobridge.com",
      "immagine": "https://images-webcams.windy.com/79/1624377379/current/full/1624377379.jpg"
    },
    {
      "id": "lazio-ri-39",
      "luogo": "ALTOPIANO DI RASCINO (RI)",
      "quota": 1140,
      "fonte": "www.meteoblue.com",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1694445734/original.jpg"
    },
    {
      "id": "lazio-ri-40",
      "luogo": "LEONESSA (RI)",
      "quota": 880,
      "fonte": "www.meteo-lazio.it",
      "immagine": "https://www.meteo-lazio.it/webcams/vallunga_leonessa/FI9902P_00626EA7BF64/snap/webcam.php"
    },
    {
      "id": "lazio-ri-41",
      "luogo": "FIAMIGNANO (RI)",
      "quota": 975,
      "fonte": "www.prolocofiamignano.it",
      "immagine": "https://images-webcams.windy.com/14/1467056214/current/full/1467056214.jpg"
    },
    {
      "id": "lazio-ri-42",
      "luogo": "PIEDALPOGGIO (RI)",
      "quota": 927,
      "fonte": "windy.com",
      "windyId": "1695219662"
    },
    {
      "id": "lazio-ri-43",
      "luogo": "NESCE (RI)",
      "quota": 850,
      "fonte": "www.meteoregionelazio.it",
      "immagine": "https://www.meteo-lazio.it/webcam_nesce2/webcam.php"
    },
    {"id": "lazio-ri-44", "luogo": "POGGIO BUSTONE - PIANO DI RIETI (RI)", "quota": 750, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/rieti_prodelta2/FI9900P_00626E931A88/snap/webcam.php", "windyId": "1591003621"},
    {"id": "lazio-ri-46", "luogo": "RIETI (RI)", "quota": 407, "fonte": "lucavolpone.netsons.org", "windyId": "1719211698", "immagine": "https://lucavolpone.netsons.org/webcam/webcam_rieti.jpg"},
    {
      "id": "lazio-lt-47",
      "luogo": "SEZZE (LT)",
      "quota": 300,
      "fonte": "images-webcams.windy.com",
      "immagine": "https://images-webcams.windy.com/87/1618130687/current/full/1618130687.jpg"
    },
    {
      "id": "lazio-vt-48",
      "luogo": "CAPRAROLA - MONTI CIMINI/LAGO DI VITO (VT)",
      "quota": 700,
      "fonte": "monticimini.com",
      "immagine": "https://assets1.webcam.io/w/z2DKm9/latest_hd.jpg"
    }
  ];
}

// MC_V122_LIMITROFE_LAZIO: stessi record, senza copie statiche.
export function archivioAggregabile(): WebcamDashboardItem[] {
  const result: WebcamDashboardItem[] = [];
  const ids = new Set<string>();
  const images = new Set<string>();
  const windy = new Set<string>();
  const normalize = (url: string) => url.trim().replace(/^http:\/\//i, 'https://').replace(/[?&]t=\d+(?=&|$)/g, '').replace(/[?&]$/, '');
  for (const w of [...archivioLimitrofeV122(), ...archivioLazioOriginaleV122()] as WebcamDashboardItem[]) {
    const img = w.immagine ? normalize(w.immagine) : '';
    const wind = w.windyId || w.immagine?.match(/images-webcams\.windy\.com\/\d+\/(\d+)\//i)?.[1] || '';
    const stream = w.streamUrl || '';
    const imageKey = img ? JSON.stringify([img,stream,!!w.storica]) : '';
    const windKey = wind ? JSON.stringify([wind,stream,!!w.storica]) : '';
    if (ids.has(w.id) || (imageKey && images.has(imageKey)) || (windKey && windy.has(windKey))) continue;
    ids.add(w.id); if (imageKey) images.add(imageKey); if (windKey) windy.add(windKey);
    result.push(w);
  }
  return result;
}
