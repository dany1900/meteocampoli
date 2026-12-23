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
      
    }
  }
}

// MC_ARCHIVIO_COMPLESSIVO_V33 - unica fonte dati, usata anche dalle viste aggregate.
export function archivioAggregabile() {
  return [
    ...WEBCAM_V11_MOLISE,
    {"id":"mc-v116-capracotta-wds","luogo":"CAPRACOTTA - PANORAMA NEVE APPENNINO (IS)","quota":1421,"fonte":"neveappennino.it","sourcePage":"https://www.neveappennino.it/stazioni-meteo/meteo-capracotta/","immagine":"https://neveappennino.it/wds/webcam.php"},
    {"id":"mc-v112-capracotta-prato-gentile","luogo":"CAPRACOTTA - PRATO GENTILE STADIO DEL FONDO (IS)","quota":1573,"fonte":"www.neveappennino.it","sourcePage":"https://www.neveappennino.it/webcam/webcam-prato-gentile-le-immagini-in-hd-dalla-patria-del-fondo/","immagine":"https://www.neveappennino.it/prato_gentile/FoscamCamera_E8ABFAA5AECA/snap/webcam.php"},
    // MC_V112_EXTERNAL: schede consultabili presso la fonte, nessun download. Quote indicative.
    // MC_V110_WINDY_EMBED: player ufficiale su richiesta; quota non documentata (0).
    { id: 'mc-v110-campomarino-a14', luogo: 'CAMPOMARINO - A14 (CB)', quota: 0, fonte: 'windy.com', windyId: '1290167873', comune: 'Campomarino' },
    { id: 'mc-v110-termoli-riovivo', luogo: 'TERMOLI - A14 RIOVIVO EST (CB)', quota: 0, fonte: 'windy.com', windyId: '1670587668', comune: 'Termoli' },

    // ========================================
    // PROVINCIA DI ISERNIA
    // ========================================

    
    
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
      id: 'molise-sant-angelo-pesco',
      luogo: 'SANT ANGELO DEL PESCO (IS)',
      quota: 789,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://images-webcams.windy.com/30/1267919030/current/full/1267919030.jpg',
      windyId: '1267919030'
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
      id: 'molise-monteroduni',
      luogo: 'MONTERODUNI - PIAZZA SANT\'EUSANIO (IS)',
      quota: 231,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/60/1368738760/current/full/1368738760.jpg',
      windyId: '1368738760'
    },
    

    // ========================================
    // PROVINCIA DI CAMPOBASSO
    // ========================================

    
    {
      id: 'molise-torella-sannio',
      luogo: 'TORELLA DEL SANNIO (CB)',
      quota: 837,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://images-webcams.windy.com/37/1643462837/current/full/1643462837.jpg',
      windyId: '1643462837'
    },
    
    
    
    
    
    {
      id: 'molise-salcito',
      luogo: 'BORGO DI SALCITO (CB)',
      quota: 675,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoplanet.it/layout/webcam/view/?url=https://streaming.vistalive.cloud/memfs/1286a910-9d7d-4c2f-992f-5a766c4c209d.jpg'
    },
    
    
    {
      id: 'molise-colle-anchise',
      luogo: 'COLLE D\'ANCHISE (CB)',
      quota: 651,
      fonte: 'www.meteoplanet.it',
      immagine: 'https://www.meteoplanet.it/layout/webcam/view/?url=https://streaming.vistalive.cloud/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg'
    },
    
    
    
    
    
    {
      id: 'molise-bojano',
      luogo: 'BOJANO (CB)',
      quota: 545,
      fonte: 'www.windy.com',
      immagine: 'https://images-webcams.windy.com/20/1674041120/current/full/1674041120.jpg',
      windyId: '1674041120'
    },
    
    
    
    

    // ========================================
    // WEBCAM TEMPORANEAMENTE DISABILITATE
    // ========================================

    /*
    
    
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
    
    
    
    
    
    */

  ];
}
