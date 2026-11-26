import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.mapping';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione } from '../../italia-meteo/province-italia.mapping';

type OrdineToscana = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' |
  'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' |
  'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type Campo = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';
interface StazioneToscana extends StazioneMeteoSticker { codiceStazione?: string; }
interface RispostaToscana extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  messaggio?: string | null;
  errore?: string;
}

@Component({
  selector: 'stazioni-toscana',
  templateUrl: './stazioni-toscana.component.html',
  styleUrls: ['./stazioni-toscana.component.css']
})
export class StazioniToscanaComponent implements OnInit, OnDestroy {
  imageLoader = true;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  preventCache: number;

  readonly locale = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  readonly endpoint = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : '/assets/php/italiameteo.php';
  readonly province = provinceDellaRegione('Toscana');
  readonly sogliaMinuti = 120;
  readonly passoVisualizzazione = 24;
  readonly ordinamenti: Array<{ valore: OrdineToscana; etichetta: string }> = [
    { valore: 'quota-desc', etichetta: 'Altitudine: più alte prima' },
    { valore: 'quota-asc', etichetta: 'Altitudine: più basse prima' },
    { valore: 'temperaturaC-desc', etichetta: 'Temperatura: più calde prima' },
    { valore: 'temperaturaC-asc', etichetta: 'Temperatura: più fredde prima' },
    { valore: 'minimaC-desc', etichetta: 'Minima: più alta prima' },
    { valore: 'minimaC-asc', etichetta: 'Minima: più bassa prima' },
    { valore: 'massimaC-desc', etichetta: 'Massima: più alta prima' },
    { valore: 'massimaC-asc', etichetta: 'Massima: più bassa prima' },
    { valore: 'pioggiaOggiMm-desc', etichetta: 'Pioggia: più piovose prima' },
    { valore: 'pioggiaOggiMm-asc', etichetta: 'Pioggia: meno piovose prima' },
    { valore: 'nome-asc', etichetta: 'Nome: A–Z' },
    { valore: 'nome-desc', etichetta: 'Nome: Z–A' }
  ];

  ricercaStazione = '';
  provinciaSelezionata = 'Tutte';
  ordinamento: OrdineToscana = 'quota-desc';
  soloRecenti = false;
  limiteVisualizzazione = 24;
  tutteLeStazioni: StazioneToscana[] = [];
  stazioniFiltrate: StazioneToscana[] = [];
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  ultimoAggiornamento: string | null = null;
  usaCacheObsoleta = false;
  duplicatiRimossi = 0;
  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.title = 'Stazioni Meteo Toscana - Meteo Campoli';
    this.description = 'Stazioni meteo Toscana: temperature, minime, massime e precipitazioni MeteoNetwork con ricerca e filtro provincia.';
    this.keywords = 'temperature toscana, meteo campoli toscana, temperature stazioni meteo toscana, stazioni meteo toscana, meteonetwork toscana';
    this.ogUrl = 'https://meteocampoli.altervista.org/stazioni-meteo/toscana';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    this.preventCache = Math.random();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.caricaStazioni();
  }

  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }

  private normalizza(value: string | null | undefined): string {
    return String(value || '').trim().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('it-IT').replace(/[^a-z0-9]/g, '');
  }

  private codiceProvincia(value: string | null | undefined): string | null {
    return codiceProvinciaItalia(value, 'Toscana');
  }

  private adattaMNW(s: StazioneToscana): StazioneToscana | null {
    const codice = String(s.codiceStazione || s.nome || '').trim().toLowerCase();
    if (this.normalizza(s.regione) !== 'toscana' && !codice.startsWith('tsc')) return null;
    const info = METEONETWORK_STAZIONI[codice];
    const nome = nomeStazioneMeteoNetwork(codice) || s.nome;
    const comune = String(info?.[1] || s.comune || '').trim();
    const siglaNelNome = /\(([A-Z]{2})\)\s*$/.exec(s.nome || '');
    const provincia = this.codiceProvincia(s.provincia) ||
      this.codiceProvincia(provinciaComuneMNW(comune, 'Toscana')) ||
      (siglaNelNome ? this.codiceProvincia(siglaNelNome[1]) : null);
    return {
      ...s,
      id: 'mnw-' + (codice || s.id), codiceStazione: codice, nome,
      comune: comune || s.comune, regione: 'Toscana', provincia,
      fonte: 'MeteoNetwork',
      paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
      testoLink: codice ? 'Scheda stazione' : s.testoLink
    };
  }

  private misura(s: StazioneMeteoSticker, campo: Campo): number | null {
    const v: unknown = s[campo];
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    let testo = v.trim().replace(/\s*(m|mm|°C|%)\s*$/i, '').trim();
    if (!testo) return null;
    if (campo === 'quotaM') testo = testo.replace(/\.(?=\d{3}(?:\D|$))/g, '');
    const numero = Number(testo.replace(',', '.'));
    return Number.isFinite(numero) ? numero : null;
  }

  private timestamp(s: StazioneToscana): number {
    const ts = Date.parse(s.rilevazione || '');
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1)
      ? ts : Number.NEGATIVE_INFINITY;
  }

  private numeroMisure(s: StazioneToscana): number {
    const campi: Campo[] = ['temperaturaC', 'minimaC', 'massimaC', 'pioggiaOggiMm'];
    return campi.filter(c => this.misura(s, c) !== null).length;
  }

  private rimuoviDoppioni(stazioni: StazioneToscana[]): StazioneToscana[] {
    const uniche = new Map<string, StazioneToscana>();
    let indice = 0;
    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');
      if (!nome || quota === null) {
        uniche.set('singola:' + indice++, s);
        continue;
      }
      const chiave = nome + '|' + String(quota);
      const precedente = uniche.get(chiave);
      if (!precedente || this.timestamp(s) > this.timestamp(precedente) ||
        (this.timestamp(s) === this.timestamp(precedente) && this.numeroMisure(s) > this.numeroMisure(precedente))) {
        uniche.set(chiave, s);
      }
    }
    return Array.from(uniche.values());
  }

  caricaStazioni(): void {
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', 'mnw').set('regione', 'Toscana');
    this.richiesta = this.http.get<RispostaToscana>(this.endpoint, { params }).subscribe({
      next: risposta => {
        this.caricamentoStazioni = false;
        this.rispostaRicevuta = true;
        if (!risposta || !Array.isArray(risposta.stazioni)) {
          this.erroreStazioni = 'Risposta MeteoNetwork non valida.';
          return;
        }
        const originali = risposta.stazioni
          .filter((s): s is StazioneToscana => !!s && s.tipo === 'meteo')
          .map(s => this.adattaMNW(s))
          .filter((s): s is StazioneToscana => s !== null);
        this.tutteLeStazioni = this.rimuoviDoppioni(originali);
        this.duplicatiRimossi = originali.length - this.tutteLeStazioni.length;
        this.ultimoAggiornamento = risposta.aggiornatoAlle || null;
        this.usaCacheObsoleta = !!risposta.cacheObsoleta;
        this.avvisoStazioni = risposta.messaggio || '';
        this.aggiornaFiltri();
      },
      error: error => {
        console.error('[Toscana] Errore MeteoNetwork', error);
        this.caricamentoStazioni = false;
        this.rispostaRicevuta = true;
        this.erroreStazioni = 'MeteoNetwork non disponibile. Controlla la risposta ItaliaMeteo.';
      }
    });
  }

  get provinceDisponibili(): Array<{ valore: string; nome: string; numero: number }> {
    const conteggi: Record<string, number> = {};
    let nd = 0;
    for (const s of this.tutteLeStazioni) {
      const p = this.codiceProvincia(s.provincia);
      if (p) conteggi[p] = (conteggi[p] || 0) + 1;
      else nd++;
    }
    const lista = this.province.map(p => ({
      valore: p.codice, nome: p.nome + ' (' + p.codice + ')', numero: conteggi[p.codice] || 0
    }));
    if (nd) lista.push({ valore: 'ND', nome: 'Provincia non determinata', numero: nd });
    return lista;
  }

  get provinciaTesto(): string {
    return this.provinciaSelezionata === 'Tutte'
      ? 'Tutte le province'
      : this.provinceDisponibili.find(p => p.valore === this.provinciaSelezionata)?.nome || 'Tutte le province';
  }

  get ultimeRecenti(): number { return this.stazioniFiltrate.filter(s => this.isRecente(s)).length; }
  get ordinamentoTesto(): string {
    return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || '';
  }
  get aggiornamentoTesto(): string {
    const ts = Date.parse(this.ultimoAggiornamento || '');
    if (!Number.isFinite(ts)) return 'N/D';
    return new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(ts);
  }
  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = Date.parse(s.rilevazione || '');
    const minuti = (Date.now() - ts) / 60000;
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1) &&
      minuti >= -5 && minuti <= this.sogliaMinuti;
  }
  private confronta(a: StazioneToscana, b: StazioneToscana): number {
    const i = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, i);
    const segno = this.ordinamento.endsWith('-asc') ? 1 : -1;
    if (chiave === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
    const campo = (chiave === 'quota' ? 'quotaM' : chiave) as Campo;
    const av = this.misura(a, campo);
    const bv = this.misura(b, campo);
    if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
    if (av === null) return 1;
    if (bv === null) return -1;
    return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.ricercaStazione.trim().toLocaleLowerCase('it-IT');
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      const provincia = this.codiceProvincia(s.provincia);
      if (this.provinciaSelezionata === 'ND' && provincia !== null) return false;
      if (this.provinciaSelezionata !== 'Tutte' && this.provinciaSelezionata !== 'ND' && provincia !== this.provinciaSelezionata) return false;
      if (this.soloRecenti && !this.isRecente(s)) return false;
      if (ricerca && ![s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte].some(
        v => String(v || '').toLocaleLowerCase('it-IT').includes(ricerca)
      )) return false;
      return true;
    }).map(s => ({ ...s, recente: this.isRecente(s) }));
    this.stazioniFiltrate.sort((a, b) => this.confronta(a, b));
  }
  cambiaProvincia(value: string): void {
    this.provinciaSelezionata = value === 'Tutte' || this.provinceDisponibili.some(p => p.valore === value)
      ? value : 'Tutte';
    this.aggiornaFiltri();
  }
  resetFiltri(): void {
    this.ricercaStazione = '';
    this.provinciaSelezionata = 'Tutte';
    this.soloRecenti = false;
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }
  get stazioniVisibili(): StazioneToscana[] {
    return this.stazioniFiltrate.slice(0, this.limiteVisualizzazione);
  }
  mostraAltre(): void { this.limiteVisualizzazione += this.passoVisualizzazione; }
  trackStazione(_index: number, s: StazioneMeteoSticker): string { return s.id; }
}
