import { WEBCAM_V11_ABRUZZO } from '../../webcam-v11.data';
import { WEBCAM_V10_ABRUZZO } from '../../webcam-v10.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SEOService } from '../../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../../service/utiliy.service';
import { WebcamDashboardItem } from '../../../shared/webcam-dashboard/webcam-dashboard.component';

type ProvinciaAbruzzo = '' | 'AQ' | 'TE' | 'CH' | 'PE';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-abruzzo',
    templateUrl: './webcam-abruzzo.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-abruzzo.component.css']
})
export class WebcamAbruzzoComponent implements OnInit {
  title = 'WebCam Abruzzo Montagna - Meteo Campoli';
  description = 'Tutte le Webcam abruzzesi di montagna ordinate per localita. Descrizione e altitudine facilmente visualizzabili. Focus sull\'appennino con link alle migliori fonti.';
  keywords = 'webcam abruzzo, webcam abruzzo meteo campoli, webcam abruzzo montagna, webcam appennino meteo campoli,web cam centro italia montagna,webcam abruzzo montagna,web cam villetta barrea,villetta barrea webcam,webcam barrea,webcam campofelice,webcam avezzano';
  ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/abruzzo';
  ogImage = '';

  provincia: ProvinciaAbruzzo = '';
  readonly province: { codice: ProvinciaAbruzzo; nome: string }[] = [
    { codice: '', nome: 'Tutte le province' },
    { codice: 'AQ', nome: 'L’Aquila' },
    { codice: 'TE', nome: 'Teramo' },
    { codice: 'CH', nome: 'Chieti' },
    { codice: 'PE', nome: 'Pescara' }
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

  cambiaProvincia(codice: ProvinciaAbruzzo): void {
    if (!this.province.some(p => p.codice === codice)) return;
    this.provincia = codice;
    this.webcam = this.archivio.filter(w =>
      (!codice || w.luogo.endsWith('(' + codice + ')')) &&
      !(this.utilityService.isHttps() && w.immagine?.startsWith('http://'))
    );
  }
  indietro(): void {
    this.router.navigate([this.router.url.slice(0, this.router.url.lastIndexOf('/'))]);
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_ABRUZZO,
    ...WEBCAM_V10_ABRUZZO,
    {"id": "abruzzo-aq-01", "luogo": "PESCASSEROLI - VISTA SUL PAESE (AQ)", "quota": 1167, "fonte": "www.meteoregioneabruzzo.it", "windyId": "1609880545", "immagine": "https://www.meteoregioneabruzzo.it/webcam-pescasseroli/webcam.php"},
    {
      "id": "abruzzo-aq-02",
      "luogo": "OPI (AQ)",
      "quota": 1250,
      "fonte": "www.prolocopi.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1576354307/original.jpg"
    },
    {
      "id": "abruzzo-aq-03",
      "luogo": "OPI - EST MONTE MARSICANO (AQ)",
      "quota": 1220,
      "fonte": "www.meteoregioneabruzzo.it",
      "immagine": "https://www.meteoregioneabruzzo.it/webcam_opi/webcam.php"
    },
    {
      "id": "abruzzo-aq-04",
      "luogo": "CIVITELLA ALFEDENA (AQ)",
      "quota": 1123,
      "fonte": "windy.com",
      "windyId": "1734142226"
    },
    {
      "id": "abruzzo-aq-05",
      "luogo": "VILLETTA BARREA (AQ)",
      "quota": 990,
      "fonte": "https://webcam.witel.it",
      "immagine": "https://webcam.witel.it/img/villettabarrea/ipcam/01/hires/snapshot.jpg"
    },
    {"id": "abruzzo-aq-06", "luogo": "SCANNO - PASSO GODI (AQ)", "quota": 1562, "fonte": "www.webcam-abruzzo.it", "windyId": "1503643628", "immagine": "https://www.webcam-abruzzo.it/passogodi/webcam.php"},
    {
      "id": "abruzzo-aq-07",
      "luogo": "SCANNO - PINETA (AQ)",
      "quota": 1100,
      "fonte": "sinetsrl.it",
      "immagine": "https://sinetsrl.it/webcam/scanno/webcam.php?1609443793"
    },
    {
      "id": "abruzzo-aq-08",
      "luogo": "SCANNO - LAGO (AQ)",
      "quota": 930,
      "fonte": "sinetsrl.it",
      "immagine": "https://sinetsrl.it/webcam/lago/webcam.php"
    },
    {
      "id": "abruzzo-aq-09",
      "luogo": "DUCA DEGLI ABRUZZI - RIFUGIO (AQ)",
      "quota": 2388,
      "fonte": "www.rifugioducadegliabruzzi.it",
      "immagine": "https://stazioni.meteoproject.it/webcam/rifugioducaabruzzi/gransasso.jpg"
    },
    {
      "id": "abruzzo-aq-10",
      "luogo": "PASSO LANCIANO - CORNO GRANDE (AQ)",
      "quota": 2188,
      "fonte": "https://winterseason.it",
      "immagine": "https://www.ramsatwebcams.it/pl/upt360/foto/passolanciano_05gz2.jpg"
    },
    {
      "id": "abruzzo-aq-11",
      "luogo": "FUNIVIA GRAN SASSO (AQ)",
      "quota": 2130,
      "fonte": "webcam.valtline.it",
      "immagine": "https://webcam.valtline.it/api/webcam/campo-imperatore/latest"
    },
    {
      "id": "abruzzo-aq-12",
      "luogo": "COPPO DELL'ORSO (AQ)",
      "quota": 1860,
      "fonte": "coppodellorso.com",
      "immagine": "https://coppodellorso.com/pano.php?d=20240114111043"
    },
    {
      "id": "abruzzo-aq-13",
      "luogo": "OVINDOLI (AQ)",
      "quota": 1785,
      "fonte": "www.ovindolimagnola.it",
      "immagine": "https://ovindolimagnola.it/ovindolimagnola.it/webcam01/MMI_image_01.jpg"
    },
    {
      "id": "abruzzo-aq-14",
      "luogo": "OVINDOLI - PESE (AQ)",
      "quota": 1375,
      "fonte": "webcams.ventusky.com",
      "immagine": "https://webcams.ventusky.com/data/25/298103925/hour/20261101_1200.jpg?1793534883",
      "storica": true
    },
    {
      "id": "abruzzo-aq-15",
      "luogo": "CAMPO FELICE - ARRIVO SEGGIOVIA BRECCIARA (AQ)",
      "quota": 1727,
      "fonte": "www.campofelice.it",
      "immagine": "https://webcam.witel.it/img/campofelice/ipcam/02/hires/snapshot.jpg"
    },
    {
      "id": "abruzzo-aq-16",
      "luogo": "ROCCARASO - PIZZALTO (AQ)",
      "quota": 1483,
      "fonte": "vedetta.org",
      "immagine": "https://vedetta.org/image-client/roccaraso-pizzalto/image.jpg?rand=4a2gb"
    },
    {
      "id": "abruzzo-aq-17",
      "luogo": "ALTOPIANO DELLE CINQUE MIGLIA - VISTA MONTE ZURRONE (AQ)",
      "quota": 1710,
      "fonte": "www.centrometeomolise.it",
      "immagine": "https://www.centrometeomolise.it/zurrone/cam.jpg"
    },
    {
      "id": "abruzzo-aq-18",
      "luogo": "CAMPO DI GIOVE - RIFUGIO GUADO DI COCCIA (AQ)",
      "quota": 1674,
      "fonte": "www.chietimeteo.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1755120086/original.jpg"
    },
    {
      "id": "abruzzo-aq-19",
      "luogo": "CAMPO DI GIOVE (AQ)",
      "quota": 1060,
      "fonte": "windy.com",
      "windyId": "1793910237"
    },
    {
      "id": "abruzzo-aq-20",
      "luogo": "CAMPO FELICE - PIAZZALE BRECCIARA (AQ)",
      "quota": 1414,
      "fonte": "www.campofelice.it",
      "immagine": "https://webcam.witel.it/img/campofelice/ipcam/03/hires/snapshot.jpg"
    },
    {
      "id": "abruzzo-aq-21",
      "luogo": "MARSIA (AQ)",
      "quota": 1410,
      "fonte": "www.meteoregioneabruzzo.it",
      "immagine": "https://www.meteoregioneabruzzo.it/webcams/marsia/FI9900P_00626E8664A2/snap/webcam.php"
    },
    {
      "id": "abruzzo-aq-22",
      "luogo": "PESCOCOSTANZO (AQ)",
      "quota": 1342,
      "fonte": "www.chietimeteo.it",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1738611611/original.jpg"
    },
    {
      "id": "abruzzo-aq-23",
      "luogo": "CAMPOTOSTO - LAGO (AQ)",
      "quota": 1313,
      "fonte": "www.comune.campotosto.aq.it",
      "immagine": "https://www.comune.campotosto.aq.it/webcam/comune.jpg"
    },
    {
      "id": "abruzzo-aq-24",
      "luogo": "RIVISONDOLI (AQ)",
      "quota": 1300,
      "fonte": "windy.com",
      "windyId": "1793904110"
    },
    {"id": "abruzzo-aq-25", "luogo": "PASSO SAN LEONARDO - MAIELLA (AQ)", "quota": 1282, "fonte": "www.prowebcam.it", "immagine": "https://www.prowebcam.it/webcam/image/passosanleonardo", "windyId": "1699007911"},
    {
      "id": "abruzzo-aq-26",
      "luogo": "ROCCA DI MEZZO (AQ)",
      "quota": 1280,
      "fonte": "www.caputfrigoris.it",
      "immagine": "https://www.caputfrigoris.it/rete-meteo/roccadimezzo/foscam/FI9900P_00626E9317F5/snap/webcam.jpg"
    },
    {
      "id": "abruzzo-aq-27",
      "luogo": "PESCOCOSTANZO (AQ)",
      "quota": 1260,
      "fonte": "windy.com",
      "windyId": "1738088405"
    },
    {
      "id": "abruzzo-aq-28",
      "luogo": "ROCCARASO - CENTRO (AQ)",
      "quota": 1236,
      "fonte": "https://vedetta.org",
      "immagine": "https://vedetta.org/image-client/roccaraso-centro/image.jpg"
    },
    {
      "id": "abruzzo-aq-29",
      "luogo": "BISEGNA (AQ)",
      "quota": 1189,
      "fonte": "www.witel.it",
      "immagine": "https://images-webcams.windy.com/61/1422869761/current/full/1422869761.jpg"
    },
    {
      "id": "abruzzo-aq-30",
      "luogo": "SAN SEBASTIANO DEI MARSI (AQ)",
      "quota": 1120,
      "fonte": "www.windy.com",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1428165218/original.jpg"
    },
    {
      "id": "abruzzo-aq-31",
      "luogo": "CASTEL DI SANGRO - VIA RIVIERA (AQ)",
      "quota": 890,
      "fonte": "windy.com",
      "windyId": "1739482271"
    },
    {
      "id": "abruzzo-aq-32",
      "luogo": "CANISTRO PIAZZA MUNICIPIO - VALLE ROVETO (AQ)",
      "quota": 554,
      "fonte": "www.comunecanistro.it",
      "immagine": "https://webcam.witel.it/img/canistro/ipcam/05/hires/snapshot.jpg"
    },
    {
      "id": "abruzzo-aq-33",
      "luogo": "CIVITELLA ROVETO (AQ)",
      "quota": 528,
      "fonte": "windy.com",
      "windyId": "1646591996"
    },
    {
      "id": "abruzzo-aq-34",
      "luogo": "AVEZZANO NORD (AQ)",
      "quota": 700,
      "fonte": "www.windy.com",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1695635604/original.jpg"
    },
    {
      "id": "abruzzo-aq-35",
      "luogo": "ASSERGI (AQ)",
      "quota": 860,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montagna/assergi/assergi.jpg"
    },
    {
      "id": "abruzzo-aq-36",
      "luogo": "ORTONA DEI MARSI (AQ)",
      "quota": 1003,
      "fonte": "www.comune.ortona.aq.it",
      "immagine": "https://images-webcams.windy.com/46/1580743446/current/full/1580743446.jpg"
    },
    {
      "id": "abruzzo-aq-37",
      "luogo": "CAPPADOCIA (AQ)",
      "quota": 1100,
      "fonte": "www.caputfrigoris.it",
      "immagine": "https://webcam.witel.it/img/cappadocia/ipcam/01/hires/snapshot.jpg"
    },
    {
      "id": "abruzzo-aq-38",
      "luogo": "SCONTRONE (AQ)",
      "quota": 1050,
      "fonte": "windy.com",
      "windyId": "1738611786"
    },
    {
      "id": "abruzzo-aq-39",
      "luogo": "L AQUILA (AQ)",
      "quota": 714,
      "fonte": "www.meteoregioneabruzzo.it",
      "immagine": "https://images-webcams.windy.com/11/1627720211/current/full/1627720211.jpg"
    },
    {"id": "abruzzo-aq-40", "luogo": "TAGLIACOZZO - POGGETELLO (AQ)", "quota": 814, "fonte": "www.meteoregioneabruzzo.it", "immagine": "https://www.meteoregioneabruzzo.it/webcams/poggetello/FI9900P_00626E85DF2C/snap/webcam.php", "windyId": "1644522439"},
    {
      "id": "abruzzo-aq-41",
      "luogo": "CANSANO (AQ)",
      "quota": 835,
      "fonte": "winterseason.it",
      "immagine": "https://www.wildlifemajella.com/webcam/cansano/cansano.jpg"
    },
    {
      "id": "abruzzo-aq-42",
      "luogo": "ARSOLI (AQ)",
      "quota": 515,
      "fonte": "www.windy.com",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1642429951/original.jpg"
    },
    {
      "id": "abruzzo-aq-43",
      "luogo": "PACENTRO (AQ)",
      "quota": 690,
      "fonte": "www.windy.com",
      "immagine": "https://imgproxy.windy.com/_/full/plain/current/1709206357/original.jpg"
    },
    {
      "id": "abruzzo-te-44",
      "luogo": "RIFUGIO FRANCHETTI (TE)",
      "quota": 2433,
      "fonte": "www.caputfrigoris.it",
      "immagine": "https://caputfrigoris.altervista.org/webcam_franch/webcam.php"
    },
    {
      "id": "abruzzo-te-45",
      "luogo": "PRATI DI TIVO (TE)",
      "quota": 1550,
      "fonte": "www.campanialive.it",
      "immagine": "https://www.campanialive.it/webcam/montagna/pratiditivo/pratiditivo.jpg"
    },
    {
      "id": "abruzzo-te-46",
      "luogo": "MONTI GEMELLI (TE)",
      "quota": 1462,
      "fonte": "www.meteoproject.it",
      "immagine": "https://www.meteoproject.it/ftp/webcam/montigemelli/montigemelli.jpg"
    },
    {
      "id": "abruzzo-te-47",
      "luogo": "PIETRACAMELA (TE)",
      "quota": 1005,
      "fonte": "www.meteoproject.it",
      "immagine": "https://www.meteoproject.it/ftp/webcam/montigemelli/montigemelli.jpg"
    },
    {
      "id": "abruzzo-ch-48",
      "luogo": "PENNAPIEDIMONTE - MAJELLA (CH)",
      "quota": 1882,
      "fonte": "torrevecchiameteo.it",
      "immagine": "https://images-webcams.windy.com/40/1554031740/current/full/1554031740.jpg"
    },
    {
      "id": "abruzzo-ch-49",
      "luogo": "PASSO LANCIANO - MAJELLETTA (CH)",
      "quota": 1340,
      "fonte": "www.scenaridigitali.com",
      "immagine": "https://api.scenaridigitali.com/media/passo-lanciano/image.jpg"
    },
    {
      "id": "abruzzo-ch-50",
      "luogo": "SCHIAVI DI ABRUZZO (CH)",
      "quota": 1117,
      "fonte": "www.giampaolodibiase.it",
      "immagine": "https://images-webcams.windy.com/48/1560163648/current/full/1560163648.jpg"
    },
    {
      "id": "abruzzo-ch-51",
      "luogo": "CIVITALUPARELLA (CH)",
      "quota": 879,
      "fonte": "www.windy.com",
      "immagine": "https://images-webcams.windy.com/90/1393933490/current/full/1393933490.jpg"
    },
    {
      "id": "abruzzo-ch-52",
      "luogo": "MONTEFERRANTE (CH)",
      "quota": 840,
      "fonte": "www.giannobile.eu",
      "immagine": "https://www.giannobile.eu/webcam/monteferrante.jpg"
    },
    {
      "id": "abruzzo-ch-53",
      "luogo": "CHIETI (CH)",
      "quota": 328,
      "fonte": "www.prowebcam.it",
      "immagine": "https://images-webcams.windy.com/85/1650022685/current/full/1650022685.jpg"
    },
    {
      "id": "abruzzo-ch-54",
      "luogo": "TORREVECCHIA TEATINA - PANORAMA SUD MAJELLA (CH)",
      "quota": 220,
      "fonte": "www.torrevecchiameteo.it",
      "immagine": "https://www.meteotorre.it/webcam3/webcam.jpg"
    },
    {
      "id": "abruzzo-pe-55",
      "luogo": "PESCARA - PORTO TURISTICO (PE)",
      "quota": 5,
      "fonte": "www.pescarameteo.net",
      "immagine": "https://images-webcams.windy.com/20/1518822820/current/full/1518822820.jpg"
    }
  ];
}
