import { WEBCAM_V11_TOSCANA } from '../../webcam-v11.data';
import { WEBCAM_V10_TOSCANA } from '../../webcam-v10.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-toscana',
    templateUrl: './webcam-toscana.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-toscana.component.css']
})
export class WebcamToscanaComponent implements OnInit {

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly webcam = archivioAggregabile();

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService
  ) {

    this.title = 'WebCam Toscana Montagna - Meteo Campoli';

    this.description =
      'Tutte le Webcam toscane di montagna ordinate per località e altitudine. ' +
      'Focus sull\'Appennino toscano, Abetone, Monte Amiata, Casentino ' +
      'e Alpi Apuane, con immagini e timelapse delle migliori fonti.';

    this.keywords =
      'webcam toscana, webcam toscana meteo campoli, ' +
      'webcam toscana montagna, webcam appennino, ' +
      'webcam abetone, webcam monte amiata, webcam casentino, ' +
      'webcam pistoia, webcam firenze, webcam arezzo, ' +
      'webcam grosseto, webcam siena, webcam pisa, ' +
      'webcam massa carrara, webcam alpi apuane, ' +
      'web cam centro italia montagna';

    this.ogUrl =
      'www.meteocampoli.altervista.org/webcam/montagna/toscana';

    this.ogImage = '';

    this.seo.updateMetaInfo(
      this.title,
      this.description,
      this.keywords,
      this.ogUrl,
      this.ogImage
    );

    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    {"id": "mrl-v85937-041", "luogo": "CASTELL AZZARA - LOC. SELVENA (GR)", "quota": 685, "fonte": "zarameteo.altervista.org", "immagine": "https://zarameteo.altervista.org/selvena/webcam.php"},
    {"id": "mrl-v85937-089", "luogo": "MONTE AMIATA - VETTA (GR)", "quota": 1678, "fonte": "www.panoramiweb.it", "immagine": "http://www.panoramiweb.it/wp-content/vettamiata/webcam.php"},
    {"id": "mrl-v85937-090", "luogo": "MONTE AMIATA - VETTA (GR)", "quota": 1678, "fonte": "meteoaquesio.altervista.org", "immagine": "https://meteoaquesio.altervista.org/gg/FI9900P_00626EA28907/snap/webcam.php"},
    {"id": "mrl-v85937-091", "luogo": "MONTE AMIATA - VETTA (GR)", "quota": 1678, "fonte": "www.panoramiweb.it", "immagine": "http://www.panoramiweb.it/wp-content/vettamiata/webcam1.php"},
    {"id": "mrl-v85937-128", "luogo": "PRATO DELLE MACINAIE (GR)", "quota": 1385, "fonte": "lemacinaie.it", "immagine": "https://lemacinaie.it/webcam-macinaie2.php"},

    ...WEBCAM_V11_TOSCANA,
    ...WEBCAM_V10_TOSCANA,

    // ========================================
    // PROVINCIA DI PISTOIA
    // ========================================

    {
      id: 'toscana-monte-gomito',
      luogo: 'MONTE GOMITO (PT)',
      quota: 1891,
      fonte: 'www.meteosestola.it',
      immagine: 'https://www.meteosestola.it/abetone/abetone.jpg'
    },
    {
      id: 'toscana-doganaccia',
      luogo: 'DOGANACCIA (PT)',
      quota: 1530,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://embed.skylinewebcams.com/media.php?id=1427&w=450'
    },
    {
      id: 'toscana-abetone-val-di-luce',
      luogo: 'ABETONE - VAL DI LUCE (PT)',
      quota: 1430,
      fonte: 'paesaggidigitali.it',
      immagine: 'https://paesaggidigitali.it/webcam/valdiluce-small.jpg'
    },
    {
      id: 'toscana-abetone-piazzale',
      luogo: 'ABETONE - PIAZZALE (PT)',
      quota: 1388,
      fonte: 'paesaggidigitali.it',
      immagine: 'https://paesaggidigitali.it/webcam/abetone-small.jpg'
    },

    // ========================================
    // PROVINCIA DI FIRENZE
    // ========================================

    {
      id: 'toscana-monte-secchieta',
      luogo: 'MONTE SECCHIETTA (FI)',
      quota: 1449,
      fonte: 'www.wifisiena.altervista.org',
      immagine: 'https://www.wifisiena.altervista.org/secchieta-3.jpg'
    },
    {
      id: 'toscana-consuma-pelago',
      luogo: 'CONSUMA - PELAGO (FI)',
      quota: 1058,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-passo-della-consuma_ant.webp'
    },
    {
      id: 'toscana-passo-raticosa',
      luogo: 'PASSO DELLA RATICOSA (FI)',
      quota: 968,
      fonte: 'www.meteowebcam.eu',
      immagine: 'https://www.meteosestola.it/passoraticosa.jpg'
    },
    {
      id: 'toscana-muraglione',
      luogo: 'MURAGLIONE (FI)',
      quota: 907,
      fonte: 'www.meteo-pedemontanaforlivese.it',
      immagine: 'https://www.meteo-pedemontanaforlivese.it/webcam/muraglione/passo-muraglione.jpg'
    },
    {
      id: 'toscana-passo-futa',
      luogo: 'PASSO DELLA FUTA (FI)',
      quota: 903,
      fonte: 'www.meteosystem.com',
      immagine: 'https://www.meteosystem.com/webcam/passofuta/futa.jpg'
    },
    {
      id: 'toscana-valle-diaterna',
      luogo: 'VALLE DEL DIATERNA - FIORENZUOLA (FI)',
      quota: 770,
      fonte: 'www.meteowebcam.eu',
      immagine: 'https://www.meteosestola.it/diaterna.jpg'
    },
    {
      id: 'toscana-pietrapiana',
      luogo: 'PIETRAPIANA (FI)',
      quota: 500,
      fonte: 'www.reggelloambiente.it',
      immagine: 'https://www.reggelloambiente.it/webcam/pietrapiana-ovest.jpg'
    },
    {
      id: 'toscana-case-lori',
      luogo: 'CASE LORI - PONTASSIEVE (FI)',
      quota: 430,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-case-lori-pontassieve_ant.webp'
    },

    // ========================================
    // PROVINCIA DI GROSSETO
    // ========================================

    {
      id: 'toscana-amiata-parcheggio',
      luogo: 'MONTE AMIATA - PARCHEGGIO (GR)',
      quota: 1700,
      fonte: 'www.rifugiovetta.it',
      immagine: 'https://www.rifugiovetta.it/webcam-parcheggi.php'
    },
    {
      id: 'toscana-amiata-rifugio-vetta',
      luogo: 'MONTE AMIATA - RIFUGIO VETTA (GR)',
      quota: 1700,
      fonte: 'www.rifugiovetta.it',
      immagine: 'https://www.rifugiovetta.it/webcam.php'
    },
    {
      id: 'toscana-amiata-prato-macinaie',
      luogo: 'MONTE AMIATA - PRATO MACINAIE (GR)',
      quota: 1385,
      fonte: 'www.lemacinaie.it',
      immagine: 'https://www.lemacinaie.it/webcam-macinaie.php'
    },
    {
      id: 'toscana-castell-azzara',
      luogo: 'CASTELL\'AZZARA (GR)',
      quota: 815,
      fonte: 'meteoaquesio.altervista.org',
      immagine: 'https://meteoaquesio.altervista.org/zara/FI9901EP_00626E8BFD17/snap/webcam.php'
    },
    {
      id: 'toscana-selvena',
      luogo: 'SELVENA (GR)',
      quota: 685,
      fonte: 'zarameteo.altervista.org',
      immagine: 'https://images-webcams.windy.com/23/1556366223/current/full/1556366223.jpg',
      windyId: '1556366223'
    },

    // ========================================
    // PROVINCIA DI AREZZO
    // ========================================

    {
      id: 'toscana-pratomagno',
      luogo: 'PRATOMAGNO (AR)',
      quota: 1400,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-pratomagno_ant.webp'
    },
    {
      id: 'toscana-passo-consuma',
      luogo: 'PASSO DELLA CONSUMA (AR)',
      quota: 1050,
      fonte: 'www.passodellaconsuma.it',
      immagine: 'https://www.passodellaconsuma.it/images/consuma000M.jpg'
    },
    {
      id: 'toscana-badia-prataglia',
      luogo: 'BADIA PRATAGLIA - RISTORANTE IL CAPANNO (AR)',
      quota: 1010,
      fonte: 'www.meteobibbiena.it',
      immagine: 'https://www.meteobibbiena.it/webcam_badia/webcam.php'
    },
    {
      id: 'toscana-montemignaio',
      luogo: 'MONTEMIGNAIO (AR)',
      quota: 739,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-montemignaio_ant.webp'
    },
    {
      id: 'toscana-raggiolo',
      luogo: 'RAGGIOLO (AR)',
      quota: 610,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-raggiolo_ant.webp'
    },
    {
      id: 'toscana-pratovecchio',
      luogo: 'PRATOVECCHIO (AR)',
      quota: 440,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-pratovecchio_ant.webp'
    },
    {
      id: 'toscana-reggello',
      luogo: 'REGGELLO (AR)',
      quota: 400,
      fonte: 'www.firenzemeteo.it',
      immagine: 'https://www.firenzemeteo.it/webcam/appennino/toscana/img/webcam-reggello_ant.webp'
    },

    // ========================================
    // PROVINCIA DI SIENA
    // ========================================

    {
      id: 'toscana-abbadia-san-salvatore',
      luogo: 'ABBADIA SAN SALVATORE (SI)',
      quota: 855,
      fonte: 'www.meteoamiata.it',
      immagine: 'https://www.meteoamiata.it/webcam/FI9900P_00626E923A3D/snap/webcam.php'
    },

    // ========================================
    // PROVINCIA DI PISA
    // ========================================

    {
      id: 'toscana-pisa',
      luogo: 'PISA (PI)',
      quota: 7,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/94/1481026994/current/full/1481026994.jpg',
      windyId: '1481026994'
    },

    // ========================================
    // PROVINCIA DI MASSA CARRARA
    // ========================================

    {
      id: 'toscana-monte-bosta',
      luogo: 'MONTE BOSTA (MS)',
      quota: 870,
      fonte: 'www.meteoapuane.it',
      immagine: 'https://www.meteoapuane.it/webcam/montebosta.jpg'
    }

    // ========================================
    // WEBCAM TEMPORANEAMENTE DISABILITATE
    // ========================================

    /*
    ,{
      id: 'toscana-vallombrosa',
      luogo: 'VALLOMBROSA (FI)',
      quota: 1000,
      fonte: 'www.meteosystem.com',
      immagine: 'https://www.meteosystem.com/webcam/vallombrosa/vallombrosa.jpg'
    },
    {
      id: 'toscana-saturnia',
      luogo: 'SATURNIA (GR)',
      quota: 538,
      fonte: 'www.meteowebcam.eu',
      immagine: 'http://www.bellezzedellatoscana.it/photos/Saturnia/grandi/Saturnia_(GR)_www.bellezzedellatoscana.it_010.jpg'
    },
    {
      id: 'toscana-san-casciano',
      luogo: 'SAN CASCIANO (PI)',
      quota: 957,
      fonte: 'www.meteowebcam.eu',
      immagine: 'https://www.camperlife.it/sites/default/files/uploads/REGIONI/Toscana/siena/sancasciano_bagni/castello-fighine_san-casciano-bagni-camper.jpg'
    },
    {
      id: 'toscana-volterra',
      luogo: 'VOLTERRA (PI)',
      quota: 531,
      fonte: 'www.meteowebcam.eu',
      immagine: 'https://www.borgolacasaccia.it/uploadedfiles/immagini/dove-siamo/volterra.jpg'
    },
    {
      id: 'toscana-montepulciano',
      luogo: 'MONTEPULCIANO (SI)',
      quota: 293,
      fonte: 'www.osservatorioadstatuas.it',
      immagine: 'https://images-webcams.windy.com/41/1642540141/current/full/1642540141.jpg',
      windyId: '1642540141'
    }
    */

  ];
}
