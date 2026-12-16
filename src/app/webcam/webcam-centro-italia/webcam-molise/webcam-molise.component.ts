import { WEBCAM_V11_MOLISE } from '../../webcam-v11.data';

import { WebcamDashboardComponent } from '../../../shared/webcam-dashboard/webcam-dashboard.component';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';

@Component({
    imports: [WebcamDashboardComponent],
    selector: 'webcam-molise',
    templateUrl: './webcam-molise.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./webcam-molise.component.css']
})
export class WebcamMoliseComponent implements OnInit {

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

    this.title = 'WebCam Molise Montagna - Meteo Campoli';

    this.description =
      'Tutte le webcam del Molise ordinate per località e altitudine. ' +
      'Focus sull\'Appennino molisano, Campitello Matese, Capracotta ' +
      'e Alto Molise, con immagini e timelapse delle migliori fonti.';

    this.keywords =
      'webcam molise, webcam molise meteo campoli, ' +
      'webcam molise montagna, webcam appennino, ' +
      'webcam campitello matese, webcam capracotta, ' +
      'webcam isernia, webcam campobasso, ' +
      'webcam alto molise, web cam centro italia montagna';

    this.ogUrl =
      'www.meteocampoli.altervista.org/webcam/montagna/molise';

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

    // Webcam disponibile esclusivamente tramite HTTP.
    // Evita il blocco mixed content sulle pagine HTTPS.

    if (!this.utilityService.isHttps()) {
      this.webcam.push({
        id: 'molise-pietrabbondante',
        luogo: 'PIETRABBONDANTE (IS)',
        quota: 1027,
        fonte: 'www.meteoinmolise.com',
        immagine: 'http://195.32.24.180:1024/mjpg/video.mjpg'
      });
    }
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_MOLISE,

    // ========================================
    // PROVINCIA DI ISERNIA
    // ========================================

    {
      id: 'molise-capracotta-piazza-falconi',
      luogo: 'CAPRACOTTA - PIAZZA FALCONI (IS)',
      quota: 1421,
      fonte: 'www.meteo2.it',
      immagine: 'https://www.meteo2.it/custom/webcam/capracotta/webcam.php?0'
    },
    {
      id: 'molise-capracotta-vista-nord',
      luogo: 'CAPRACOTTA - VISTA NORD (IS)',
      quota: 1421,
      fonte: 'webcams.ventusky.com',
      immagine: 'https://webcams.ventusky.com/data/09/438808009/hour/20261101_1200.jpg?1793534643',
      storica: true
    },
    {
      id: 'molise-pescopennataro',
      luogo: 'PESCOPENNATTARO (IS)',
      quota: 1190,
      fonte: 'windy.com',
      windyId: '1692700370'
    },
    {
      id: 'molise-rionero-sannitico',
      luogo: 'RIONERO SANNITICO (IS)',
      quota: 1131,
      fonte: 'www.centrometeomolise.it',
      immagine: 'https://imgproxy.windy.com/_/full/plain/current/1239391928/original.jpg',
      windyId: '1239391928'
    },
    {
      id: 'molise-san-pietro-avellana',
      luogo: 'SAN PIETRO AVELLANA (IS)',
      quota: 1000,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900EP_00626ED82870/snap/webcam.php'
    },
    {
      id: 'molise-macchiagodena',
      luogo: 'MACCHIAGODENA (IS)',
      quota: 864,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FoscamCamera_A0E381AE92B9/snap/webcam.php'
    },
    {
      id: 'molise-castelpetroso',
      luogo: 'CASTELPETROSO (IS)',
      quota: 800,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://images-webcams.windy.com/33/1524650633/current/full/1524650633.jpg',
      windyId: '1524650633'
    },
    {
      id: 'molise-sant-angelo-pesco',
      luogo: 'SANT ANGELO DEL PESCO (IS)',
      quota: 789,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://images-webcams.windy.com/30/1267919030/current/full/1267919030.jpg',
      windyId: '1267919030'
    },
    {
      id: 'molise-pettoranello',
      luogo: 'PETTORANELLO DEL MOLISE (IS)',
      quota: 737,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://ihdns1.com/cam2.jpg'
    },
    {
      id: 'molise-acquaviva-isernia',
      luogo: 'ACQUAVIVA DI ISERNIA (IS)',
      quota: 732,
      fonte: 'www.comune.acquavivadisernia.is.it',
      immagine: 'https://images-webcams.windy.com/03/1384103403/current/full/1384103403.jpg',
      windyId: '1384103403'
    },
    {
      id: 'molise-castel-san-vincenzo',
      luogo: 'CASTEL SAN VINCENZO (IS)',
      quota: 730,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9901EP_00626E708459/snap/webcam.php'
    },
    {
      id: 'molise-bagnoli-trigno',
      luogo: 'BAGNOLI DEL TRIGNO (IS)',
      quota: 660,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E86664D/snap/webcam.php'
    },
    {
      id: 'molise-monteroduni',
      luogo: 'MONTERODUNI - PIAZZA SANT\'EUSANIO (IS)',
      quota: 231,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/60/1368738760/current/full/1368738760.jpg',
      windyId: '1368738760'
    },
    {
      id: 'molise-venafro',
      luogo: 'VENAFRO (IS)',
      quota: 222,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E863EB1/snap/webcam.php'
    },

    // ========================================
    // PROVINCIA DI CAMPOBASSO
    // ========================================

    {
      id: 'molise-campitello-matese',
      luogo: 'CAMPITELLO MATESE - SFONDO MILETTA (CB)',
      quota: 1400,
      fonte: 'www.windy.com',
      immagine: 'https://www.meteoinmolise.com/webcam/www.meteoinmolise.com/hikvision/webcam.php'
    },
    {
      id: 'molise-torella-sannio',
      luogo: 'TORELLA DEL SANNIO (CB)',
      quota: 837,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://images-webcams.windy.com/37/1643462837/current/full/1643462837.jpg',
      windyId: '1643462837'
    },
    {
      id: 'molise-monteverde-vinchiaturo',
      luogo: 'MONTEVERDE DI VINCHIATURO (CB)',
      quota: 767,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9902P_00626ED81A9F/snap/webcam.php'
    },
    {
      id: 'molise-campobasso',
      luogo: 'CAMPOBASSO (CB)',
      quota: 709,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9901EP_00626E6E50A6/snap/webcam.php'
    },
    {
      id: 'molise-campobasso-municipio',
      luogo: 'CAMPOBASSO - PIAZZA MUNICIPIO (CB)',
      quota: 701,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://webcam-meteo.net/thumb/campobasso-piazza-municipio.jpg'
    },
    {
      id: 'molise-castelmauro',
      luogo: 'CASTELMAURO (CB)',
      quota: 692,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com//webcam/FI9900P_00626E863B34/snap/webcam.php'
    },
    {
      id: 'molise-limosano',
      luogo: 'LIMOSANO (CB)',
      quota: 681,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E931AF3/snap/webcam.php'
    },
    {
      id: 'molise-salcito',
      luogo: 'BORGO DI SALCITO (CB)',
      quota: 675,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoplanet.it/layout/webcam/view/?url=https://streaming.vistalive.cloud/memfs/1286a910-9d7d-4c2f-992f-5a766c4c209d.jpg'
    },
    {
      id: 'molise-casalciprano',
      luogo: 'CASALCIPRANO (CB)',
      quota: 662,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E85DFC4/snap/webcam.php'
    },
    {
      id: 'molise-santa-croce-magliano',
      luogo: 'SANTA CROCE DI MAGLIANO (CB)',
      quota: 660,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E889D04/snap/webcam.php'
    },
    {
      id: 'molise-colle-anchise',
      luogo: 'COLLE D\'ANCHISE (CB)',
      quota: 651,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoplanet.it/layout/webcam/view/?url=https://streaming.vistalive.cloud/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg'
    },
    {
      id: 'molise-campochiaro',
      luogo: 'CAMPOCHIARO (CB)',
      quota: 650,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FoscamCamera_A0E95E6A12FA/snap/webcam.php'
    },
    {
      id: 'molise-ripalimosani',
      luogo: 'RIPALIMOSANI (CB)',
      quota: 650,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900EP_00626ED82823/snap/webcam.php'
    },
    {
      id: 'molise-casacalenda',
      luogo: 'CASACALENDA (CB)',
      quota: 650,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E866213/snap/webcam.php'
    },
    {
      id: 'molise-bonefro',
      luogo: 'BONEFRO (CB)',
      quota: 602,
      fonte: 'vedetta.org',
      immagine: 'https://images-webcams.windy.com/00/1639422000/current/full/1639422000.jpg',
      windyId: '1639422000'
    },
    {
      id: 'molise-provvidenti',
      luogo: 'PROVVIDENTI (CB)',
      quota: 570,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9901EP_00626E6F75E4/snap/webcam.php'
    },
    {
      id: 'molise-bojano',
      luogo: 'BOJANO (CB)',
      quota: 545,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/20/1674041120/current/full/1674041120.jpg',
      windyId: '1674041120'
    },
    {
      id: 'molise-palata',
      luogo: 'PALATA (CB)',
      quota: 523,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900EP_00626ED8285F/snap/webcam.php'
    },
    {
      id: 'molise-campodipietra',
      luogo: 'CAMPODIPIETRA (CB)',
      quota: 510,
      fonte: 'www.meteoindiretta.it',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E923924/snap/webcam.php'
    },
    {
      id: 'molise-gambatesa',
      luogo: 'GAMBATESA (CB)',
      quota: 470,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E923924/snap/webcam.php?fbclid=IwAR2lKiT9SmBSWZVDfHNp4wvVNQu6zaMQjsOxp83oRQGWXSYTqzi24mYgbZw'
    },
    {
      id: 'molise-larino',
      luogo: 'LARINO (CB)',
      quota: 425,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900EP_00626ED8286E/snap/webcam.php'
    },

    // ========================================
    // WEBCAM TEMPORANEAMENTE DISABILITATE
    // ========================================

    /*
    {
      id: 'molise-capracotta-prato-gentile',
      luogo: 'CAPRACOTTA - PRATO GENTILE (IS)',
      quota: 1570,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://ws1.turismometeo.it/webcam/webcam-pratogentile/FI9900P_00626E8667E5/snap/cam.jpg'
    },
    {
      id: 'molise-scapoli',
      luogo: 'SCAPOLI (IS)',
      quota: 1130,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/wp-content/uploads/2017/01/scavoli.jpg'
    },
    {
      id: 'molise-sant-angelo-grotte',
      luogo: 'SANT ANGELO IN GROTTE (IS)',
      quota: 970,
      fonte: 'cdn.skylinewebcams.com',
      immagine: 'https://cdn.skylinewebcams.com/live4560.webp'
    },
    {
      id: 'molise-castel-giudice',
      luogo: 'CASTEL DEL GIUDICE (IS)',
      quota: 800,
      fonte: 'comune.casteldelgiudice.is.it',
      immagine: 'https://w1.cdgwebcam.it/webcam.jpg'
    },
    {
      id: 'molise-cerce-maggiore',
      luogo: 'CERCE MAGGIORE (CB)',
      quota: 930,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626E8643B8/snap/webcam.php'
    },
    {
      id: 'molise-baranello',
      luogo: 'BARANELLO (CB)',
      quota: 707,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900EP_00626ED81F2E/snap/img.jpg'
    },
    {
      id: 'molise-sant-elia-pianisi',
      luogo: 'SANT\'ELIA A PIANISI (CB)',
      quota: 666,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9901EP_00626E6E51A7/snap/webcam.php'
    },
    {
      id: 'molise-ripabottoni',
      luogo: 'RIPABOTTONI (CB)',
      quota: 632,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9901EP_00626E6F7745/snap/webcam.php'
    },
    {
      id: 'molise-castropignano',
      luogo: 'CASTROPIGNANO (CB)',
      quota: 590,
      fonte: 'www.meteoinmolise.com',
      immagine: 'https://www.meteoinmolise.com/webcam/FI9900P_00626EA7D7C0/snap/webcam2.php'
    },
    */

  ];
}
