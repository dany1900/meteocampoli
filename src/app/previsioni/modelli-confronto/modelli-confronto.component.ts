import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, Input, OnInit, OnDestroy, Renderer2 } from '@angular/core';
import { SEOService } from '../../service/seoservice.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UtiliyService } from '../../service/utiliy.service';
import { ModelliCostants, ModelliTypeCostants } from '../../shared/constants/stazioni-meteo.constants';
import { Subscription } from 'rxjs';

@Component({
    selector: 'modelli-confronto',
    templateUrl: './modelli-confronto.component.html',
    styleUrls: ['./modelli-confronto.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class ModelliConfrontoComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  @Input() modello: any;
  imageLoader = true;
  title = '';
  description = '';
  keywords = 'modelli meteo, GFS, ECMWF, GEM, mappe previsionali, 500 hPa, 850 hPa, precipitazioni';
  ogUrl = '';
  ogImage = '';
  modelsRun = '00';
  tipoModello: string;
  tipoModelloQuery = 1;
  vista: 'animatore' | 'griglia' | 'confronto' = 'animatore';
  ore = Array.from({length: 41}, (_, i) => i * 6);
  coppie = Array.from({length: 21}, (_, i) => this.ore.slice(i * 2, i * 2 + 2));
  indice = 0;
  velocita = 500;
  inRiproduzione = false;
  ripeti = false;
  caricamento = true;
  errore = false;
  zoom = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private routeSub?: Subscription;
  private generazione = 0;
  private distrutto = false;
  private immagini = new Map<string, Promise<boolean>>();
  srcAttuale = '';
  srcSeconda = '';
  sinistra = 4;
  destra = 2;
  parametri = [{id:4,nome:'Precipitazioni'},{id:2,nome:'Temperatura 850 hPa'},{id:1,nome:'500 hPa'}];
  nome(id: number): string { return this.parametri.find(p => p.id === id)?.nome || ''; }
  cambiaParametro(lato: string, id: number): void {
    if (!this.parametri.some(p => p.id === id)) return;
    this.ferma();
    if (lato === 'sinistra') this.sinistra = id; else this.destra = id;
    this.srcAttuale = ''; this.srcSeconda = ''; this.seleziona(this.indice);
  }
  async schermoIntero(el: HTMLElement): Promise<void> {
    if (!this.mcIsBrowser) return;
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await el.requestFullscreen(); } catch { this.zoom = !this.zoom; this.mcZonelessCdr.markForCheck(); }
  }

  constructor(private seo: SEOService, public utilityService: UtiliyService,
              public renderer: Renderer2, private activeRouted: ActivatedRoute,
              private router: Router) {}

  ngOnInit(): void {
    this.routeSub = this.activeRouted.data.subscribe(data => {
        this.mcZonelessCdr.markForCheck();
      this.ferma();
      this.modello = data.modello || this.modello;
      this.tipoModello = data.tipo;
      this.modelsRun = this.calculateRunModel();
      if (this.vista === 'confronto') { this.sinistra = this.tipoModelloQuery; this.destra = this.sinistra === 2 ? 4 : 2; }
      this.immagini.clear();
      this.aggiornaSeo();
      if (this.mcIsBrowser) {
        this.seleziona(0);
      } else {
        this.indice = 0;
        this.srcAttuale = this.urlMappa(this.ore[0]);
        this.caricamento = false;
        this.errore = false;
      }
    });
    this.utilityService.scrollToSpecifyPosition();
  }

  ngOnDestroy(): void {
    this.distrutto = true;
    this.ferma();
    this.generazione++;
    this.routeSub?.unsubscribe();
    this.immagini.clear();
  }

  get runs(): string[] {
    return this.modello === ModelliCostants.GFS ? ['00','06','12','18'] : ['00','12'];
  }
  get nomeParametro(): string {
    return this.tipoModelloQuery === 1 ? '500 hPa' : this.tipoModelloQuery === 2 ? '850 hPa' : 'Precipitazioni';
  }
  get ora(): number { return this.ore[this.indice]; }
  get ultimoIndice(): number { return this.ore.length - 1; }

  private aggiornaSeo(): void {
    const modello = String(this.modello || '').toUpperCase();
    const area = 'Italia ed Europa';

    if (this.tipoModelloQuery === 1) {
      this.title = `Mappe Meteo ${modello} 500 hPa - Meteo Campoli`;
      this.description = `Mappe ${modello} a 500 hPa per ${area}: temperatura, geopotenziale ed evoluzione atmosferica. Consulta i run e anima le carte previsionali.`;
      this.keywords = `${modello} 500 hPa, mappe meteo, geopotenziale 500 hPa, temperatura in quota, modelli meteo, Italia, Europa, Meteo Campoli`;
    } else if (this.tipoModelloQuery === 2) {
      this.title = `Mappe Meteo ${modello} 850 hPa - Meteo Campoli`;
      this.description = `Mappe ${modello} a 850 hPa per ${area}: temperature in quota ed evoluzione delle masse d’aria. Consulta i run e anima le carte previsionali.`;
      this.keywords = `${modello} 850 hPa, mappe meteo, temperatura 850 hPa, isoterme, masse d’aria, modelli meteo, Italia, Europa, Meteo Campoli`;
    } else {
      this.title = `Precipitazioni ${modello} - Meteo Campoli`;
      this.description = `Mappe delle precipitazioni ${modello} per ${area}. Consulta le emissioni e anima le carte per seguire l’evoluzione delle precipitazioni previste.`;
      this.keywords = `precipitazioni ${modello}, mappe pioggia, previsioni precipitazioni, modelli meteo, Italia, Europa, Meteo Campoli`;
    }

    this.ogUrl = 'https://meteocampoli.altervista.org' + this.router.url.split('?')[0].split('#')[0];
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  calculateRunModel(): string {
    const h = new Date().getUTCHours();
    this.tipoModelloQuery = this.tipoModello === ModelliTypeCostants.HPA_500 ? 1 :
      this.tipoModello === ModelliTypeCostants.HPA_850 ? 2 : 4;
    // Orari UTC prudenziali, non una conferma della pubblicazione del run.
    if (this.modello === ModelliCostants.GFS) {
      return h >= 22 ? '18' : h >= 16 ? '12' : h >= 10 ? '06' : h >= 4 ? '00' : '18';
    }
    return h >= 19 || h < 7 ? '12' : '00';
  }

  urlMappa(ora: number, parametro = this.tipoModelloQuery): string {
    return `https://www.wetterzentrale.de/maps/${this.modello}OPEU${this.modelsRun}_${ora}_${parametro}.png`;
  }

  private precarica(url: string): Promise<boolean> {
    const esistente = this.immagini.get(url);
    if (esistente) { return esistente; }
    const richiesta = new Promise<boolean>(resolve => {
      const img = new Image();
      let concluso = false;
      const completa = (ok: boolean) => {
        if (concluso) { return; }
        concluso = true;
        clearTimeout(timeout);
        img.onload = null;
        img.onerror = null;
        resolve(ok);
      };
      const timeout = setTimeout(() => completa(false), 12000);
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (typeof img.decode === 'function') { img.decode().then(() => completa(true), () => completa(false)); }
        else { completa(true); }
      };
      img.onerror = () => completa(false);
      img.src = url;
    });
    this.immagini.set(url, richiesta);
    richiesta.then(ok => { if (!ok && this.immagini.get(url) === richiesta) { this.immagini.delete(url); } });
    return richiesta;
  }

  async seleziona(indice: number): Promise<void> {
    if (!this.mcIsBrowser) { return; }
    const ticket = ++this.generazione;
    const prossimo = Math.max(0, Math.min(this.ultimoIndice, Math.round(indice)));
    const confronto = this.vista === 'confronto';
    const url = this.urlMappa(this.ore[prossimo], confronto ? this.sinistra : this.tipoModelloQuery);
    const seconda = confronto ? this.urlMappa(this.ore[prossimo], this.destra) : '';
    this.caricamento = true;
    this.errore = false;
    const [ok, ok2] = await Promise.all([this.precarica(url), seconda ? this.precarica(seconda) : Promise.resolve(true)]);
    if (this.distrutto || ticket !== this.generazione) { return; }
    this.indice = prossimo;
    this.srcAttuale = ok ? url : '';
    this.srcSeconda = ok2 ? seconda : ''; 
    this.caricamento = false;
    this.errore = !ok || !ok2;
    this.mcZonelessCdr.markForCheck();
    if (!ok || !ok2) { this.ferma(); return; }
    // Solo due carte successive: evita decine di richieste simultanee.
    for (let i = prossimo + 1; i <= Math.min(prossimo + 2, this.ultimoIndice); i++) {
      this.precarica(this.urlMappa(this.ore[i], confronto ? this.sinistra : this.tipoModelloQuery));
      if (confronto) this.precarica(this.urlMappa(this.ore[i], this.destra));
    }
    if (this.inRiproduzione) { this.programma(); }
  }

  private programma(): void {
    this.annullaTimer();
    if (!this.inRiproduzione || this.caricamento) { return; }
    this.timer = setTimeout(() => {
      if (!this.inRiproduzione) { return; }
      if (this.indice === this.ultimoIndice) {
        if (this.ripeti) { this.seleziona(0); } else { this.ferma(); }
      } else { this.seleziona(this.indice + 1); }
    }, this.velocita);
  }

  private annullaTimer(): void {
    if (this.timer !== undefined) { clearTimeout(this.timer); this.timer = undefined; }
  }
  ferma(): void { this.inRiproduzione = false; this.annullaTimer(); this.mcZonelessCdr.markForCheck(); }
  playPausa(): void {
    if (this.inRiproduzione) { this.ferma(); return; }
    if (this.caricamento) { return; }
    this.inRiproduzione = true;
    if (this.errore) { this.seleziona(this.indice); }
    else if (this.indice === this.ultimoIndice) { this.seleziona(0); }
    else { this.programma(); }
  }
  vai(indice: number): void { this.ferma(); this.seleziona(indice); }
  cambiaRun(run: string): void {
    if (this.runs.indexOf(run) === -1) { return; }
    this.ferma(); this.modelsRun = run; this.zoom = false;
    this.srcAttuale = ''; this.srcSeconda = ''; this.indice = 0; this.immagini.clear(); this.seleziona(0);
  }
  cambiaVelocita(valore: string): void {
    const ms = Number(valore);
    if ([250,500,750,1000,1500].indexOf(ms) === -1) { return; }
    this.velocita = ms;
    if (this.inRiproduzione) { this.programma(); }
  }
  cambiaVista(vista: 'animatore' | 'griglia' | 'confronto'): void {
    this.ferma(); this.zoom = false;
    if (vista === 'confronto' && this.vista !== 'confronto') {
      this.sinistra = this.tipoModelloQuery;
      this.destra = this.sinistra === 2 ? 4 : 2;
    }
    this.vista = vista;
    this.generazione++; this.srcAttuale = ''; this.srcSeconda = '';
    if (vista !== 'griglia') this.seleziona(this.indice);
  }
  erroreImmagine(): void { this.errore = true; this.srcAttuale = ''; this.ferma(); }
  toggleClass(event: any, classe: string): void {
    if (event.target.classList.contains(classe)) { this.renderer.removeClass(event.target, classe); }
    else { this.renderer.addClass(event.target, classe); }
  }
}
