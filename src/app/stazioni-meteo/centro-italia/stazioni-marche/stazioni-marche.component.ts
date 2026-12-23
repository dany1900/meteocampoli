import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione } from '../../italia-meteo/province-italia.mapping';

type ReteMarche = 'Tutte' | 'Protezione Civile' | 'MeteoNetwork';
type OrdineMarche = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' | 'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' | 'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type Campo = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';
interface StazioneMarche extends StazioneMeteoSticker { codiceStazione?: string; }
interface RispostaMarche extends StazioniMeteoRisposta { cacheObsoleta?: boolean; messaggio?: string | null; errore?: string; }
interface Esito { stazioni: StazioneMarche[]; errore: string; messaggio: string; aggiornatoAlle: string | null; cacheObsoleta: boolean; }

@Component({
    imports: [SharedModule],
    selector: 'stazioni-marche',
    templateUrl: './stazioni-marche.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-marche.component.css']
})
export class StazioniMarcheComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;
  preventCache: number;
  readonly locale = ['localhost', '127.0.0.1'].includes((this.mcIsBrowser ? window.location.hostname : ''));
  readonly endpoint = '/assets/php/italiameteo.php';
  readonly urlMarche = this.locale ? '/assets/data/italiameteo-marche-snapshot.json' : this.endpoint;
  readonly urlMeteoNetwork = this.locale ? '/assets/data/italiameteo-mnw-snapshot.json' : this.endpoint;
  readonly province = provinceDellaRegione('Marche');
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly ordinamenti: Array<{ valore: OrdineMarche; etichetta: string }> = [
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
  reteSelezionata: ReteMarche = 'Tutte';
  soloRecenti = true;
  ordinamento: OrdineMarche = 'quota-desc';
  limiteVisualizzazione = 100;
  tutteLeStazioni: StazioneMarche[] = [];
  stazioniFiltrate: StazioneMarche[] = [];
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  ultimoAggiornamento: string | null = null;
  usaCacheObsoleta = false;
  duplicatiRimossi = 0;
  private richiesta?: Subscription;

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService, private http: HttpClient) {
    this.title = 'Stazioni Meteo Marche - Temperature, Pioggia e Dati - Meteo Campoli';
    this.description = 'Consulta le stazioni meteo delle Marche: temperature, minime, massime, precipitazioni e osservazioni ItaliaMeteo e MeteoNetwork con filtri condivisi.';
    this.keywords = 'stazioni meteo Marche, temperature Marche, meteo Macerata, meteo Ancona, meteo Pesaro Urbino, meteo Fermo, meteo Ascoli Piceno, precipitazioni Marche, ItaliaMeteo Marche, MeteoNetwork, Meteo Campoli';
    this.ogUrl = 'https://meteocampoli.altervista.org/stazioni-meteo/marche';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
    this.preventCache = Math.random();
  }
  ngOnInit(): void { this.utilityService.scrollToSpecifyPosition(); this.caricaStazioni(); }
  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }
  private normalizza(v: string | null | undefined): string {
    return String(v || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('it-IT').replace(/[^a-z0-9]/g, '');
  }
  private codiceProvincia(v: string | null | undefined): string | null { return codiceProvinciaItalia(v, 'Marche'); }
  /** Provincia delle postazioni DPCN il cui nome non coincide con il comune.
   * Le località ambigue e le stazioni fuori Marche restano ND.
   */
  private readonly provinceStazioniDpcn: Readonly<Record<string, string>> = {
    // Anagrafiche integrative verificate sul catasto stazioni Regione Marche.
    // Le coordinate MeteoHub di Colle ricadono nella provincia di Ancona.
    'colle': 'AN',
    // Cesano (Senigallia), provincia di Ancona.
    'cesano': 'AN',
    // Endesa e' la postazione presso Visso (MC).
    'endesa': 'MC',
    'bronzo': 'PU',
    'conca1': 'PU',
    'conca2': 'PU',
    'montevalvasseto': 'MC',
    'sangiovanni': 'AN',
    'sorti': 'MC',
    'svarchi': 'AN',
    'anconaregione': 'AN',
    'anconatorrette': 'AN',
    'arzilla': 'PU',
    'baraccola': 'AN',
    'biscubio': 'PU',
    'caglicivita': 'PU',
    'campodiegoli': 'AN',
    'camponocecchio': 'AN',
    'capodacqua': 'AP',
    'cesaneforesta': 'PU',
    'chienti2': 'MC',
    'colleponi': 'AN',
    'esanatoglia2': 'MC',
    'etevivo': 'FM',
    'fabrianocentro': 'AN',
    'fiastratribbio': 'MC',
    'fiumesino': 'AN',
    'focecesano': 'AN',
    'focechienti': 'FM',
    'focemetauro': 'PU',
    'focetesino': 'AP',
    'foglia1': 'PU',
    'foglia2': 'PU',
    'foglia3': 'PU',
    'fonteavellana': 'PU',
    'illice': 'AP',
    'isolasanbiagio': 'AP',
    'maceratamontalbano': 'MC',
    'marinadimontemarciano': 'AN',
    'metauro': 'PU',
    'misa': 'AN',
    'moie': 'AN',
    'montebovesud': 'MC',
    'montecarpegna': 'PU',
    'montenerone': 'PU',
    'montepaganuccio': 'PU',
    'montepetrano': 'PU',
    'monteprata': 'MC',
    'mozzano': 'AP',
    'musone': 'AN',
    'osimomonteragolo': 'AN',
    'passatempo': 'AN',
    'piagge': 'PU',
    'piandipieca': 'MC',
    'pianellodicagli': 'PU',
    'pievebovigliana': 'MC',
    'pinturadibolognola': 'MC',
    'pioraco2': 'MC',
    'piscinaacquasantaterme': 'AP',
    'pizzotrevescovi': 'MC',
    'poggiosanvicino': 'MC',
    'portoselpidio': 'FM',
    'potenza1': 'MC',
    'rostighello': 'PU',
    'sanbenedetto': 'AP',
    'santangeloinvado': 'PU',
    'sassotetto': 'MC',
    'serralta': 'MC',
    'serravalledicarda': 'PU',
    'sibilla': 'AP',
    'spindoli': 'MC',
    'tesino': 'AP',
    'tronto': 'AP',
    'umito': 'AP',
    'villafastiggi': 'PU',
    'villapotenza': 'MC',
  };

  private risolviProvincia(s: StazioneMarche, comune: string, nome: string): string | null {
    const api = this.codiceProvincia(s.provincia);
    if (api) return api;

    const daComune = this.codiceProvincia(provinciaComuneMNW(comune, 'Marche'));
    if (daComune) return daComune;

    const match = /\(([A-Z]{2})\)\s*$/.exec(nome);
    if (match) {
      const daNomeEsplicito = this.codiceProvincia(match[1]);
      if (daNomeEsplicito) return daNomeEsplicito;
    }

    // Il nome della stazione può essere quello del comune (es. Urbino, Jesi).
    const daNomeComune = this.codiceProvincia(provinciaComuneMNW(nome, 'Marche'));
    if (daNomeComune) return daNomeComune;

    return this.codiceProvincia(this.provinceStazioniDpcn[this.normalizza(nome)] || null);
  }

  private coincideRete(s: StazioneMarche): boolean {
    if (this.reteSelezionata === 'Tutte') return true;
    if (this.reteSelezionata === 'Protezione Civile') {
      return s.fonte === 'ItaliaMeteo Marche' || s.fonte === 'Protezione Civile';
    }
    return s.fonte === this.reteSelezionata;
  }

  private adattaMNW(s: StazioneMarche): StazioneMarche | null {
    const codice = String(s.codiceStazione || s.nome || '').trim().toLowerCase();
    if (this.normalizza(s.regione) !== 'marche' && !codice.startsWith('mrc')) return null;
    const info = METEONETWORK_STAZIONI[codice];
    const comune = String(info?.[1] || s.comune || '').trim();
    const nome = nomeStazioneMeteoNetwork(codice) || s.nome;
    return {
      ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice, nome,
      comune: comune || s.comune, regione: 'Marche', provincia: this.risolviProvincia(s, comune, nome),
      fonte: 'MeteoNetwork',
      paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
      testoLink: codice ? 'Scheda stazione' : s.testoLink
    };
  }
  private adattaDPCN(s: StazioneMarche): StazioneMarche | null {
    if (s.regione && this.normalizza(s.regione) !== 'marche') return null;
    // Le reti storiche DPCN includono stazioni dell'Alta Valmarecchia
    // oggi nella provincia di Rimini: non mostrarle come stazioni Marche.
    const localita = this.normalizza(s.nome);
    if (localita === 'casteldelci' || localita === 'pennabilli') return null;
    const comune = String(s.comune || '').trim();
    return { ...s, id: 'dpcn-marche-' + s.id, regione: 'Marche', provincia: this.risolviProvincia(s, comune, s.nome), fonte: 'Protezione Civile' };
  }
  private caricaFonte(url: string, rete: 'ItaliaMeteo Marche' | 'MeteoNetwork') {
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) {
      params = params.set('rete', rete === 'MeteoNetwork' ? 'mnw' : 'dpcn-marche').set('regione', 'Marche');
    }
    return conMappaturaMeteoNetwork(this.http.get<RispostaMarche>(url, { params }), rete === 'MeteoNetwork').pipe(
      map(risposta => {
        if (!risposta || !Array.isArray(risposta.stazioni)) throw new Error('Risposta non valida: ' + rete);
        const stazioni = risposta.stazioni.filter((s): s is StazioneMarche => !!s && s.tipo === 'meteo')
          .map(s => rete === 'MeteoNetwork' ? this.adattaMNW(s) : this.adattaDPCN(s))
          .filter((s): s is StazioneMarche => s !== null);
        return { stazioni, errore: '', messaggio: risposta.messaggio || '', aggiornatoAlle: risposta.aggiornatoAlle || null, cacheObsoleta: !!risposta.cacheObsoleta } as Esito;
      }),
      catchError(error => {
        console.error('[Stazioni Marche] Errore ' + rete, error);
        return of({ stazioni: [], errore: rete + ' non disponibile', messaggio: '', aggiornatoAlle: null, cacheObsoleta: false } as Esito);
      })
    );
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
  private timestamp(s: StazioneMarche): number {
    const ts = Date.parse(s.rilevazione || '');
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1) ? ts : Number.NEGATIVE_INFINITY;
  }
  private numeroMisure(s: StazioneMarche): number {
    const campi: Campo[] = ['temperaturaC', 'minimaC', 'massimaC', 'pioggiaOggiMm'];
    return campi.filter(c => this.misura(s, c) !== null).length;
  }
  private rimuoviDoppioni(stazioni: StazioneMarche[]): StazioneMarche[] {
    const uniche = new Map<string, StazioneMarche>();
    let singoli = 0;
    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');
      if (!nome || quota === null) { uniche.set('singola:' + singoli++, s); continue; }
      const chiave = nome + '|' + String(quota);
      const precedente = uniche.get(chiave);
      if (!precedente || this.timestamp(s) > this.timestamp(precedente) ||
        (this.timestamp(s) === this.timestamp(precedente) && this.numeroMisure(s) > this.numeroMisure(precedente))) {
        uniche.set(chiave, s);
      }
    }
    return Array.from(uniche.values());
  }
  /** Avvia le due reti in parallelo e aggiorna la griglia solo alla fine. */
  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.rispostaRicevuta = false;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.tutteLeStazioni = [];
    this.stazioniFiltrate = [];
    this.ultimoAggiornamento = null;
    this.usaCacheObsoleta = false;
    this.duplicatiRimossi = 0;

    this.richiesta = forkJoin({
      dpcn: this.caricaFonte(this.urlMarche, 'ItaliaMeteo Marche'),
      mnw: this.caricaFonte(this.urlMeteoNetwork, 'MeteoNetwork')
    }).subscribe({
      next: ({ dpcn, mnw }) => {
        this.mcZonelessCdr.markForCheck();
        const originali: StazioneMarche[] = [
          ...dpcn.stazioni,
          ...mnw.stazioni
        ];
        this.tutteLeStazioni = this.rimuoviDoppioni(originali);
        this.duplicatiRimossi = originali.length - this.tutteLeStazioni.length;

        const esiti: Esito[] = [dpcn, mnw];
        this.usaCacheObsoleta = esiti.some(x => x.cacheObsoleta);
        const date = esiti.map(x => x.aggiornatoAlle)
          .filter((x): x is string => !!x && Number.isFinite(Date.parse(x)))
          .sort((a, b) => Date.parse(b) - Date.parse(a));
        this.ultimoAggiornamento = date[0] || null;
        const errori = esiti.map(x => x.errore).filter(Boolean);
        const messaggi = esiti.map(x => x.messaggio).filter(Boolean);
        if (errori.length === esiti.length) {
          this.erroreStazioni = 'Entrambe le reti sono temporaneamente non disponibili.';
        } else if (errori.length) {
          this.avvisoStazioni = errori.join(' · ') + '. Mostro le stazioni disponibili.';
        }
        if (messaggi.length) {
          this.avvisoStazioni += (this.avvisoStazioni ? ' ' : '') + messaggi.join(' · ');
        }
        this.aggiornaFiltri();
        this.rispostaRicevuta = true;
        this.caricamentoStazioni = false;
      },
      error: error => {
        this.mcZonelessCdr.markForCheck();
        console.error('[Stazioni Marche] Errore caricamento', error);
        this.erroreStazioni = 'Impossibile completare il caricamento delle reti.';
        this.rispostaRicevuta = true;
        this.caricamentoStazioni = false;
      }
    });
  }

  get provinceDisponibili(): Array<{ valore: string; nome: string; numero: number }> {
    const conteggi: Record<string, number> = {};
    let nd = 0;
    for (const s of this.tutteLeStazioni) {
      if (!this.coincideRete(s)) continue;
      const p = this.codiceProvincia(s.provincia);
      if (p) conteggi[p] = (conteggi[p] || 0) + 1;
      else nd++;
    }
    const lista = this.province.map(p => ({ valore: p.codice, nome: p.nome + ' (' + p.codice + ')', numero: conteggi[p.codice] || 0 }));
    if (nd) lista.push({ valore: 'ND', nome: 'Provincia non determinata', numero: nd });
    return lista;
  }
  get totaleStazioniRete(): number {
    return this.tutteLeStazioni.filter(s => this.coincideRete(s)).length;
  }
  get provinciaTesto(): string {
    return this.provinciaSelezionata === 'Tutte' ? 'Tutte le province' : this.provinceDisponibili.find(p => p.valore === this.provinciaSelezionata)?.nome || 'Tutte le province';
  }
  get conteggioItaliaMeteo(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'Protezione Civile' || s.fonte === 'ItaliaMeteo Marche').length; }
  get conteggioMeteoNetwork(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'MeteoNetwork').length; }
  get ultimeRecenti(): number { return this.stazioniFiltrate.filter(s => this.isRecente(s)).length; }
  get ordinamentoTesto(): string { return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || ''; }
  get aggiornamentoTesto(): string {
    const ts = Date.parse(this.ultimoAggiornamento || '');
    if (!Number.isFinite(ts)) return 'N/D';
    return new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(ts);
  }
  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = Date.parse(s.rilevazione || '');
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1) && (Date.now() - ts) / 60000 >= -5 && (Date.now() - ts) / 60000 <= this.sogliaMinuti;
  }
  private confronta(a: StazioneMarche, b: StazioneMarche): number {
    const i = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, i);
    const segno = this.ordinamento.endsWith('-asc') ? 1 : -1;
    if (chiave === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
    const campo = (chiave === 'quota' ? 'quotaM' : chiave) as Campo;
    const av = this.misura(a, campo), bv = this.misura(b, campo);
    if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
    if (av === null) return 1;
    if (bv === null) return -1;
    return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.ricercaStazione.trim().toLocaleLowerCase('it-IT');
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      if (!this.coincideRete(s)) return false;
      const provincia = this.codiceProvincia(s.provincia);
      if (this.provinciaSelezionata === 'ND' && provincia !== null) return false;
      if (this.provinciaSelezionata !== 'Tutte' && this.provinciaSelezionata !== 'ND' && provincia !== this.provinciaSelezionata) return false;
      if (this.soloRecenti && !this.isRecente(s)) return false;
      if (ricerca && ![s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte].some(v => String(v || '').toLocaleLowerCase('it-IT').includes(ricerca))) return false;
      return true;
    }).map(s => ({ ...s, recente: this.isRecente(s) }));
    this.stazioniFiltrate.sort((a, b) => this.confronta(a, b));
  }
  cambiaProvincia(value: string): void {
    this.provinciaSelezionata = value === 'Tutte' || this.provinceDisponibili.some(p => p.valore === value) ? value : 'Tutte';
    this.aggiornaFiltri();
  }
  cambiaRete(value: string): void {
    this.reteSelezionata = value === 'Protezione Civile' || value === 'MeteoNetwork' ? value : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaFiltri();
  }
  resetFiltri(): void {
    this.ricercaStazione = '';
    this.provinciaSelezionata = 'Tutte';
    this.reteSelezionata = 'Tutte';
    this.soloRecenti = true;
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }
  get stazioniVisibili(): StazioneMarche[] { return this.stazioniFiltrate.slice(0, this.limiteVisualizzazione); }
  mostraAltre(): void { this.limiteVisualizzazione += this.passoVisualizzazione; }
  trackStazione(_index: number, s: StazioneMeteoSticker): string { return s.id; }
}
