import { WEBCAM_V11_EMILIA } from '../../webcam-v11.data';
import { WEBCAM_V10_EMILIA } from '../../webcam-v10.data';
import { WEBCAM_V7_EMILIA } from '../webcam-v7.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-emilia-romagna',
    templateUrl: './webcam-emilia-romagna.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-emilia-romagna.component.css']
})
export class WebcamEmiliaRomagnaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Emilia Romagna Montagna - Meteo Campoli';
    this.description = 'Webcam dell’Emilia-Romagna e dell’Appennino limitrofo, con filtri per provincia e altitudine.';
    this.keywords = 'webcam emilia romagna, webcam appennino, webcam cimone, webcam meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/montagna/emilia-romagna';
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
    ...WEBCAM_V11_EMILIA,
    ...WEBCAM_V10_EMILIA,
    ...WEBCAM_V7_EMILIA,
    {
      id: "emilia-056",
      luogo: "MONTE CIMONE - OSSERVATORIO CNR (MO)",
      quota: 2165,
      fonte: "cimone.isac.cnr.it",
      immagine: "https://cimone.isac.cnr.it/sites/cimone/files/webcam/webcam.jpg"
    },
    {
      id: "emilia-057",
      luogo: "MONTE CIMONE - PANORAMA (MO)",
      quota: 2165,
      fonte: "www.meteoindiretta.it",
      immagine: "https://www.meteoindiretta.it/get_webcam.php?src=http%3A%2F%2Fwww.cimonesci.it%2Fcams%2Fpanorama.jpg&w=630"
    },
    {
      id: "emilia-058",
      luogo: "BUCA DEL CIMONE (MO)",
      quota: 2000,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/cimone.jpg"
    },
    {
      id: "emilia-059",
      luogo: "PASSO CROCE ARCANA (MO)",
      quota: 1749,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/crocearcana.jpg"
    },
    {
      id: "emilia-060",
      luogo: "CAMPIGNA - MONTE FALCO (FC)",
      quota: 1630,
      fonte: "www.arezzometeo.com",
      immagine: "https://www.arezzometeo.cloud/campigna/skilift/webcam.jpg"
    },
    {
      id: "emilia-061",
      luogo: "GIARDINO ESPERIA - SESTOLA (MO)",
      quota: 1505,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/esperia/esperia.jpg"
    },
    {
      id: "emilia-062",
      luogo: "LAGO SANTO MODENESE (MO)",
      quota: 1501,
      fonte: "www.xposta.it",
      immagine: "https://www.xposta.it/parco/lagosanto/datiwebcam/lagosanto.jpg"
    },
    {
      id: "emilia-063",
      luogo: "MONTE FALCO - RIFUGIO LA CAPANNA (FC)",
      quota: 1488,
      fonte: "www.arezzometeo.com",
      immagine: "https://www.arezzometeo.cloud/campigna/rifugio/webcam.jpg"
    },
    {
      id: "emilia-064",
      luogo: "S.ANNA PELAGO (MO)",
      quota: 1250,
      fonte: "www.campingpoggiolo.it",
      immagine: "https://www.campingpoggiolo.it/captureok.jpg"
    },
    {
      id: "emilia-065",
      luogo: "CANEVARE (MO)",
      quota: 1220,
      fonte: "www.agriturismodelcimone.it",
      immagine: "https://www.agriturismodelcimone.it/meteo/cam5.jpg"
    },
    {
      id: "emilia-066",
      luogo: "SESTOLA (MO)",
      quota: 1030,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/sestola.jpg"
    },
    {
      id: "emilia-067",
      luogo: "FELLICAROLO (MO)",
      quota: 922,
      fonte: "www.fellicarolo.it",
      immagine: "https://www.fellicarolo.it/images/webcam/Fellicarolo.jpg"
    },
    {
      id: "emilia-068",
      luogo: "FRIGNANO (MO)",
      quota: 684,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/pavullo1/pavullo.jpg"
    },
    {
      id: "emilia-069",
      luogo: "MONTE CUSNA (RE)",
      quota: 2057,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/cusna/cusna.jpg"
    },
    {
      id: "emilia-070",
      luogo: "PASSO DEL CERRETO - ALPE DI SUCCISO (RE)",
      quota: 2016,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/sorgentisecchia/sorgentisecchia.jpg?1365535523355"
    },
    {
      id: "emilia-071",
      luogo: "CERRETO - MONTE NUDA (RE)",
      quota: 1895,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/valleinferno/valleinferno.jpg?1365536690018"
    },
    {
      id: "emilia-072",
      luogo: "CERRETO LAGHI (RE)",
      quota: 1345,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/cerretolaghi/cerretolaghi.jpg"
    },
    {
      id: "emilia-073",
      luogo: "PIETRA DI BISMANTOVA (RE)",
      quota: 1041,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/bismantova/pietra.jpg?1365536804759"
    },
    {
      id: "emilia-074",
      luogo: "FELINA (RE)",
      quota: 665,
      fonte: "www.reggioemiliameteo.it",
      immagine: "https://www.reggioemiliameteo.it/webcam/felina/felina.jpg?1365537426414"
    },
    {
      id: "emilia-075",
      luogo: "ABETONE (PT)",
      quota: 1892,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/abetone/abetone.jpg"
    },
    {
      id: "emilia-076",
      luogo: "PASSO DELLA RATICOSA (FI)",
      quota: 968,
      fonte: "www.meteosestola.it",
      immagine: "https://www.meteosestola.it/passoraticosa.jpg"
    },
    {
      id: "emilia-077",
      luogo: "RIFUGIO MARIOTTI - LAGO SANTO PARMENSE (PR)",
      quota: 1507,
      fonte: "www.bitlineftp.com",
      immagine: "https://www.bitlineftp.com/lagosanto/webcam2.php"
    },
    {
      id: "emilia-078",
      luogo: "PRATOSPILLA (PR)",
      quota: 1350,
      fonte: "www.bitlineftp.com",
      immagine: "https://www.bitlineftp.com/pratospilla/webcam/webcam.php"
    },
    {
      id: "emilia-079",
      luogo: "RIFUGIO LAGDEI (PR)",
      quota: 1250,
      fonte: "www.bitlineftp.com",
      immagine: "https://www.bitlineftp.com/lagdei/webcam.php"
    },
    {
      id: "emilia-080",
      luogo: "SCHIA - MONTE CAIO (PR)",
      quota: 1230,
      fonte: "www.bitlineftp.com",
      immagine: "https://www.bitlineftp.com/schia/webcam1.php"
    },
    {
      id: "emilia-081",
      luogo: "BORE (PR)",
      quota: 830,
      fonte: "www.bitlineftp.com",
      immagine: "https://www.meteoparma.com/webcamftp/bore/bore.jpg"
    },
    {
      id: "emilia-082",
      luogo: "PRATI DELLA BURRAIA (FC)",
      quota: 1490,
      fonte: "www.meteo-pedemontanaforlivese.it",
      immagine: "https://www.meteo-pedemontanaforlivese.it/webcam/rifugioburraia/burraia.jpg"
    },
    {
      id: "emilia-083",
      luogo: "RIFUGIO CHALET BURRAIA (FC)",
      quota: 1360,
      fonte: "www.meteo-pedemontanaforlivese.it",
      immagine: "https://www.meteo-pedemontanaforlivese.it/webcam/burraia.jpg"
    },
    {
      id: "emilia-084",
      luogo: "MONTE FUMAIOLO (FC)",
      quota: 1146,
      fonte: "www.meteosantalberico.it",
      immagine: "https://www.meteosantalberico.it/webcam/current.jpg"
    },
    {
      id: "emilia-085",
      luogo: "BAGNO DI ROMAGNA (FC)",
      quota: 460,
      fonte: "www.lacrocina.net",
      immagine: "https://www.lacrocina.net/photo/current.jpg?time=1404027970"
    },
    {
      id: "emilia-086",
      luogo: "MIGLIANA CANTAGALLO (PO)",
      quota: 600,
      fonte: "www.meteosestola.it",
      immagine: "https://www.valbisenziometeo.it/cam_migliana/webcam.jpg"
    },
    {
      id: "emilia-087",
      luogo: "CASTEL D'AIANO (BO)",
      quota: 875,
      fonte: "www.montefenaro.com",
      immagine: "https://www.montefenaro.com/webcam/current.jpg"
    },
    {
      id: "emilia-088",
      luogo: "LATORDICELLA - CASTEL DEL RIO (BO)",
      quota: 510,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/casteldelrio/casteldelrio.jpg"
    }
  ];
}
