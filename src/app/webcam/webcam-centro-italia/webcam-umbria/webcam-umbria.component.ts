import { WEBCAM_V11_UMBRIA } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-umbria',
    templateUrl: './webcam-umbria.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-umbria.component.css']
})
export class WebcamUmbriaComponent implements OnInit {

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
    this.title = 'WebCam Umbria Montagna - Meteo Campoli';

    this.description =
      'Tutte le Webcam umbre di montagna ordinate per localita. ' +
      'Descrizione e altitudine facilmente visualizzabili. ' +
      'Focus sull\'appennino con link alle migliori fonti.';

    this.keywords =
      'webcam umbria, webcam umbria meteo campoli, ' +
      'webcam umbria montagna, webcam appennino meteo campoli, ' +
      'web cam centro italia montagna, webcam perugia, webcam terni';

    this.ogUrl =
      'www.meteocampoli.altervista.org/webcam/montagna/umbria';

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
    {"id": "mrl-v85937-053", "luogo": "FABRO (TR)", "quota": 390, "fonte": "admin.meteobridge.com", "immagine": "https://admin.meteobridge.com/cam/974efe5780eca570a1f578fc3a34f187/camplus.jpg"},
    {"id": "mrl-v85937-055", "luogo": "FABRO - LOC. COLONNETTA (TR)", "quota": 253, "fonte": "content.meteobridge.com", "immagine": "https://content.meteobridge.com/cam/b7c057ff79b04dd333c68ae34f3e0e73/camplus.jpg"},
    {"id": "mrl-v85937-127", "luogo": "PORANO (TR)", "quota": 457, "fonte": "www.meteoporano.it", "immagine": "https://www.meteoporano.it/Webcam.jpg"},

    ...WEBCAM_V11_UMBRIA,

    // ========================================
    // PROVINCIA DI PERUGIA
    // ========================================

    {
      id: 'umbria-sigillo-monte-cucco',
      luogo: 'SIGILLO - MONTE CUCCO (PG)',
      quota: 1500,
      fonte: 'www.windy.com',
      immagine: 'https://imgproxy.windy.com/_/full/plain/current/1679961305/original.jpg',
      windyId: '1679961305'
    },
    {
      id: 'umbria-castelluccio',
      luogo: 'CASTELLUCCIO DI NORCIA (PG)',
      quota: 1452,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/castelluccio/image.jpg'
    },
    {
      id: 'umbria-castelluccio-paese',
      luogo: 'CASTELLUCCIO DI NORCIA - PAESE (PG)',
      quota: 1452,
      fonte: 'www.panoramiweb.it',
      immagine: 'https://www.panoramiweb.it/wp-content/redentore/webcam.php?r=0.8432520650696577'
    },
    {
      id: 'umbria-gualdo-tadino',
      luogo: 'GUALDO TADINO (PG)',
      quota: 1348,
      fonte: 'https://turismo.tadino.it',
      immagine: 'https://vololiberoserrasanta.it/sintwind/current1.jpg'
    },
    {
      id: 'umbria-monte-cucco-mainardi',
      luogo: 'MONTE CUCCO - RIFUGIO MAINARDI (PG)',
      quota: 1100,
      fonte: 'www.panoramiweb.it',
      immagine: 'https://www.panoramiweb.it/wp-content/09.m/montecucco.jpg?r=0.8806074531979238'
    },
    {
      id: 'umbria-valsorda',
      luogo: 'RIFUGIO MONTE MAGGIO - VALSORDA (PG)',
      quota: 1035,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/valsorda/image.jpg'
    },
    {
      id: 'umbria-monteleone-spoleto',
      luogo: 'MONTELEONE DI SPOLETO (PG)',
      quota: 933,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/94/1417213094/current/full/1417213094.jpg',
      windyId: '1417213094'
    },
    {
      id: 'umbria-colfiorito',
      luogo: 'COLFIORITO (PG)',
      quota: 762,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/31/1201548631/current/full/1201548631.jpg',
      windyId: '1201548631'
    },
    {
      id: 'umbria-san-giustino',
      luogo: 'SAN GIUSTINO (PG)',
      quota: 531,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/32/1571308932/current/full/1571308932.jpg',
      windyId: '1571308932'
    },
    {
      id: 'umbria-perugia-nord-est',
      luogo: 'PERUGIA - NORD EST (PG)',
      quota: 493,
      fonte: 'www.perugiameteo.it',
      immagine: 'https://images-webcams.windy.com/89/1615741389/current/full/1615741389.jpg',
      windyId: '1615741389'
    },
    {
      id: 'umbria-perugia',
      luogo: 'PERUGIA (PG)',
      quota: 432,
      fonte: 'www.perugiameteo.it',
      immagine: 'https://images-webcams.windy.com/32/1308908032/current/full/1308908032.jpg',
      windyId: '1308908032'
    },
    {
      id: 'umbria-assisi-basilica',
      luogo: 'ASSISI - BASILICA (PG)',
      quota: 360,
      fonte: 'www.webcamtaxi.com',
      immagine: 'https://images-webcams.windy.com/51/1553858151/current/full/1553858151.jpg',
      windyId: '1553858151'
    },
    {
      id: 'umbria-piegaro',
      luogo: 'PIEGARO (PG)',
      quota: 322,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/07/1387223607/current/full/1387223607.jpg',
      windyId: '1387223607'
    },
    {
      id: 'umbria-todi',
      luogo: 'TODI (PG)',
      quota: 310,
      fonte: 'www.scenaridigitali.com',
      immagine: 'https://api.scenaridigitali.com/media/todi-istituto-ciuffelli/image.jpg'
    },
    {
      id: 'umbria-magione',
      luogo: 'MAGIONE - MONTE DEL LAGO (PG)',
      quota: 300,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/08/1650494408/current/full/1650494408.jpg',
      windyId: '1650494408'
    },
    {
      id: 'umbria-foligno',
      luogo: 'FOLIGNO (PG)',
      quota: 234,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/67/1647459667/current/full/1647459667.jpg',
      windyId: '1647459667'
    },
    {
      id: 'umbria-santa-maria-angeli',
      luogo: 'SANTA MARIA DEGLI ANGELI (PG)',
      quota: 217,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/40/1555610640/current/full/1555610640.jpg',
      windyId: '1555610640'
    },

    // ========================================
    // PROVINCIA DI TERNI
    // ========================================

    {
      id: 'umbria-montegabbione',
      luogo: 'MONTEGABBIONE (TR)',
      quota: 594,
      fonte: 'www.ilcastellodimontegabbione.it',
      immagine: 'https://www.ilcastellodimontegabbione.it/Web%20Cam%20Meteo%20Montegabbione/Immagini/image00.jpg'
    },
    {
      id: 'umbria-fabro',
      luogo: 'FABRO (TR)',
      quota: 390,
      fonte: 'meteofabro.altervista.org',
      immagine: 'https://meteofabro.altervista.org/mfwebcam/cam2/photo2.jpg'
    }

    // Cascia mantenuta esclusa come nell'HTML originale.
  ];
}
