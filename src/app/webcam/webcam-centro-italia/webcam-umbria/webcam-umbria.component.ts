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
    // MC V859.68 - nuove fonti regionali
    {"luogo": "FOLIGNO CENTRO - S/SW (PG)", "quota": 235, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/summit/webcam2/webcam.php", "id": "um-v85968-9b2eb04906a6"},
    {"luogo": "FOLIGNO CENTRO - SE (PG)", "quota": 235, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/summit/webcam3/webcam.php", "id": "um-v85968-51360c5555fc"},
    {"luogo": "FOLIGNO CENTRO - N (PG)", "quota": 235, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/summit/webcam4/webcam.php", "id": "um-v85968-b6e718aafb4e"},
    {"luogo": "FOLIGNO CENTRO - NE (PG)", "quota": 235, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/summit/webcam5/webcam.php", "id": "um-v85968-a7a2b9b7e79a"},
    {"luogo": "FOLIGNO FORN. HOFFMANN - E/SE (PG)", "quota": 240, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/luigi/webcam/webcam.php", "id": "um-v85968-da194467e24e"},
    {"luogo": "NOCERA UMBRA SCALO - NW (PG)", "quota": 400, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/nocera/webcam/webcam.php", "id": "um-v85968-da51e041bf56"},
    {"luogo": "PALE - W (PG)", "quota": 480, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/pale/webcam/webcam.php", "id": "um-v85968-9b3e86bd470a"},
    {"luogo": "COLFIORITO - E/NE (PG)", "quota": 760, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/profoglio/webcam/webcam.php", "id": "um-v85968-441959cc0610"},
    {"luogo": "LA FRANCA - SE (PG)", "quota": 845, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/lafranca/webcam/webcam.php", "id": "um-v85968-4bc72981de5b"},
    {"luogo": "MONTE SUBASIO - S/SE (PG)", "quota": 1280, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/subasio/webcam/webcam.php", "id": "um-v85968-a42f735b48a0"},
    {"luogo": "MONTE SERANO - NW (PG)", "quota": 1400, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/serano/webcam/webcam.php", "id": "um-v85968-c7c872744adb"},
    {"luogo": "MONTE SERANO - E (PG)", "quota": 1400, "fonte": "www.meteofoligno.it", "immagine": "https://www.meteofoligno.it/serano2/webcam/webcam.php", "id": "um-v85968-804a51551d92"},
    {"luogo": "ACQUASPARTA (TR)", "quota": 345, "fonte": "www.panoramiweb.it", "immagine": "https://www.panoramiweb.it/wp-content/acquasparta/acquasparta.jpg", "id": "um-v85968-756d7c97baf1"},
    {"luogo": "AFRILE - CAM 1 (PG)", "quota": 847, "fonte": "webcam.soluzionimeteo.it", "immagine": "https://webcam.soluzionimeteo.it/capodacqua/FoscamCamera_00626EEE0264/snap/webcam.php", "id": "um-v85968-d8cedcd28f55"},
    {"luogo": "AFRILE - CAM 2 (PG)", "quota": 847, "fonte": "webcam.soluzionimeteo.it", "immagine": "https://webcam.soluzionimeteo.it/afrile/webcam.jpg", "id": "um-v85968-28904f555844"},
    {"luogo": "APPECANO - CAM 1 (TR)", "quota": 580, "fonte": "www.appecanometeo.altervista.org", "immagine": "https://www.appecanometeo.altervista.org/foscam/FoscamCamera_E8ABFAAC8528/snap/webcam.php", "id": "um-v85968-4337b800c7d8"},
    {"luogo": "APPECANO - CAM 2 (TR)", "quota": 580, "fonte": "www.appecanometeo.altervista.org", "immagine": "https://www.appecanometeo.altervista.org/foscam/FoscamCamera_A0E714BC59FE/snap/webcam.php", "id": "um-v85968-2015d109b526"},
    {"luogo": "BOCCA SERRIOLA (PG)", "quota": 730, "fonte": "www.cittadicastellowebcam.it", "immagine": "https://www.cittadicastellowebcam.it/webcam/webcam3.jpg", "id": "um-v85968-2a983b60b615"},
    {"luogo": "CASTELDILAGO (TR)", "quota": 270, "fonte": "valnerinalive.it", "immagine": "https://valnerinalive.it/WebcamArrone/Immagini/Arrone.jpg", "id": "um-v85968-2def1c9ab045"},
    {"luogo": "CASTELLUCCIO DI NORCIA - CAM 2 (PG)", "quota": 1280, "fonte": "www.panoramiweb.it", "immagine": "https://www.panoramiweb.it/wp-content/castelluccio/webcam.php", "id": "um-v85968-4a1eaecd71f6"},
    {"luogo": "CASTIGLIONE DEL LAGO (PG)", "quota": 270, "fonte": "castiglionemeteo.altervista.org", "immagine": "https://castiglionemeteo.altervista.org/cam1/cmphoto.jpg", "id": "um-v85968-c1cce24abfa6"},
    {"luogo": "CITTÀ DI CASTELLO - CAM 1 (PG)", "quota": 285, "fonte": "www.cittadicastellowebcam.it", "immagine": "https://www.cittadicastellowebcam.it/webcam/webcam1.jpg", "id": "um-v85968-09e709b11fe6"},
    {"luogo": "CITTÀ DI CASTELLO - CAM 2 (PG)", "quota": 285, "fonte": "www.cittadicastellowebcam.it", "immagine": "https://www.cittadicastellowebcam.it/webcam/webcam4.jpg", "id": "um-v85968-3ebc18d6645b"},
    {"luogo": "CITTÀ DI CASTELLO - MOLINO ABBADIA (PG)", "quota": 636, "fonte": "www.cittadicastellowebcam.it", "immagine": "https://www.cittadicastellowebcam.it/webcam/webcam6.jpg", "id": "um-v85968-7cacf1815d34"},
    {"luogo": "COLLESCIPOLI - CAM 1 (TR)", "quota": 270, "fonte": "meteocollescipoli.altervista.org", "immagine": "https://meteocollescipoli.altervista.org/foscam3/FoscamCamera_E8ABFAAA40E7/snap/webcam.php", "id": "um-v85968-9f5b8d0dca17"},
    {"luogo": "COLLESCIPOLI - CAM 2 (TR)", "quota": 270, "fonte": "meteocollescipoli.altervista.org", "immagine": "https://meteocollescipoli.altervista.org/foscam/FoscamCamera_00626ED84DBA/snap/webcam.php", "id": "um-v85968-a24284e2310d"},
    {"luogo": "FABRO - CAM 1 (TR)", "quota": 390, "fonte": "meteofabro.altervista.org", "immagine": "https://meteofabro.altervista.org/mfwebcam/cam1/photo.jpg", "id": "um-v85968-563f9e6ca3f2"},
    {"luogo": "FONTIGNANO (PG)", "quota": 226, "fonte": "admin.meteobridge.com", "immagine": "https://admin.meteobridge.com/cam/9802254af30bce8113c67a96fd0c8dbc/cam.jpg", "id": "um-v85968-15f476928d72"},
    {"luogo": "FRACCANO (PG)", "quota": 542, "fonte": "www.cittadicastellowebcam.it", "immagine": "https://www.cittadicastellowebcam.it/webcam/webcam2.jpg", "id": "um-v85968-1e1e4e2a73b1"},
    {"luogo": "GUALDO TADINO - CAM 1 (PG)", "quota": 455, "fonte": "palazzomancinelli.lineameteo.it", "immagine": "https://palazzomancinelli.lineameteo.it/webcam2.jpg", "id": "um-v85968-584eec73cb46"},
    {"luogo": "MACERETO ALTO (PG)", "quota": 299, "fonte": "meteofontignanosud.altervista.org", "immagine": "https://meteofontignanosud.altervista.org/cam/webcam_macereto.php", "id": "um-v85968-100b20ea97f6"},
    {"luogo": "MONTE DEL LAGO (PG)", "quota": 252, "fonte": "www.panoramiweb.it", "immagine": "https://www.panoramiweb.it/wp-content/gallery/webcam.php", "id": "um-v85968-264d12408c7b"},
    {"luogo": "OLMETO (PG)", "quota": 300, "fonte": "www.osservatoriometeoesismicoperugia.it", "immagine": "https://www.osservatoriometeoesismicoperugia.it/webcam/capture1.jpg", "id": "um-v85968-eb4e398ddde6"},
    {"luogo": "PERUGIA (PG)", "quota": 493, "fonte": "www.perugiameteo.net", "immagine": "https://www.perugiameteo.net/webcam/webcam.php", "id": "um-v85968-4d97c16bc300"},
    {"luogo": "PERUGIA - OSPEDALE S.M.M. (PG)", "quota": 277, "fonte": "www.perugiameteo.net", "immagine": "https://www.perugiameteo.net/webcam5/webcam.php", "id": "um-v85968-f36b4ad0fce8"},
    {"luogo": "PERUGIA - SAN MATTEO (PG)", "quota": 510, "fonte": "www.perugiameteo.net", "immagine": "http://www.perugiameteo.net/webcam4/webcam.php", "id": "um-v85968-0008df04b7bc"},
    {"luogo": "PERUGIA - SAN PIETRO (PG)", "quota": 430, "fonte": "www.perugiameteo.net", "immagine": "https://www.perugiameteo.net/webcam2/webcam.php", "id": "um-v85968-7b16d3ce455f"},
    {"luogo": "PIEGARO (PG)", "quota": 356, "fonte": "piegarometeo.it", "immagine": "https://piegarometeo.it/meteo1/cam_1.jpg", "id": "um-v85968-5252edc30b50"},
    {"luogo": "PIEVE DI CAMPO (PG)", "quota": 260, "fonte": "meteopievedicampo.it", "immagine": "https://meteopievedicampo.it/images/webcam_meteo.jpg", "id": "um-v85968-a77a5ce61ef3"},
    {"luogo": "POGGIO PELLICCIONE (PG)", "quota": 340, "fonte": "meteoperugia.altervista.org", "immagine": "https://meteoperugia.altervista.org/webcam.jpg", "id": "um-v85968-861c399bd69d"},
    {"luogo": "RIVOTORTO DI ASSISI (PG)", "quota": 220, "fonte": "www.panoramiweb.it", "immagine": "https://www.panoramiweb.it/wp-content/assisi/webcam.php", "id": "um-v85968-1749d2d2a022"},
    {"luogo": "S. MARIA DEGLI ANGELI (PG)", "quota": 220, "fonte": "www.meteosantamaria.it", "immagine": "https://www.meteosantamaria.it/turret-old/webcam-ridotta.php", "id": "um-v85968-1804126a269d"},
    {"luogo": "SAMBUCETOLE (TR)", "quota": 270, "fonte": "sambucetolemeteo.altervista.org", "immagine": "https://sambucetolemeteo.altervista.org/FOSCAM/FoscamCamera_E8ABFAA8DCD2/snap/webcam.php", "id": "um-v85968-da2b1f42757d"},
    {"luogo": "SAN GEMINI - LOC. COLLETRAVE (TR)", "quota": 300, "fonte": "meteosangemini.altervista.org", "immagine": "https://meteosangemini.altervista.org/FOSCAM/FoscamCamera_E8ABFAAA9715/snap/webcam.php", "id": "um-v85968-682731b705c8"},
    {"luogo": "SAN GIUSTINO - CANTONE (PG)", "quota": 675, "fonte": "sangiustinometeo.altervista.org", "immagine": "https://sangiustinometeo.altervista.org/Foscam/FoscamCamera_E8ABFAA9B9B6/snap/webcam.php", "id": "um-v85968-c32b6a3621c2"},
    {"luogo": "SAN MARCO (PG)", "quota": 400, "fonte": "www.maxcesar.altervista.org", "immagine": "https://www.maxcesar.altervista.org/hslide/archivio/webcam.php", "id": "um-v85968-4a214c590372"},
    {"luogo": "TERNI NORD (TR)", "quota": 263, "fonte": "admin.meteobridge.com", "immagine": "https://admin.meteobridge.com/cam/a146e8c4dbf2cb8725249fe1b0ebc787/camplus.jpg", "id": "um-v85968-6b92f9169ed1"},
    {"luogo": "TODI - CAM 1 (PG)", "quota": 399, "fonte": "www.meteotodi.it", "immagine": "http://www.meteotodi.it/immagini/imagecam1.jpg", "id": "um-v85968-3ade76fc228a"},
    {"luogo": "TODI - CAM 2 (PG)", "quota": 399, "fonte": "www.meteotodi.it", "immagine": "http://www.meteotodi.it/immagini/imagecam2.jpg", "id": "um-v85968-8f94848ace4f"},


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
      id: 'umbria-fabro',
      luogo: 'FABRO (TR)',
      quota: 390,
      fonte: 'meteofabro.altervista.org',
      immagine: 'https://meteofabro.altervista.org/mfwebcam/cam2/photo2.jpg'
    }

    // Cascia mantenuta esclusa come nell'HTML originale.
  ];
}
