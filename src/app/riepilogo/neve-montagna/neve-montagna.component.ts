import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {StationsLiveThemeComponent} from '../../shared/meteo-ui/route-themes/stations-live-theme.component';
import {SnowRouteThemeComponent} from '../../shared/meteo-ui/route-themes/snow-route-theme.component';
import { CommonModule } from '@angular/common';
import { StickerMeteoModule } from '../../shared/sticker-meteo/sticker-meteo.module';
import { Component, OnInit, Renderer2, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { SEOService } from '../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../service/utiliy.service';
import { StazioneMeteoSticker } from '../../shared/sticker-meteo/sticker-meteo.model';

interface StazioneMeteomontRaw {
  id_staz?: string;
  campo_ril?: string;
  desc_comu?: string;
  codi_sigl_prov?: string;
  deno_sett?: string;
  codiRegi?: string;
  alt_tot_neve_cm?: string | number | null;
  alt_neve_24hh_cm?: string | number | null;
  temp_min?: string | number | null;
  temp_max?: string | number | null;
  dataUltimoRilievo?: string | null;
  geo_n_y?: number | null;
  geo_e_x?: number | null;
}
interface RispostaMeteomont {
  fonte?: string;
  aggiornamentoServer?: string;
  stazioni?: StazioneMeteomontRaw[];
  errore?: string;
}
type Zona = 'centro' | 'nord' | 'sud';
interface StazioneMeteomont {
  id: string;
  nome: string;
  comune: string;
  provincia: string;
  settore: string;
  zona: Zona;
  neveCm: number | null;
  neve24hCm: number | null;
  minima: number | null;
  massima: number | null;
  rilievo: Date | null;
  rilievoTesto: string;
  latitudine: number | null;
  longitudine: number | null;
  sticker: StazioneMeteoSticker;
}

@Component({
    imports: [StationsLiveThemeComponent, SnowRouteThemeComponent, CommonModule, StickerMeteoModule],
    selector: 'app-neve-montagna',
    templateUrl: './neve-montagna.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./neve-montagna.component.css']
})
export class NeveMontagnaComponent implements OnInit {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  title = 'Neve e Temperature Monti - Meteo Campoli';
  description = 'Monitoraggio neve al suolo, neve fresca, temperature minime e massime delle stazioni manuali Meteomont dei Carabinieri.';
  keywords = 'neve in montagna, situazione neve oggi, altezza neve, neve al suolo, neve fresca ultime 24 ore, accumuli neve, monitoraggio neve, temperature montagna, temperature minime e massime, stazioni Meteomont, Meteomont Carabinieri, rilevazioni neve, neve Appennino centrale, neve Lazio, neve Abruzzo, neve Molise, neve Marche, neve Appennino, neve Alpi, Campo Imperatore, Campo Catino, Forca d’Acero, Prati di Mezzo, innevamento Italia, Meteo Campoli';
  ogUrl = 'https://meteocampoli.altervista.org/riepilogo/neve-montagna';
  ogImage = '';
  readonly zone: Array<{ id: Zona; nome: string }> = [
    { id: 'centro', nome: 'Centro Italia' },
    { id: 'nord', nome: 'Nord Italia' },
    { id: 'sud', nome: 'Sud e Isole' }
  ];
  zonaSelezionata: Zona = 'centro';
  ricerca = '';
  soloConNeve = false;
  soloRecenti = false;
  ordinamento = 'recenti';
  caricamento = true;
  errore = '';
  datiDiRiserva = false;
  caricate: StazioneMeteomont[] = [];
  visualizzate: StazioneMeteomont[] = [];
  ultimoCaricamento: Date | null = null;
  readonly finestraRecenteOre = 48;
  readonly sogliaMinuti = (this.finestraRecenteOre + 24) * 60;
  readonly passoVisualizzazione = 24;
  limiteVisualizzazione = this.passoVisualizzazione;
  stazioniVisibili: StazioneMeteoSticker[] = [];

  constructor(
    private seo: SEOService,
    protected router: Router,
    public renderer: Renderer2,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }
  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.caricaStazioni();
  }
  caricaStazioni(): void {
    this.caricamento = true;
    this.errore = '';
    this.datiDiRiserva = false;
    this.http.get<RispostaMeteomont | StazioneMeteomontRaw[]>('/assets/php/meteomont-stazioni.php')
      .subscribe({
        next: risposta => {
        this.mcZonelessCdr.markForCheck();
          const dati = Array.isArray(risposta) ? risposta : risposta?.stazioni;
          if (!Array.isArray(dati) || !dati.length) {
            this.caricaDatiDiRiserva('La sorgente Meteomont non ha restituito stazioni.');
            return;
          }
          this.applicaDati(dati, false);
        },
        error: () => { this.mcZonelessCdr.markForCheck(); return this.caricaDatiDiRiserva('Impossibile aggiornare le stazioni Meteomont in questo momento.'); }
      });
  }
  private caricaDatiDiRiserva(messaggio: string): void {
    this.errore = messaggio;
    this.http.get<StazioneMeteomontRaw[]>('/assets/data/meteomont-stazioni-snapshot.json')
      .subscribe({
        next: dati => {
        this.mcZonelessCdr.markForCheck();
          if (Array.isArray(dati) && dati.length) { this.applicaDati(dati, true); }
          else { this.fallimentoRiserva(); }
        },
        error: () => { this.mcZonelessCdr.markForCheck(); return this.fallimentoRiserva(); }
      });
  }
  private fallimentoRiserva(): void {
    this.caricamento = false;
    this.datiDiRiserva = false;
    this.caricate = [];
    this.aggiornaFiltri();
    this.errore += ' Anche il file di riserva non è accessibile o è vuoto.';
  }
  private applicaDati(dati: StazioneMeteomontRaw[], riserva: boolean): void {
    this.caricate = dati.map((dato, index) => this.normalizza(dato, index));
    this.datiDiRiserva = riserva;
    this.ultimoCaricamento = new Date();
    this.caricamento = false;
    if (!riserva) { this.errore = ''; }
    this.aggiornaFiltri();
  }
  private normalizza(dato: StazioneMeteomontRaw, index: number): StazioneMeteomont {
    const data = this.leggiData(dato.dataUltimoRilievo);
    const id = dato.id_staz || String(index);
    const nome = dato.campo_ril || 'Stazione senza nome';
    const comune = dato.desc_comu || '';
    const provincia = dato.codi_sigl_prov || '';
    const neveCm = this.numero(dato.alt_tot_neve_cm);
    const neve24hCm = this.numero(dato.alt_neve_24hh_cm);
    const minima = this.numero(dato.temp_min);
    const massima = this.numero(dato.temp_max);
    const longitudine = typeof dato.geo_n_y === 'number' ? dato.geo_n_y : null;
    const latitudine = typeof dato.geo_e_x === 'number' ? dato.geo_e_x : null;
    const rilievoTesto = dato.dataUltimoRilievo || 'Non disponibile';
    const sticker: StazioneMeteoSticker = {
      id, tipo: 'neve', nome, comune, provincia,
      fonte: 'METEOMONT', recente: this.eRecenteData(data),
      rilevazioneTesto: rilievoTesto,
      neveCm, neve24hCm, minimaC: minima, massimaC: massima,
      paginaFonte: latitudine !== null && longitudine !== null
        ? 'https://www.google.com/maps?q=' + latitudine + ',' + longitudine : null,
      testoLink: 'Mappa'
    };
    return {
      id, nome, comune, provincia,
      settore: dato.deno_sett || '', zona: this.zonaDaRegione(dato.codiRegi),
      neveCm, neve24hCm, minima, massima, rilievo: data,
      rilievoTesto, longitudine, latitudine, sticker
    };
  }
  private zonaDaRegione(codice?: string): Zona {
    const regione = Number(codice);
    if ([9, 10, 11, 12, 13, 14].indexOf(regione) >= 0) { return 'centro'; }
    if ([15, 16, 17, 18, 19, 20].indexOf(regione) >= 0) { return 'sud'; }
    return 'nord';
  }
  private numero(valore: string | number | null | undefined): number | null {
    if (valore === null || valore === undefined) { return null; }
    const testo = String(valore).trim().replace(',', '.');
    if (!testo || testo.toUpperCase() === 'N.P.') { return null; }
    const numero = Number(testo);
    return Number.isFinite(numero) ? numero : null;
  }
  private leggiData(valore?: string | null): Date | null {
    if (!valore) { return null; }
    const parti = valore.split('/');
    if (parti.length !== 3) { return null; }
    const giorno = Number(parti[0]);
    const mese = Number(parti[1]);
    const anno = Number(parti[2]);
    const data = new Date(anno, mese - 1, giorno);
    if (data.getFullYear() !== anno || data.getMonth() !== mese - 1 || data.getDate() !== giorno) { return null; }
    return data;
  }
  selezionaZona(zona: Zona): void {
    this.zonaSelezionata = zona;
    this.aggiornaFiltri();
  }
  aggiornaFiltri(): void {
    const ricerca = this.ricerca.trim().toLocaleLowerCase('it-IT');
    this.visualizzate = this.caricate.filter(stazione => {
      if (stazione.zona !== this.zonaSelezionata) { return false; }
      if (this.soloConNeve && !(stazione.neveCm !== null && stazione.neveCm > 0)) { return false; }
      if (this.soloRecenti && !this.eRecente(stazione)) { return false; }
      if (!ricerca) { return true; }
      return [stazione.nome, stazione.comune, stazione.provincia, stazione.settore]
        .some(campo => campo.toLocaleLowerCase('it-IT').indexOf(ricerca) >= 0);
    });
    this.visualizzate.sort((a, b) => {
      if (this.ordinamento === 'neve') {
        return (b.neveCm === null ? -1 : b.neveCm) - (a.neveCm === null ? -1 : a.neveCm);
      }
      if (this.ordinamento === 'nome') { return a.nome.localeCompare(b.nome, 'it'); }
      return (b.rilievo ? b.rilievo.getTime() : 0) - (a.rilievo ? a.rilievo.getTime() : 0);
    });
    this.limiteVisualizzazione = this.passoVisualizzazione;
    this.aggiornaStazioniVisibili();
  }
  private aggiornaStazioniVisibili(): void {
    this.stazioniVisibili = this.visualizzate.slice(0, this.limiteVisualizzazione).map(s => s.sticker);
  }
  mostraAltre(): void {
    this.limiteVisualizzazione = Math.min(this.visualizzate.length, this.limiteVisualizzazione + this.passoVisualizzazione);
    this.aggiornaStazioniVisibili();
  }
  resetFiltri(): void {
    this.ricerca = '';
    this.soloConNeve = false;
    this.soloRecenti = false;
    this.ordinamento = 'recenti';
    this.aggiornaFiltri();
  }
  mostraAncheStoriche(): void {
    this.soloRecenti = false;
    this.aggiornaFiltri();
  }
  contaZona(zona: Zona): number {
    return this.caricate.filter(stazione => stazione.zona === zona).length;
  }
  get contaConNeve(): number {
    return this.visualizzate.filter(stazione => stazione.neveCm !== null && stazione.neveCm > 0).length;
  }
  get rilievoPiuRecente(): Date | null {
    return this.visualizzate.reduce<Date | null>((ultimo, stazione) =>
      stazione.rilievo && (!ultimo || stazione.rilievo > ultimo) ? stazione.rilievo : ultimo, null);
  }
  get nomeZona(): string {
    return this.zone.find(z => z.id === this.zonaSelezionata)?.nome || '';
  }
  private eRecenteData(data: Date | null): boolean {
    if (!data) { return false; }
    const ore = (Date.now() - data.getTime()) / 3600000;
    return ore >= -24 && ore <= this.finestraRecenteOre + 24;
  }
  eRecente(stazione: StazioneMeteomont): boolean {
    return this.eRecenteData(stazione.rilievo);
  }
  trackStazione(_indice: number, stazione: StazioneMeteomont): string {
    return stazione.id;
  }
  readonly trackSticker = (_indice: number, stazione: StazioneMeteoSticker): string => String(stazione.id);
}
