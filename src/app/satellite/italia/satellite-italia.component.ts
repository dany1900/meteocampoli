import { CommonModule } from '@angular/common';
import { MeteoUiModule } from '../../shared/meteo-ui/meteo-ui.module';
import { SatelliteLeafV68Module } from '../satellite-leaf-v68.module';
import { SatelliteRadarV509Component } from '../satellite-radar-v509.component';
import { scrollToSection } from '../../service/navigation-scroll';
import { inject as mcPeriodicInject, NgZone as McPeriodicZone, ChangeDetectorRef } from '@angular/core';
import { mcPeriodicTimer } from '../../service/meteo-periodic';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { SEOService } from '../../service/seoservice.service';
import { UtiliyService } from '../../service/utiliy.service';
import { Subscription } from 'rxjs';

type GruppoSatellite = 'satellite' | 'fulmini' | 'cumulate' | 'radar' | 'temperature' | 'sinottica';

@Component({
    selector: 'satellite-italia',
    templateUrl: './satellite-italia.component.html',
    styleUrls: ['../satellite.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [CommonModule, MeteoUiModule, SatelliteLeafV68Module, SatelliteRadarV509Component]
})
export class SatelliteItaliaComponent implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  imageLoaderMovimento = true;
  title = 'Radar e Satellite Italia - Meteo Campoli';
  description = 'Radar pioggia e satellite Italia: immagini Meteosat, fulmini, precipitazioni cumulate, temperature osservate e analisi sinottiche.';
  keywords = 'radar Italia, radar pioggia Italia, meteo Italia, precipitazioni Italia, Meteo Campoli';
  ogUrl = 'https://meteocampoli.altervista.org/satellite/italia';
  ogImage = '';
  preventCache = Date.now();
  isHttps = !this.mcIsBrowser || (typeof location !== 'undefined' && location.protocol === 'https:');
  aggiornamentoAutomatico = true;
  ultimoAggiornamento = new Date();
  private timer?: Subscription;

  private readonly frequenze: Record<GruppoSatellite, number> = {
    satellite: 10, fulmini: 5, cumulate: 15, radar: 5, temperature: 10, sinottica: 60
  };
  private readonly gruppi: GruppoSatellite[] = [
    'satellite', 'fulmini', 'cumulate', 'radar', 'temperature', 'sinottica'
  ];
  cache: Record<GruppoSatellite, number> = {
    satellite: this.preventCache,
    fulmini: this.preventCache,
    cumulate: this.preventCache,
    radar: this.preventCache,
    temperature: this.preventCache,
    sinottica: this.preventCache
  };

  constructor(private seo: SEOService, public utilityService: UtiliyService) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    if (this.mcIsBrowser) {
      this.timer = mcPeriodicTimer(this.mcPeriodicZone, 30000, 30000).subscribe(() => this.aggiornaSeNecessario());
    }
  }

  ngOnDestroy(): void {
    this.timer?.unsubscribe();
  }

  aggiornaImmagini(): void {
    const now = Date.now();
    this.gruppi.forEach(gruppo => this.cache[gruppo] = now);
    this.aggiornaRiferimenti(now);
  }

  private aggiornaSeNecessario(): void {
    if (!this.aggiornamentoAutomatico || (typeof document !== 'undefined' && document.hidden)) { return; }
    const now = Date.now();
    let aggiornato = false;
    this.gruppi.forEach(gruppo => {
      if (now - this.cache[gruppo] >= this.frequenze[gruppo] * 60000) {
        this.cache[gruppo] = now;
        aggiornato = true;
      }
    });
    if (aggiornato) { this.aggiornaRiferimenti(now); }
  }

  private aggiornaRiferimenti(now: number): void {
    this.preventCache = now;
    this.ultimoAggiornamento = new Date(now);
    this.mcCdr.markForCheck();
  }

  cambiaAggiornamento(event: Event): void {
    this.aggiornamentoAutomatico = (event.target as HTMLInputElement).checked;
    if (this.aggiornamentoAutomatico) { this.aggiornaSeNecessario(); }
  }

  vaiAllaSezione(id: string): void {
    if (typeof document === 'undefined') { return; }
    const sezione = document.getElementById('mc-sat-' + id);
    if (!sezione || typeof window === 'undefined') { return; }
    scrollToSection(sezione);
  }
}
