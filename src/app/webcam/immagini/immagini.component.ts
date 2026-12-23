import { scrollToSection } from '../../service/navigation-scroll';

import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MeteoUiModule } from '../../shared/meteo-ui/meteo-ui.module';
import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SEOService } from '../../service/seoservice.service';
import { UtiliyService } from '../../service/utiliy.service';

@Component({
    selector: 'immagini',
    imports: [MatProgressSpinnerModule, MeteoUiModule],
    templateUrl: './immagini.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./immagini.component.css']
})
export class ImmaginiComponent implements OnInit {
  imageLoader = true;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  constructor(private seo: SEOService, public utilityService: UtiliyService) {
    this.title = 'Immagini di Campoli Appennino - Foto e Panorami';
    this.description = 'Galleria fotografica di Campoli Appennino: dolina, neve, panorami degli Appennini e immagini del canyon del Lacerno.';
    this.keywords = 'immagini meteo campoli, immagini campoli, immagini stazioni meteo campoli, meteo campoli images, immagini e webcam meteo campoli, webcam meteo campoli';
    this.ogUrl = 'https://meteocampoli.altervista.org/webcam/immagini';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
  }

  vaiAllaSezione(id: string): void {
    if (typeof document === 'undefined') { return; }
    const sezione = document.getElementById('mc-gallery-' + id);
    if (sezione) {
      scrollToSection(sezione);
    }
  }
}
