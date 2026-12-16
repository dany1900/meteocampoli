import { WEBCAM_V11_EMILIA } from '../webcam-v11.data';
import { WEBCAM_V11_OVEST } from '../webcam-v11.data';
import { WEBCAM_V11_EST } from '../webcam-v11.data';
import { WEBCAM_V10_EST, WEBCAM_V10_OVEST } from '../webcam-v10.data';
import { WEBCAM_V9_ALL } from './webcam-v9.data';
import { WEBCAM_V8_ALL } from './webcam-v8.data';
import { WEBCAM_V7_ALL } from './webcam-v7.data';
import { WEBCAM_VENETO_V4 } from './webcam-veneto-v4.data';
import { WEBCAM_LOMBARDIA_V4 } from './webcam-lombardia-v4.data';
import { WEBCAM_LIGURIA_LOMBARDIA } from './webcam-liguria-lombardia.data';
import { WEBCAM_PIEMONTE } from './webcam-piemonte.data';
import { WEBCAM_FRIULI } from './webcam-friuli.data';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'webcam-nord-italia',
    templateUrl: './webcam-nord-italia.component.html',
    styleUrls: ['./webcam-nord-italia.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class WebcamNordItaliaComponent implements OnInit {
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = [
    ...WEBCAM_V10_EST,
    ...WEBCAM_V11_EST,
    ...WEBCAM_V10_OVEST,
    ...WEBCAM_V11_OVEST,
    ...WEBCAM_V7_ALL,
    ...WEBCAM_V8_ALL,
    ...WEBCAM_V9_ALL,
    ...WEBCAM_VENETO_V4,
    ...WEBCAM_LOMBARDIA_V4,

    ...WEBCAM_PIEMONTE,
    ...WEBCAM_LIGURIA_LOMBARDIA,
    ...WEBCAM_FRIULI,
    {
      id: "nord-001",
      luogo: "VAL MARTELLO - GHIACCIAI DEL CEVEDALE (BZ)",
      quota: 3300,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/langenferner/current/400.jpg?1673010052"
    },
    {
      id: "nord-002",
      luogo: "RIFUGIO BICCHIERE - VAL RIDANNA (BZ)",
      quota: 3195,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/becherhaus/current/400.jpg?1673009960"
    },
    {
      id: "nord-003",
      luogo: "GHIACCIAIO DI FONTANA BIANCA - VAL D ULTIMO (BZ)",
      quota: 2955,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/weissbrunnferner/current/400.jpg?1673010020"
    },
    {
      id: "nord-004",
      luogo: "PIZ CHAVALTSCH (BZ)",
      quota: 2763,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/chavalatsch/current/400.jpg?1673010009"
    },
    {
      id: "nord-005",
      luogo: "PASSO DELLO STELVIO (BZ)",
      quota: 2700,
      fonte: "www.nordestmeteo.it",
      immagine: "https://jpeg.popso.it/webcam/webcam_online/stelviolive_04.jpg"
    },
    {
      id: "nord-006",
      luogo: "TRE CIME DI LAVAREDO - SESTO (BZ)",
      quota: 2438,
      fonte: "api.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/rifugiolocatelli-tre-cime-lavaredo/image.jpg"
    },
    {
      id: "nord-007",
      luogo: "PLAN DE CORONES (BZ)",
      quota: 2275,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/kronplatz/current/400.jpg?1673010001"
    },
    {
      id: "nord-008",
      luogo: "PASSO GARDENA (BZ)",
      quota: 2122,
      fonte: "www.altabadia.org",
      immagine: "https://wtvhspt.feratel.com/hotspot/37/6322/1.jpeg?design=v3"
    },
    {
      id: "nord-009",
      luogo: "VALLE DI TRAFOI - GHIACCIAI ORTLES (BZ)",
      quota: 2090,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/trafoi/current/400.jpg?1673010297895"
    },
    {
      id: "nord-010",
      luogo: "SAN CASSIANO (BZ)",
      quota: 1530,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/st-kassian/current/400.jpg?1673010896868"
    },
    {
      id: "nord-011",
      luogo: "MONGUELFO TESIDO (BZ)",
      quota: 1320,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/taisten/current/400.jpg?1673009998"
    },
    {
      id: "nord-012",
      luogo: "DOBBIACO - LAGO DI DOBBIACO (BZ)",
      quota: 1259,
      fonte: "altapusteria.it-wms.com",
      immagine: "https://altapusteria.it-wms.com/huge_current29.jpg"
    },
    {
      id: "nord-013",
      luogo: "SAN CANDIDO (BZ)",
      quota: 1200,
      fonte: "altapusteria.it-wms.com",
      immagine: "https://altapusteria.it-wms.com/big_panorama5.jpg"
    },
    {
      id: "nord-014",
      luogo: "MERANO (BZ)",
      quota: 780,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/meran/current/400.jpg?1673010005"
    },
    {
      id: "nord-015",
      luogo: "APPIANO (BZ)",
      quota: 620,
      fonte: "www.foto-webcam.eu",
      immagine: "https://www.foto-webcam.eu/webcam/eppan-berg/current/400.jpg?1673009996"
    },
    {
      id: "nord-016",
      luogo: "RIFUGIO LAGAZUOI - VISTA TOFANA (BL)",
      quota: 2690,
      fonte: "www.montagnaitalia.it",
      immagine: "https://www.montagnaitalia.it/webcam/original/TofanaRozes.jpg?61dd34a3-b67f-49ec-9e00-ece7082d360b"
    },
    {
      id: "nord-017",
      luogo: "PISTA TONDI DI FALORIA (BL)",
      quota: 2120,
      fonte: "webcam.faloriacristallo.it",
      immagine: "https://webcam.faloriacristallo.it/img/rfaloria.jpg?3764c398-a4c0-469a-bc69-7fad3c3d8efb"
    },
    {
      id: "nord-018",
      luogo: "RIFUGIO GALASSI (BL)",
      quota: 2018,
      fonte: "www.meteoproject.it",
      immagine: "http://www.meteoproject.it/ftp/webcam/rifugiogalassi/rifugiogalassi.jpg"
    },
    {
      id: "nord-019",
      luogo: "BORCA DI CADORE (BL)",
      quota: 1834,
      fonte: "www.dolomitiwebcam.com",
      immagine: "https://www.rifuginrete.com/rifugio/carestiato/webcam/cam.jpg"
    },
    {
      id: "nord-020",
      luogo: "MONTE AGUDO (BL)",
      quota: 1573,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monte-agudo-auronzo-di-cadore/image.jpg"
    },
    {
      id: "nord-021",
      luogo: "CORTINA D AMPEZZO (BL)",
      quota: 1224,
      fonte: "www.montagnaitalia.it",
      immagine: "https://www.montagnaitalia.it/webcam/original/cortina.jpg"
    },
    {
      id: "nord-022",
      luogo: "GHIACCIAIO PRESENA (TN)",
      quota: 2756,
      fonte: "www.pontedilegnotonale.com",
      immagine: "https://real.adamelloski.com:8100/Jpeg/0?authToken=23f6de9e-82a8-4c85-95cf-8b9b8aed6090&1673012156056"
    },
    {
      id: "nord-023",
      luogo: "MADONNA DI CAMPIGLIO (TN)",
      quota: 2500,
      fonte: "www.campiglio.it",
      immagine: "https://www.ski.it/files/getbyid/4733.jpg"
    },
    {
      id: "nord-024",
      luogo: "SASSOLUNGO (TN)",
      quota: 2413,
      fonte: "panodata.panomax.com",
      immagine: "https://panodata.panomax.com/cams/1343/sassolungo_e_sella.jpg"
    },
    {
      id: "nord-025",
      luogo: "CORTINA D AMPEZZO - CINQUE TORRI (BL)",
      quota: 2092,
      fonte: "www.dolomitisuperski.com",
      immagine: "https://live-image.panomax.com/cams/2883/5torri.jpg?69fb4d30-50a8-4b08-aa75-d472ef6480cb"
    },
    {
      id: "nord-026",
      luogo: "CANAZEI (TN)",
      quota: 1520,
      fonte: "www.dolomitiwebcam.com",
      immagine: "https://www.dolomitiwebcam.com/penia/mega.jpg"
    },
    {
      id: "nord-027",
      luogo: "PASSO DEL TONALE (BS)",
      quota: 1884,
      fonte: "www.neveitalia.it",
      immagine: "https://real.adamelloski.com/adamelloski/tonale.jpg"
    },
    {
      id: "nord-028",
      luogo: "MONTE BIANCO - PUNTA HELBRONNER (AO)",
      quota: 3462,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_courma2.jpg"
    },
    {
      id: "nord-029",
      luogo: "ALAGNA - PASSO SALATI (VC)",
      quota: 2971,
      fonte: "www.visitmonterosa.com",
      immagine: "https://www.visitmonterosa.com/phpwebcam/webcam.php?wid=2&ext=.jpg"
    },
    {
      id: "nord-030",
      luogo: "CERVINIA - PLAN MAISON (AO)",
      quota: 2550, // quota indicativa della località
      fonte: "www.cervinia.it",
      immagine: "https://cervinia-api.devtherocks.it/api/webcam/CEWC_AREA_PLANMAISON.jpg"
    },
    {
      id: "nord-031",
      luogo: "VALTOURNENCHE - SALETTE (AO)",
      quota: 2245,
      fonte: "www.cervinia.it",
      immagine: "https://cervinia-api.devtherocks.it/api/webcam/CBWC_AREA_SALETTE.jpg"
    },
    {
      id: "nord-032",
      luogo: "LA THUILE - LES SOUCHES (AO)",
      quota: 2200,
      fonte: "www.meteosystem.com",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_lathuile.jpg"
    },
    {
      id: "nord-033",
      luogo: "PASSO PICCOLO SAN BERNARDO - LA THUILE (AO)",
      quota: 2188,
      fonte: "www.meteolathuile.com",
      immagine: "https://www.meteolathuile.com/montebianco.jpg"
    },
    {
      id: "nord-034",
      luogo: "CERVINIA (AO)",
      quota: 2120,
      fonte: "www.meteosystem.com",
      immagine: "https://www.meteosystem.com/webcam/cervinia/cervinia.jpg"
    },
    {
      id: "nord-035",
      luogo: "CHAMOIS - LAGO DI LOD (AO)",
      quota: 2018,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_chamois.jpg"
    },
    {
      id: "nord-036",
      luogo: "CHAMPOLUC - VEDUTA DAL CREST (AO)",
      quota: 1935,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_champoluc.jpg"
    },
    {
      id: "nord-037",
      luogo: "COURMAYEUR (AO)",
      quota: 1704,
      fonte: "www.meteosystem.com",
      immagine: "https://www.courmayeur-montblanc.com/themes/funivie/img/webcam/meteoeye04.jpg"
    },
    {
      id: "nord-038",
      luogo: "SAINT RHEMY - CREVACOL (AO)",
      quota: 1632,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_crevacol.jpg"
    },
    {
      id: "nord-039",
      luogo: "COGNE - CATENA GRAN PARADISO (AO)",
      quota: 1544,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_cogne.jpg"
    },
    {
      id: "nord-040",
      luogo: "BRUSSON (AO)",
      quota: 1300,
      fonte: "www.lovevda.it",
      immagine: "https://www.lovevda.it/Media/Cache/Webcam/big_brusson.jpg"
    },
    {
      id: "nord-041",
      luogo: "PASSO GAVIA - VALFURVA (SO)",
      quota: 2560,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/passogavia-rifugio-berni/image.jpg"
    },
    {
      id: "nord-042",
      luogo: "MONTE VAGO (SO)",
      quota: 1910,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/montevago/livigno.jpg"
    },
    {
      id: "nord-043",
      luogo: "LIVIGNO (SO)",
      quota: 1800,
      fonte: "www.parkchaletvillage.com",
      immagine: "https://www.parkchaletvillage.com/webcam/WebCam02.jpg"
    },
    {
      id: "nord-044",
      luogo: "MADESIMO (SO)",
      quota: 1534,
      fonte: "www.weathercam.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/madesimo/madesimo.jpg"
    },
    {
      id: "nord-045",
      luogo: "BORMIO (SO)",
      quota: 1225,
      fonte: "www.webcam.valtline.it",
      immagine: "https://www.webcam.valtline.it/bormio.jpg"
    },
    {
      id: "nord-046",
      luogo: "OSSERVATORIO REGINA MARGHERITA - MONTE ROSA (VC)",
      quota: 4556,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-capanna-regina-margherita/image.jpg"
    },
    {
      id: "nord-047",
      luogo: "CAPANNA GNIFFETTI - MONTE ROSA (VC)",
      quota: 3647,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-capanna-gnifetti-nord/image.jpg"
    },
    {
      id: "nord-048",
      luogo: "RIFUGIO MANTOVA - MONTE ROSA (VC)",
      quota: 3498,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-rifugio-mantova/image.jpg"
    },
    {
      id: "nord-049",
      luogo: "RIFUGIO PASTORE - MONTE ROSA (VC)",
      quota: 1575,
      fonte: "www.scenaridigitali.com",
      immagine: "https://api.scenaridigitali.com/media/monterosa-rifugio-pastore/image.jpg"
    },
    {
      id: "nord-050",
      luogo: "BARDONECCHIA (TO)",
      quota: 1312,
      fonte: "www.meteosystem.com",
      immagine: "https://www.trinum.com/ibox/ftpcam/bardonecchia_melezet.jpg"
    },
    {
      id: "nord-051",
      luogo: "LIVIGNO - LAGO (SO)",
      quota: 1312,
      fonte: "www.meteosystem.com",
      immagine: "https://www.meteosystem.com/webcam/lagolivigno/livigno.jpg"
    },
    {
      id: "nord-052",
      luogo: "MONTE MUSINE (TO)",
      quota: 1150,
      fonte: "www.meteoproject.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/caselette/musine.jpg"
    },
    {
      id: "nord-053",
      luogo: "LIMONE - RISERVA BIANCA (CN)",
      quota: 590,
      fonte: "www.lovevda.it",
      immagine: "https://webcam.riservabianca.it/T5/"
    },
    {
      id: "nord-054",
      luogo: "FALCHETTO BRUNATE - LAGO DI COMO (CO)",
      quota: 1534,
      fonte: "www.weathercam.it",
      immagine: "https://www.meteoproject.it/ftp/webcam/falchetto/falchetto.jpg"
    },
    {
      id: "nord-055",
      luogo: "MONTE PENICE (PV)",
      quota: 1430,
      fonte: "www.linkradio.it",
      immagine: "https://www.linkradio.it/WEBCAM/PENICE/penice.jpg"
    }
  ];

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'WebCam Nord Montagna - Meteo Campoli';
    this.description = 'Webcam del Nord Italia, Alpi e Dolomiti, con filtri per regione, provincia e altitudine.';
    this.keywords = 'webcam nord, webcam nord italia, webcam nord meteo campoli, webcam nord montagna, webcam dolomiti, webcam alpi, webcam appennino';
    this.ogUrl = 'www.meteocampoli.altervista.org/webcam/nord-italia';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {}
}
