import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { caricaStazioniEcowitt, unisciStazioniEcowitt } from '../../../shared/sticker-meteo/ecowitt-stazioni.adapter';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.mapping';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione, PROVINCE_PER_REGIONE, normalizzaRegione } from '../../italia-meteo/province-italia.mapping';

type OrdineGenerali = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' | 'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' | 'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type CampoNumerico = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';
interface StazioneGenerali extends StazioneMeteoSticker { codiceStazione?: string; }
interface RispostaMeteoNetwork extends StazioniMeteoRisposta { cacheObsoleta?: boolean; messaggio?: string | null; ultimoFile?: string | null; }

@Component({
  selector: 'stazioni-generali',
  templateUrl: './stazioni-generali.component.html',
  styleUrls: ['./stazioni-generali.component.css']
})
export class StazioniGeneraliComponent implements OnInit, OnDestroy {
  imageLoader = true;
  preventCache = Math.random();
  mostraStickerStorici = false;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 24;
  readonly regioni = Object.keys(PROVINCE_PER_REGIONE);
  readonly prefissiRegione: Record<string, string> = {
    abr: 'Abruzzo', bsl: 'Basilicata', clb: 'Calabria', cmp: 'Campania',
    ero: 'Emilia-Romagna', fvg: 'Friuli-Venezia Giulia', laz: 'Lazio',
    lig: 'Liguria', lmb: 'Lombardia', mrc: 'Marche', mls: 'Molise',
    mbr: 'Umbria', pgl: 'Puglia', pmn: 'Piemonte', scl: 'Sicilia',
    srd: 'Sardegna', trn: 'Trentino-Alto Adige', tsc: 'Toscana',
    vda: 'Valle d’Aosta', vnt: 'Veneto'
  };
  readonly ordinamenti: Array<{ valore: OrdineGenerali; etichetta: string }> = [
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

  reteSelezionata = 'Tutte';
  regioneSelezionata = 'Tutte';
  provinciaSelezionata = 'Tutte';
  ricercaStazione = '';
  soloRecenti = true;
  ordinamento: OrdineGenerali = 'quota-desc';
  limiteVisualizzazione = 24;
  stazioniVisibili: StazioneGenerali[] = [];
  regioniDisponibili: Array<{ nome: string; numero: number }> = [];
  provinceDisponibili: Array<{ codice: string; nome: string; numero: number }> = [];
  totaleRegione = 0;
  recenti = 0;
  tutteLeStazioni: StazioneGenerali[] = [];
  stazioniFiltrate: StazioneGenerali[] = [];
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  usaCacheObsoleta = false;
  duplicatiRimossi = 0;
  private richiesta?: Subscription;

  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService, private http: HttpClient) {
    this.title = 'Stazioni Meteo Italia - MeteoNetwork ed Ecowitt - Dati - Meteo Campoli';
    this.description = 'Stazioni MeteoNetwork in Italia e stazioni Ecowitt di Meteo Campoli, con filtri per regione e provincia, temperature, piogge e ordinamento per altitudine.';
    this.keywords = 'stazioni meteo Italia, MeteoNetwork, stazioni meteo per regione e provincia, temperature, altitudine, Meteo Campoli';
    // Mantieni qui l'URL canonico effettivo della rotta Generali se diverso.
    this.ogUrl = 'https://meteocampoli.altervista.org/stazioni-meteo/generali';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();

    setTimeout(() => {
      this.caricaStazioni();
    }, 0);
  }

  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }

  private normalizza(value: string | null | undefined): string {
    return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT').replace(/[^a-z0-9]/g, '');
  }

  private regioneStazione(s: StazioneGenerali): string {
    const daApi = normalizzaRegione(s.regione);
    if (daApi && PROVINCE_PER_REGIONE[daApi]) return daApi;
    const codice = String(s.codiceStazione || '').trim().toLowerCase();
    return this.prefissiRegione[codice.slice(0, 3)] || 'ND';
  }

  private codiceProvincia(s: StazioneGenerali): string | null {
    const regione = this.regioneStazione(s);
    if (regione === 'ND') return null;
    const daApi = codiceProvinciaItalia(s.provincia, regione);
    if (daApi) return daApi;
    const daComune = codiceProvinciaItalia(provinciaComuneMNW(s.comune || '', regione), regione);
    if (daComune) return daComune;
    const match = /\(([A-Z]{2})\)\s*$/.exec(s.nome || '');
    return match ? codiceProvinciaItalia(match[1], regione) : null;
  }

  private adattaStazione(s: StazioneGenerali): StazioneGenerali {
    const codice = String(s.codiceStazione || '').trim().toLowerCase();
    const info = codice ? METEONETWORK_STAZIONI[codice] : null;
    const nome = (codice ? nomeStazioneMeteoNetwork(codice) : null) || s.nome;
    const comune = String(info?.[1] || s.comune || '').trim();
    const arricchita: StazioneGenerali = {
      ...s, id: s.id || ('mnw-' + codice), codiceStazione: codice,
      nome, comune: comune || s.comune, fonte: 'MeteoNetwork',
      regione: normalizzaRegione(s.regione) || this.prefissiRegione[codice.slice(0, 3)] || undefined,
      paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
      testoLink: codice ? 'Scheda stazione' : s.testoLink
    };
    return { ...arricchita, provincia: this.codiceProvincia(arricchita) };
  }

  private misura(s: StazioneMeteoSticker, campo: CampoNumerico): number | null {
    const raw: unknown = s[campo];
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    if (typeof raw !== 'string') return null;
    let testo = raw.trim().replace(/\s*(mm|m|°C|%)\s*$/i, '').trim();
    if (!testo) return null;
    if (campo === 'quotaM') testo = testo.replace(/\.(?=\d{3}(?:\D|$))/g, '');
    const value = Number(testo.replace(',', '.'));
    return Number.isFinite(value) ? value : null;
  }

  private timestamp(s: StazioneGenerali): number {
    const t = Date.parse(s.rilevazione || '');
    return Number.isFinite(t) && t >= Date.UTC(2000, 0, 1) ? t : -Infinity;
  }

  private misurePresenti(s: StazioneGenerali): number {
    const campi: CampoNumerico[] = ['temperaturaC', 'minimaC', 'massimaC', 'pioggiaOggiMm'];
    return campi.filter(c => this.misura(s, c) !== null).length;
  }

  private rimuoviDoppioni(stazioni: StazioneGenerali[]): StazioneGenerali[] {
    const uniche = new Map<string, StazioneGenerali>();
    let singola = 0;
    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');
      // Non accorpare nomi omonimi di regioni differenti.
      const chiave = nome && quota !== null
        ? this.regioneStazione(s) + '|' + nome + '|' + quota
        : 'singola:' + singola++;
      const precedente = uniche.get(chiave);
      if (!precedente || this.timestamp(s) > this.timestamp(precedente) ||
        (this.timestamp(s) === this.timestamp(precedente) &&
          this.misurePresenti(s) > this.misurePresenti(precedente))) {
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
    const url = this.locale
      ? '/assets/data/italiameteo-mnw-snapshot.json'
      : '/assets/php/italiameteo.php';
    const params = this.locale ? undefined : new HttpParams()
      .set('rete', 'mnw').set('_', String(Date.now()));
    // Nessun parametro regione: servono TUTTE le stazioni MNW.
    this.rispostaRicevuta = false;
    this.usaCacheObsoleta = false;
    this.richiesta = forkJoin({
      mnw: this.http.get<RispostaMeteoNetwork>(url, { params }).pipe(timeout(55000), catchError(() => of(null))),
      ecowitt: caricaStazioniEcowitt(this.http)
    }).subscribe({
      next: ({ mnw, ecowitt }) => {
        const valida = !!mnw && Array.isArray(mnw.stazioni);
        const originali = mnw && valida ? mnw.stazioni.filter((s): s is StazioneGenerali => !!s && s.tipo === 'meteo').map(s => this.adattaStazione(s)) : [];
        const uniche = this.rimuoviDoppioni(originali);
        this.tutteLeStazioni = unisciStazioniEcowitt(uniche, ecowitt.stazioni, this.sogliaMinuti);
        this.duplicatiRimossi = originali.length + ecowitt.stazioni.length - this.tutteLeStazioni.length;
        this.usaCacheObsoleta = !!mnw?.cacheObsoleta;
        this.avvisoStazioni = [mnw?.messaggio, !valida ? 'MeteoNetwork non disponibile' : '', ecowitt.errore].filter(Boolean).join(' · ');
        this.erroreStazioni = !valida && !!ecowitt.errore ? 'Impossibile caricare le reti.' : '';
        this.aggiornaStatisticheRegioni();
        this.aggiornaStatisticheProvince();
        this.aggiornaFiltri();
        this.caricamentoStazioni = false;
        this.rispostaRicevuta = true;
      },
      error: () => {
        this.caricamentoStazioni = false;
        this.rispostaRicevuta = true;
        this.erroreStazioni = 'Impossibile completare il caricamento.';
      }
    });
  }

  get conteggioEcowitt(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'Ecowitt').length; }
  get conteggioMeteoNetwork(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'MeteoNetwork').length; }

  cambiaRete(value: string): void {
    this.reteSelezionata = ['Ecowitt', 'MeteoNetwork'].includes(value) ? value : 'Tutte';
    this.regioneSelezionata = 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }

  /** I conteggi vengono calcolati soltanto quando arrivano nuovi dati. */
  private aggiornaStatisticheRegioni(): void {
    const conteggi: Record<string, number> = {};
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && s.fonte !== this.reteSelezionata) continue;
      const regione = this.regioneStazione(s);
      conteggi[regione] = (conteggi[regione] || 0) + 1;
    }
    this.regioniDisponibili = this.regioni.map(nome => ({
      nome, numero: conteggi[nome] || 0
    }));
  }

  /** Le province si ricalcolano solo al cambio di regione o di dati. */
  private aggiornaStatisticheProvince(): void {
    const conteggi: Record<string, number> = {};
    let nonDeterminate = 0;
    let totale = 0;
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && s.fonte !== this.reteSelezionata) continue;
      if (this.regioneSelezionata !== 'Tutte' &&
        this.regioneStazione(s) !== this.regioneSelezionata) continue;
      totale++;
      const provincia = this.codiceProvincia(s);
      if (provincia) conteggi[provincia] = (conteggi[provincia] || 0) + 1;
      else nonDeterminate++;
    }
    this.totaleRegione = totale;
    // Come prima, se sono selezionate tutte le regioni, si offre
    // "Provincia non determinata"; il filtro provincia e' soprattutto regionale.
    const elenco = provinceDellaRegione(this.regioneSelezionata);
    this.provinceDisponibili = elenco.map(p => ({
      codice: p.codice, nome: p.nome, numero: conteggi[p.codice] || 0
    }));
    if (nonDeterminate) {
      this.provinceDisponibili.push({
        codice: 'ND', nome: 'Provincia non determinata', numero: nonDeterminate
      });
    }
  }

  get etichettaOrdinamento(): string { return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || ''; }
  get nomeProvinciaSelezionata(): string {
    if (this.provinciaSelezionata === 'Tutte') return 'Tutte le province';
    const p = this.provinceDisponibili.find(v => v.codice === this.provinciaSelezionata);
    return p ? p.nome + (p.codice === 'ND' ? '' : ' (' + p.codice + ')') : 'Provincia non determinata';
  }

  cambiaRegione(value: string): void {
    this.regioneSelezionata = value === 'Tutte' || this.regioni.includes(value) ? value : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  cambiaProvincia(value: string): void {
    this.provinciaSelezionata = value;
    this.aggiornaFiltri();
  }
  isRecente(s: StazioneMeteoSticker): boolean {
    const t = Date.parse(s.rilevazione || '');
    const minuti = (Date.now() - t) / 60000;
    return Number.isFinite(minuti) && minuti >= -5 && minuti <= this.sogliaMinuti;
  }
  private confronta(a: StazioneGenerali, b: StazioneGenerali): number {
    const separatore = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, separatore);
    const segno = this.ordinamento.endsWith('-asc') ? 1 : -1;
    if (chiave === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
    const campo = (chiave === 'quota' ? 'quotaM' : chiave) as CampoNumerico;
    const av = this.misura(a, campo), bv = this.misura(b, campo);
    if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
    if (av === null) return 1;
    if (bv === null) return -1;
    return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.normalizza(this.ricercaStazione);
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      if (this.reteSelezionata !== 'Tutte' && s.fonte !== this.reteSelezionata) return false;
      if (this.regioneSelezionata !== 'Tutte' && this.regioneStazione(s) !== this.regioneSelezionata) return false;
      if (this.provinciaSelezionata !== 'Tutte' &&
        (this.codiceProvincia(s) || 'ND') !== this.provinciaSelezionata) return false;
      if (this.soloRecenti && !this.isRecente(s)) return false;
      if (ricerca && ![s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte, this.regioneStazione(s)]
        .some(v => this.normalizza(v).includes(ricerca))) return false;
      return true;
    }).map(s => ({ ...s, recente: this.isRecente(s) }));
    this.stazioniFiltrate.sort((a, b) => this.confronta(a, b));
    this.recenti = this.stazioniFiltrate.filter(s => s.recente === true).length;
    this.aggiornaStazioniVisibili();
  }
  resetFiltri(): void {
    this.reteSelezionata = 'Tutte';
    this.regioneSelezionata = 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.ricercaStazione = '';
    this.soloRecenti = true;
    this.ordinamento = 'quota-desc';
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  private aggiornaStazioniVisibili(): void {
    this.stazioniVisibili = this.stazioniFiltrate.slice(0, this.limiteVisualizzazione);
  }
  mostraAltre(): void {
    this.limiteVisualizzazione += this.passoVisualizzazione;
    this.aggiornaStazioniVisibili();
  }
  alternaStickerStorici(): void {
    this.mostraStickerStorici = !this.mostraStickerStorici;
  }
  trackStazione(_i: number, s: StazioneMeteoSticker): string { return s.id; }
}
