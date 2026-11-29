
import { Component, OnInit } from '@angular/core';
import { SEOService } from '../../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../../service/utiliy.service';

@Component({
  selector: 'stazioni-nord-est',
  templateUrl: './stazioni-nord-est.component.html',
  styleUrls: ['./stazioni-nord-est.component.css']
})
export class StazioniNordEstComponent implements OnInit {

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  preventCache: number;

  // Sticker MeteoNetwork originali della pagina Nord Est.
  // Manteniamo tutti i codici precedenti e il relativo ordine.
  readonly stickerStorici: string[] = [
    // Trentino-Alto Adige
    'trn235', 'trn226',
    'trn236', 'trn228',
    'trn306', 'trn245',
    'trn259', 'trn023',
    'trn258', 'trn263',
    'trn282', 'trn272',

    // Veneto
    'vnt489', 'vnt344',
    'vnt133', 'vnt288',
    'vnt567', 'vnt490',
    'vnt457', 'vnt397',
    'vnt614', 'vnt296',
    'vnt092', 'vnt292',
    'vnt339', 'vnt374',
    'vnt245', 'vnt294',
    'vnt235', 'vnt491',
    'vnt291', 'vnt491',
    'vnt371', 'vnt104',
    'vnt295', 'vnt475',
    'vnt492', 'vnt449'
  ];

  get stickerStoriciRighe(): string[][] {
    const righe: string[][] = [];

    for (let i = 0; i < this.stickerStorici.length; i += 2) {
      righe.push(this.stickerStorici.slice(i, i + 2));
    }

    return righe;
  }

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService
  ) {
    this.title = 'Stazioni Meteo Nord Est - Dati';

    this.description =
      'Tutte le stazioni del nord est visualizzabili con comodi script. ' +
      'Possibilita di accedere a tutte le statistiche sempre aggiornate. ' +
      'Link ai migliori siti.';

    this.keywords =
      'temperature nord est, meteo campoli nord est, ' +
      'temperature nord est meteo campoli, ' +
      'temperature stazioni meteo nord est, ' +
      'stazioni meteo nord est, ' +
      'stazioni meteo nord est meteo campoli';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/nord-est';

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

    this.preventCache = Math.random();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
  }
}
