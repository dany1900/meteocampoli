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
import { Router } from '@angular/router';
import { SEOService } from '../../service/seoservice.service';
import { UtiliyService } from '../../service/utiliy.service';
import { Subscription } from 'rxjs';

type GruppoSatellite = 'satellite' | 'fulmini' | 'cumulate' | 'radar' | 'temperature' | 'sinottica';

@Component({
    selector: 'satellite-generale',
    templateUrl: './satellite-generale.component.html',
    styleUrls: ['../satellite.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [CommonModule, MeteoUiModule, SatelliteLeafV68Module, SatelliteRadarV509Component]
})
export class SatelliteGeneraleComponent implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  imageLoaderMovimento = true;
  title = 'Radar Pioggia e Satellite Meteo - Meteo Campoli';
  description = 'Radar pioggia, satellite meteo e fulmini in tempo reale. Monitora precipitazioni, temperature, vento e immagini Meteosat in Italia ed Europa.';
  keywords = 'radar pioggia, radar precipitazioni, radar meteo Italia, satellite meteo, meteosat, fulmini in tempo reale, precipitazioni Italia, Meteo Campoli';
  ogUrl = 'https://meteocampoli.altervista.org/satellite/generale';
  ogImage = '';
  urlSat = '';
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
    satellite: this.preventCache, fulmini: this.preventCache,
    cumulate: this.preventCache, radar: this.preventCache,
    temperature: this.preventCache, sinottica: this.preventCache
  };

  constructor(private seo: SEOService, public utilityService: UtiliyService, protected router: Router) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    this.urlSat = 'https://www.meteo60.fr/satellites/animation-satellite-ir-france.gif?v=' + this.cache.satellite;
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
    this.urlSat = 'https://www.meteo60.fr/satellites/animation-satellite-ir-france.gif?v=' + this.cache.satellite;
    this.mcCdr.markForCheck();
  }

  cambiaAggiornamento(event: Event): void {
    this.aggiornamentoAutomatico = (event.target as HTMLInputElement).checked;
    if (this.aggiornamentoAutomatico) { this.aggiornaSeNecessario(); }
  }

  vaiAllaSezione(id: string): void {
    if (typeof document === 'undefined') { return; }
    const sezione = document.getElementById('mc-sat-' + id + '-heading') ||
      document.getElementById('mc-sat-' + id) ||
      document.getElementById(id) || document.getElementById(id + '-section');
    if (!sezione || typeof window === 'undefined') { return; }
    scrollToSection(sezione);
  }
}
