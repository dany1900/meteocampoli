import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';
import {environment} from '../../../environments/environment';

@Component({
    selector: 'curiosita',
    templateUrl: './curiosita.component.html',
    styleUrls: ['./curiosita.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class CuriositaComponent implements OnInit {

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  environmentsProd: any;

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    this.title = 'Curiosita - Meteo Campoli';
    this.description = 'Curiosità varie sulla metereoogia. Compreso di monitoraggio qualità dell aria, descrizione estremi meteo ed anomalie pioggia.';
    this.keywords = 'curiosita campoli, curiosita meteo campoli, info e curiosita meteo campoli, monitor sole meteo campoli, qualita aria campoli appennino, qualita aria meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/info/curiosita';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.environmentsProd = environment.production;
  }
}
