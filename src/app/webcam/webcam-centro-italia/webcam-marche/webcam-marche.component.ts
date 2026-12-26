import { WEBCAM_V11_MARCHE } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-marche',
    templateUrl: './webcam-marche.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-marche.component.css']
})
export class WebcamMarcheComponent implements OnInit {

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

    this.title = 'WebCam Marche Montagna - Meteo Campoli';

    this.description =
      'Tutte le Webcam delle Marche di montagna ordinate per località e altitudine. ' +
      'Focus sull\'Appennino marchigiano e sui Monti Sibillini, ' +
      'con immagini e timelapse delle migliori fonti meteorologiche.';

    this.keywords =
      'webcam marche, webcam marche meteo campoli, ' +
      'webcam marche montagna, webcam appennino, ' +
      'webcam monti sibillini, webcam macerata, ' +
      'webcam ascoli piceno, webcam ancona, ' +
      'webcam pesaro urbino, webcam fermo, ' +
      'web cam centro italia montagna';

    this.ogUrl =
      'www.meteocampoli.altervista.org/webcam/montagna/marche';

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
    ...WEBCAM_V11_MARCHE,
    // MC V859.68 - nuove fonti regionali
    {"luogo": "FABRIANO (AN)", "quota": 370, "fonte": "www.argalia.it", "immagine": "http://www.argalia.it/webcam.jpg", "id": "ma-v85968-a9112dd4a7df"},
    {"luogo": "MACERATA (MC)", "quota": 261, "fonte": "maceratameteo.it", "immagine": "https://maceratameteo.it/cam/maceratapiazza.jpg", "id": "ma-v85968-eaefd223b2de"},
    {"luogo": "MASSIGNANO (AP)", "quota": 120, "fonte": "www.lacasettabio.it", "immagine": "https://www.lacasettabio.it/webcam/img.jpg", "id": "ma-v85968-df5106145b7a"},
    {"luogo": "SAN COSTANZO - CAM 1 (PU)", "quota": 96, "fonte": "sancostanzometeo.it", "immagine": "https://sancostanzometeo.it/template/webcam/webcam.jpg", "id": "ma-v85968-0dd5f1e31623"},
    {"luogo": "SAN COSTANZO - CAM 2 (PU)", "quota": 96, "fonte": "sancostanzometeo.it", "immagine": "https://sancostanzometeo.it/template/webcam/webcam2.jpg", "id": "ma-v85968-75c6a29e408f"},
    {"luogo": "SENIGALLIA (AN)", "quota": 3, "fonte": "senameteo.altervista.org", "immagine": "https://senameteo.altervista.org/webcam/webcam.jpg", "id": "ma-v85968-f0ca182e66b6"},


    // ========================================
    // PROVINCIA DI MACERATA
    // ========================================

    {
      id: 'marche-frontignano-saliere',
      luogo: 'FRONTIGNANO - MONTI SIBILLINI (MC)',
      quota: 1560,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/frontignano-saliere/image.jpg'
    },
    {
      id: 'marche-bolognola-berro',
      luogo: 'PONTE DI BERRO - BOLOGNOLA (MC)',
      quota: 1510,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/bolognola-porte-berro/image.jpg'
    },
    {
      id: 'marche-sassotetto',
      luogo: 'LA CAPANNINA - SASSOTETTO (MC)',
      quota: 1420,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/sassotetto/image.jpg'
    },
    {
      id: 'marche-frontignano-torrone',
      luogo: 'FRONTIGNANO - MONTE TORRONE (MC)',
      quota: 1350,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/frontignano/image.jpg'
    },
    {
      id: 'marche-bolognola-camposcuola',
      luogo: 'CAMPO SCUOLA SCOIATTOLO - BOLOGNOLA (MC)',
      quota: 1340,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/bolognola-camposcuola/image.jpg'
    },
    {
      id: 'marche-bolognola-manardo',
      luogo: 'CASTEL MANARDO - BOLOGNOLA (MC)',
      quota: 1320,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/bolognola-castel-manardo/image.jpg'
    },
    {
      id: 'marche-bolognola-pintura',
      luogo: 'PINTURA - BOLOGNOLA (MC)',
      quota: 1260,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/bolognola-pintura/image.jpg'
    },
    {
      id: 'marche-ussita',
      luogo: 'USSITA - PIAZZA DEI CAVALLARI (MC)',
      quota: 744,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/ussita/image.jpg'
    },

    // ========================================
    // PROVINCIA DI ASCOLI PICENO
    // ========================================

    {
      id: 'marche-monte-monaco',
      luogo: 'MONTE MONACO (AP)',
      quota: 980,
      fonte: 'www.windy.com',
      immagine: 'https://webcamfocedimontemonaco.it/share/webcam.jpg'
    },
    {
      id: 'marche-pretare',
      luogo: 'PRETARE - ARQUATA DEL TRONTO (AP)',
      quota: 920,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/pretare/image.jpg'
    },

    // ========================================
    // PROVINCIA DI ANCONA
    // ========================================


    // ========================================
    // PROVINCIA DI PESARO E URBINO
    // ========================================

    {
      id: 'marche-rifugio-corsini',
      luogo: 'RIFUGIO CORSINI (PU)',
      quota: 1290,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/montenerone/image.jpg'
    },
    {
      id: 'marche-monte-nerone',
      luogo: 'MONTE NERONE (PU)',
      quota: 1290,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/sciovie-montenerone/image.jpg'
    },
    {
      id: 'marche-monte-carpegna',
      luogo: 'MONTE CARPEGNA (PU)',
      quota: 1280,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoplanet.it/layout/webcam/view/?url=https://www.eremomontecarpegna.it/public/webcam/air2.jpg'
    },

    // ========================================
    // PROVINCIA DI FERMO
    // ========================================

    {
      id: 'marche-fermo',
      luogo: 'FERMO (FM)',
      quota: 285,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/35/1661671535/current/full/1661671535.jpg',
      windyId: '1661671535'
    }

    // ========================================
    // WEBCAM TEMPORANEAMENTE DISABILITATE
    // ========================================

    /*
    ,{
      id: 'marche-piani-ragnolo',
      luogo: 'PIANI DI RAGNOLO - ACQUACANINA (MC)',
      quota: 1530,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/piani-ragnolo/image.jpg'
    },
    {
      id: 'marche-fiastra',
      luogo: 'FIASTRA (MC)',
      quota: 690,
      fonte: 'www.windy.com',
      immagine: 'https://cdn.skylinewebcams.com/live4855.webp'
    }
    */

  ];
}
