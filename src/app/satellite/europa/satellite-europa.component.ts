import { CommonModule } from '@angular/common';
import { MeteoUiModule } from '../../shared/meteo-ui/meteo-ui.module';
import { SatelliteLeafV68Module } from '../satellite-leaf-v68.module';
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

type GruppoSatellite = 'satellite' | 'fulmini' | 'cumulate' | 'temperature' | 'sinottica' | 'radar';

@Component({
    selector: 'satellite-europa',
    templateUrl: './satellite-europa.component.html',
    styleUrls: ['../satellite.component.css', './satellite-europa-v85949.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
    imports: [CommonModule, MeteoUiModule, SatelliteLeafV68Module]
})
export class SatelliteEuropaComponent implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  imageLoaderMovimento = true;
  title = 'Radar e Satellite Europa - Meteo Campoli';
  description = 'Radar pioggia e satellite Europa: immagini delle nubi, fulmini, precipitazioni cumulate, temperature, vento e analisi sinottiche.';
  keywords = 'radar Europa, radar pioggia Europa, meteo Europa, precipitazioni Europa, Meteo Campoli';
  ogUrl = 'https://meteocampoli.altervista.org/satellite/europa';
  ogImage = '';
  preventCache = Date.now();
  urlSat = 'https://www.meteo60.fr/satellites/animation-satellite-ir-france.gif?v=' + this.preventCache;
  isHttps = !this.mcIsBrowser || (typeof location !== 'undefined' && location.protocol === 'https:');
  aggiornamentoAutomatico = true;
  ultimoAggiornamento = new Date();
  private timer?: Subscription;

  private readonly frequenze: Record<GruppoSatellite, number> = {
    satellite: 10, fulmini: 5, cumulate: 15, temperature: 10, sinottica: 60, radar: 5
  };
  private readonly gruppi: GruppoSatellite[] = [
    'satellite', 'fulmini', 'cumulate', 'temperature', 'sinottica', 'radar'
  ];
  cache: Record<GruppoSatellite, number> = {
    satellite: this.preventCache,
    fulmini: this.preventCache,
    cumulate: this.preventCache,
    temperature: this.preventCache,
    sinottica: this.preventCache,
    radar: this.preventCache
  };

  private metOfficeKeyV669 = -1;
  private metOfficeCacheV669: string[] = [];
  get metOfficeSourcesV669(): string[] {
    const key = this.cache.sinottica;
    if (key !== this.metOfficeKeyV669) {
      this.metOfficeKeyV669 = key;
      // Analyses for 00/12 UTC are published about 07:30/19:30 UTC.
      const period = 12 * 60 * 60 * 1000;
      const run = Math.floor((key - 7.5 * 60 * 60 * 1000) / period) * period;
      this.metOfficeCacheV669 = [0, 1, 2].map(n => {
        const iso = new Date(run - n * period).toISOString();
        const cycle = iso.slice(0, 13) + '00';
        return 'https://data.consumer-digital.api.metoffice.gov.uk/v1/surface-pressure/colour/' + cycle + '/FSXX00T_00.gif';
      });
    }
    return this.metOfficeCacheV669;
  }

  private fmiKeyV669 = -1;
  private fmiCacheV669: string[] = [];
  get fmiSourcesV669(): string[] {
    const key = this.cache.radar;
    if (key !== this.fmiKeyV669) {
      this.fmiKeyV669 = key;
      const step = 5 * 60 * 1000;
      const now = Math.floor(key / step) * step;
      // Start 10 minutes behind the clock; limited previous frames if not published.
      this.fmiCacheV669 = [10, 15, 20, 25, 30, 35, 40, 60].map(minutes => {
        const iso = new Date(now - minutes * 60 * 1000).toISOString().slice(0, 16);
        const stamp = iso.replace(/[-:T]/g, '');
        return 'https://cdn.fmi.fi/demos/eumetnet-web-site-radar-animator/new-images/' + stamp + '_cirrus_max_dbz.png';
      });
    }
    return this.fmiCacheV669;
  }

  constructor(private seo: SEOService, public utilityService: UtiliyService, protected router: Router) {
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
    this.urlSat = 'https://www.meteo60.fr/satellites/animation-satellite-ir-france.gif?v=' + now;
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
