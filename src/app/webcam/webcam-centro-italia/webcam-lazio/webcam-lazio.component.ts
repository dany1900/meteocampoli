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
    {"id": "mrl-v85937-004", "luogo": "ACQUAPENDENTE - LOC. LA FORNACE (VT)", "quota": 330, "fonte": "meteoaquesio.altervista.org", "immagine": "https://meteoaquesio.altervista.org/snap/FI9900P_00626E856BCC/snap/webcam.php"},
    {"id": "mrl-v85937-019", "luogo": "BOLSENA - CENTRO (VT)", "quota": 310, "fonte": "www.marcoequitani.com", "immagine": "https://www.marcoequitani.com/meteobolsena/webcam.jpg"},
    {"id": "mrl-v85937-020", "luogo": "BOLSENA - LOC. VAL DI LAGO (VT)", "quota": 310, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1645011235/original.jpg"},
    {"id": "mrl-v85937-036", "luogo": "CAPRAROLA - PROTEZIONE CIVILE (VT)", "quota": 520, "fonte": "www.meteoproject.it", "immagine": "https://www.meteoproject.it/ftp/webcam/caprarola/caprarola.jpg"},
    {"id": "mrl-v85937-046", "luogo": "CIVITA CASTELLANA (VT)", "quota": 140, "fonte": "www.meteocivitacastellana.com", "immagine": "http://www.meteocivitacastellana.com/webcam2.jpg"},
    {"id": "mrl-v85937-047", "luogo": "CIVITA DI BAGNOREGIO (VT)", "quota": 430, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1604534106/original.jpg"},
    {"id": "mrl-v85937-071", "luogo": "GRADOLI (VT)", "quota": 490, "fonte": "www.centrometeomolise.it", "immagine": "http://www.centrometeomolise.it/webcam/gradoli/cam.jpg"},
    
    {"id": "mrl-v85937-088", "luogo": "MONTALTO DI CASTRO - TORRE DI MAREMMA (VT)", "quota": 31, "fonte": "images-webcams.windy.com", "immagine": "https://images-webcams.windy.com/39/1465454839/current/full/1465454839.jpg"},
    
    {"id": "mrl-v85937-107", "luogo": "ORTE - CENTRO STORICO (VT)", "quota": 135, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/orte/FI9805W_00626E591CE1/snap/webcam.php"},
    {"id": "mrl-v85937-108", "luogo": "ORTE - LOC. CAPPUCCINI (VT)", "quota": 220, "fonte": "www.meteocappuccini.it", "immagine": "http://www.meteocappuccini.it/webcam.php"},
    {"id": "mrl-v85937-130", "luogo": "PROCENO (VT)", "quota": 418, "fonte": "meteoaquesio.altervista.org", "immagine": "https://meteoaquesio.altervista.org/proceno/FoscamCamera_00626EEE69A6/snap/webcam.php"},
    
    {"id": "mrl-v85937-146", "luogo": "RONCIGLIONE CENTRO (VT)", "quota": 465, "fonte": "www.meteoronciglione.net", "immagine": "http://www.meteoronciglione.net/centro/cam.jpg"},
    
    {"id": "mrl-v85937-157", "luogo": "SORIANO NEL CIMINO - LOC. COSTA DELLE MACCHIETE (VT)", "quota": 455, "fonte": "www.meteoregionelazio.it", "immagine": "https://www.meteoregionelazio.it/webcams/soriano/FI9900P_00626E931855/snap/webcam.php"},
    
    {"id": "mrl-v85937-171", "luogo": "VITERBO - BAGNI (VT)", "quota": 274, "fonte": "www.viterbonordmeteo.it", "immagine": "http://www.viterbonordmeteo.it/current.jpg"},
    {"id": "mrl-v85937-172", "luogo": "VITERBO PILA (VT)", "quota": 380, "fonte": "www.viterbometeo.it", "immagine": "http://www.viterbometeo.it/weather28/uploadWV/webcam.php"},
    {"id": "mrl-v85937-173", "luogo": "VITORCHIANO - LOC. PAPARANO (VT)", "quota": 381, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1665061156/original.jpg"},
    {"id": "mrl-v85937-011", "luogo": "ANGUILLARA SUD (RM)", "quota": 180, "fonte": "www.anguillara-meteo.com", "immagine": "https://www.anguillara-meteo.com/Nord_000.jpg"},
    {"id": "mrl-v85937-012", "luogo": "ANZIO - PONENTE (RM)", "quota": 10, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1459619272/original.jpg"},
    {"id": "mrl-v85937-013", "luogo": "ARICCIA (RM)", "quota": 490, "fonte": "www.meteoariccia.it", "immagine": "https://www.meteoariccia.it/webcam.jpg"},
    {"id": "mrl-v85937-016", "luogo": "ARSOLI (RM)", "quota": 515, "fonte": "www.meteoregionelazio.it", "immagine": "https://www.meteoregionelazio.it/webcams/arsoli/webcam.php"},
    {"id": "mrl-v85937-017", "luogo": "ARTENA - LOC. MACERE (RM)", "quota": 350, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1519388015/original.jpg"},
    {"id": "mrl-v85937-021", "luogo": "BRACCIANO - LUNGOLAGO (RM)", "quota": 162, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1465657442/original.jpg"},
    {"id": "mrl-v85937-023", "luogo": "CAMPAEGLI (RM)", "quota": 1426, "fonte": "www.meteocampaegli.it", "immagine": "https://www.meteocampaegli.it/webcam/current.jpg"},
    {"id": "mrl-v85937-024", "luogo": "CAMPO DELL OSSO - TANA DEL LUPO (RM)", "quota": 1550, "fonte": "www.casettemontane.it", "immagine": "https://www.casettemontane.it/webcam/webcam.php"},
    
    {"id": "mrl-v85937-044", "luogo": "CECCHINA - VIA RONCIGLIANO (RM)", "quota": 195, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/roncigliano/FI9902P_00626EE9D369/snap/webcam.php"},
    {"id": "mrl-v85937-049", "luogo": "CNR-ISAC TOR VERGATA (RM)", "quota": 100, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/artov/FI9900P_00626EA7D63A/snap/webcam.php"},
    {"id": "mrl-v85937-069", "luogo": "GENZANO DI ROMA (RM)", "quota": 416, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1548829724/original.jpg"},
    {"id": "mrl-v85937-075", "luogo": "GUIDONIA - MARCO SIMONE (RM)", "quota": 96, "fonte": "www.meteoliri.it", "immagine": "http://www.meteoliri.it/davisRM/webcam.php"},
    {"id": "mrl-v85937-077", "luogo": "LADISPOLI (RM)", "quota": 7, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1248167399/original.jpg"},
    {"id": "mrl-v85937-093", "luogo": "ROCCA DI PAPA - CAMPI DI ANNIBALE (RM)", "quota": 743, "fonte": "www.meteoregionelazio.it", "immagine": "https://www.meteoregionelazio.it/webcams/faete/FI9900P_00626E864340/snap/webcam.php"},
    {"id": "mrl-v85937-095", "luogo": "MONTE GUADAGNOLO (RM)", "quota": 1192, "fonte": "webcampalestrina.altervista.org", "immagine": "https://webcampalestrina.altervista.org/guadagnolo_nord/webcam.php"},
    {"id": "mrl-v85937-096", "luogo": "MONTE GUADAGNOLO (RM)", "quota": 1192, "fonte": "webcampalestrina.altervista.org", "immagine": "https://webcampalestrina.altervista.org/daxedocu/webcam.php"},
    {"id": "mrl-v85937-097", "luogo": "MONTE LIVATA - CENTRO VISITE MONTI SIMBRUINI (RM)", "quota": 1345, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-livata/webcam.php"},
    {"id": "mrl-v85937-100", "luogo": "MONTEROTONDO - SANTA MARIA (RM)", "quota": 136, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1652164541/original.jpg"},
    {"id": "mrl-v85937-101", "luogo": "MORLUPO - LOC. VALVACERA (RM)", "quota": 270, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam_valvacera/webcam.php"},
    {"id": "mrl-v85937-102", "luogo": "NEROLA (RM)", "quota": 430, "fonte": "www.meteonerola.it", "immagine": "https://www.meteonerola.it/Nerola/webcam.php"},
    {"id": "mrl-v85937-109", "luogo": "PALESTRINA - COLLE MARTINO (RM)", "quota": 520, "fonte": "webcampalestrina2.altervista.org", "immagine": "http://webcampalestrina2.altervista.org/foicam/chostouibr/webcam.php"},
    {"id": "mrl-v85937-110", "luogo": "PALESTRINA - PRENESTINA NUOVA (RM)", "quota": 415, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/palestrina_pn/FoscamCamera_00626EEE0E0F/snap/webcam.php"},
    {"id": "mrl-v85937-123", "luogo": "POMEZIA (RM)", "quota": 107, "fonte": "www.pomeziameteo.it", "immagine": "http://www.pomeziameteo.it/webcam_canon/cam.jpg"},
    {"id": "mrl-v85937-134", "luogo": "ROCCA DI CAVE (RM)", "quota": 951, "fonte": "webcampalestrina2.altervista.org", "immagine": "http://webcampalestrina2.altervista.org/foicam/roccadicave/webcam.php"},
    {"id": "mrl-v85937-137", "luogo": "ROMA BATT. NOMENTANA (RM)", "quota": 70, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-roma-nomentana/webcam.php"},
    
    
    {"id": "mrl-v85937-140", "luogo": "ROMA MONTE CIOCCI IIS DOMIZIA LUCILLA (RM)", "quota": 85, "fonte": "www.meteoregionelazio.it", "immagine": "https://www.meteoregionelazio.it/webcams/monte_ciocci/FI9928P_00626EA81AE7/snap/webcam.php"},
    {"id": "mrl-v85937-141", "luogo": "ROMA PRATI (RM)", "quota": 42, "fonte": "www.tripwebcam.com", "immagine": "https://www.tripwebcam.com/webcam-live/roma-sanpietro/cam.jpg"},
    {"id": "mrl-v85937-142", "luogo": "ROMA PRATI (RM)", "quota": 42, "fonte": "www.tripwebcam.com", "immagine": "https://www.tripwebcam.com/webcam-live/roma-montemario/cam.jpg"},
    {"id": "mrl-v85937-143", "luogo": "ROMA SETTECAMINI (RM)", "quota": 70, "fonte": "www.caputfrigoris.it", "immagine": "https://www.caputfrigoris.it/rete-meteo/settecamini/FI9900P_00626E931808/snap/webcam.php"},
    {"id": "mrl-v85937-144", "luogo": "ROMA SETTECAMINI (RM)", "quota": 70, "fonte": "www.caputfrigoris.it", "immagine": "https://www.caputfrigoris.it/rete-meteo/settecamini/FoscamCamera_00626EED536B/snap/webcam.php"},
    {"id": "mrl-v85937-145", "luogo": "ROMA SPINACETO (RM)", "quota": 65, "fonte": "www.meteospinaceto.it", "immagine": "http://www.meteospinaceto.it/_altervista_ht/webcam.jpg"},
    {"id": "mrl-v85937-151", "luogo": "SANTA MARINELLA (RM)", "quota": 10, "fonte": "www.meteosantamarinella.it", "immagine": "http://www.meteosantamarinella.it/webcam/FI9900P_00626E86432B/snap/webcam.php"},
    
    {"id": "mrl-v85937-167", "luogo": "VELLETRI - CINQUE ARCHI (RM)", "quota": 188, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1793906472/original.jpg?v=2"},
    {"id": "mrl-v85937-009", "luogo": "ALTOPIANO DI RASCINO (RI)", "quota": 1140, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-rascino-rasp/webcam.php"},
    {"id": "mrl-v85937-058", "luogo": "FIAMIGNANO (RI)", "quota": 985, "fonte": "www.prolocofiamignano.it", "immagine": "http://www.prolocofiamignano.it/ftpserra/hikserra.jpg"},
    {"id": "mrl-v85937-080", "luogo": "LEONESSA - LOC. FONTENOVA (RI)", "quota": 1465, "fonte": "admin.meteobridge.com", "immagine": "https://admin.meteobridge.com/cam/094aab212f94bf0231266afbff286044/camplus.jpg"},
    {"id": "mrl-v85937-081", "luogo": "LEONESSA - LOC. VALLUNGA (RI)", "quota": 880, "fonte": "www.meteoregionelazio.it", "immagine": "https://www.meteoregionelazio.it/webcams/vallunga_leonessa/FI9902P_00626EA7BF64/snap/webcam.php"},
    {"id": "mrl-v85937-104", "luogo": "NESCE (RI)", "quota": 840, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/nesce2/FI9900P_00626E69B973/snap/webcam.php"},
    
    {"id": "mrl-v85937-116", "luogo": "PETRELLA SALTO - BORGO S. PIETRO (RI)", "quota": 552, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam_salto/webcam.php"},
    {"id": "mrl-v85937-131", "luogo": "RIETI - LOC. QUATTRO STRADE (RI)", "quota": 396, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcams/rieti_quattrostrade/webcam.php"},
    
    {"id": "mrl-v85937-149", "luogo": "SANT ELPIDIO - GRANARA (RI)", "quota": 780, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-santelpidio1/webcam.php"},
    {"id": "mrl-v85937-150", "luogo": "SANT ELPIDIO - GRANARA (RI)", "quota": 780, "fonte": "www.meteo-lazio.it", "immagine": "https://www.meteo-lazio.it/webcam-santelpidio2/webcam.php"},
    
    {"id": "mrl-v85937-169", "luogo": "VETOZZA DI CITTAREALE (RI)", "quota": 953, "fonte": "stazioni.meteoproject.it", "immagine": "https://stazioni.meteoproject.it/webcam/vetozza/vetozza.jpg"},
    {"id": "mrl-v85937-042", "luogo": "CASTELLONORATO DI FORMIA (LT)", "quota": 280, "fonte": "www.meteoliri.it", "immagine": "https://www.meteoliri.it/castellonorato/webcamCA.jpg"},
    {"id": "mrl-v85937-063", "luogo": "FONDI - QUERCE (LT)", "quota": 60, "fonte": "fondimeteo.altervista.org", "immagine": "https://fondimeteo.altervista.org/webcam/camSW/webcam.jpg"},
    {"id": "mrl-v85937-064", "luogo": "FONDI - QUERCE (LT)", "quota": 60, "fonte": "fondimeteo.altervista.org", "immagine": "https://fondimeteo.altervista.org/webcam/camSE/FoscamCamera_00626EEE0596/snap/camSE.php"},
    {"id": "mrl-v85937-065", "luogo": "FONDI - QUERCE (LT)", "quota": 60, "fonte": "fondimeteo.altervista.org", "immagine": "https://fondimeteo.altervista.org/webcam/camNE/FoscamCamera_00626EEE0760/snap/camNE.php"},
    {"id": "mrl-v85937-066", "luogo": "FONDI - QUERCE (LT)", "quota": 60, "fonte": "fondimeteo.altervista.org", "immagine": "https://fondimeteo.altervista.org/webcam/camNW/FoscamCamera_00626EEDF244/snap/camNW.php"},
    {"id": "mrl-v85937-068", "luogo": "GAETA (LT)", "quota": 25, "fonte": "www.campanialive.it", "immagine": "https://www.campanialive.it/webcam/gaeta/gaetasirio.jpg"},
    {"id": "mrl-v85937-078", "luogo": "LATINA - BORGO S. MICHELE (LT)", "quota": 20, "fonte": "webcam.soluzionimeteo.it", "immagine": "https://webcam.soluzionimeteo.it/latina/webcam.jpg"},
    {"id": "mrl-v85937-079", "luogo": "LATINA PRAMPOLINI (LT)", "quota": 21, "fonte": "stazioni.meteoproject.it", "immagine": "https://stazioni.meteoproject.it/webcam/latina/latina.jpg"},
    {"id": "mrl-v85937-087", "luogo": "MINTURNO - LIDO I DELFINI (LT)", "quota": 3, "fonte": "content.meteobridge.com", "immagine": "https://content.meteobridge.com/cam/aa9137fb953a8cdcb8e118fbb3877d5d/camplus.jpg"},
    {"id": "mrl-v85937-125", "luogo": "PONZA (LT)", "quota": 1, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1712239201/original.jpg"},
    {"id": "mrl-v85937-126", "luogo": "PONZA (LT)", "quota": 1, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1712239203/original.jpg"},
    {"id": "mrl-v85937-147", "luogo": "SAN FELICE CIRCEO (LT)", "quota": 98, "fonte": "www.meteoliri.it", "immagine": "https://www.meteoliri.it/weatherAN/wLT.jpg"},
    {"id": "mrl-v85937-155", "luogo": "SEZZE - LOC. TORRE PANI (LT)", "quota": 256, "fonte": "admin.meteobridge.com", "immagine": "https://admin.meteobridge.com/cam/4d2ddf63c1ea65bc84064890c2073d68/camplus.jpg"},
    {"id": "mrl-v85937-162", "luogo": "TERRACINA - VIALE EUROPA (LT)", "quota": 6, "fonte": "imgproxy.windy.com", "immagine": "https://imgproxy.windy.com/_/full/plain/current/1634915370/original.jpg"},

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
      "fonte": "alatrimeteo.altervista.org",
      "immagine": "https://alatrimeteo.altervista.org/foscam/FoscamCamera_00626EECEA8F/snap/webcamlogo1.php"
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
      "id": "lazio-rm-20",
      "luogo": "MONTE LIVATA (RM)",
      "quota": 1350,
      "fonte": "livata.it",
      "immagine": "https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=livata"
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
