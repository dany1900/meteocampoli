import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, merge, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.mapping';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione } from '../../italia-meteo/province-italia.mapping';

type ReteFiltro = 'Tutte' | 'MeteoNetwork' | 'Protezione Civile';
type Ordinamento = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' |
  'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' |
  'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type CampoMisura = 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm' | 'quotaM';
interface Stazione extends StazioneMeteoSticker { codiceStazione?: string; }
interface Risposta extends StazioniMeteoRisposta { errore?: string; messaggio?: string | null; }
interface Esito { stazioni: Stazione[]; errore: string; messaggio: string; }

/**
 * Mapping locale per le stazioni della rete Protezione Civile Basilicata.
 * Le sigle sono assegnate a stazioni identificate, non ai toponimi generici
 * in altre regioni. Il campo `provincia` dell'API resta prioritario.
 */
const PROVINCE_STAZIONI_BASILICATA: Readonly<Record<string, string>> = {
  // Associazioni geografiche delle stazioni Protezione Civile Basilicata.
  // Nomi normalizzati: rimangono validi anche con punti, trattini o spazi diversi.
  // Provincia di Potenza (PZ)
  'abriolaasellatapierfaone': 'PZ',
  'terranovadipollino': 'PZ',
  'castelsaraceno': 'PZ',
  'anzi': 'PZ',
  'vagliodibasilicata': 'PZ',
  'pescopagano': 'PZ',
  'tramutola': 'PZ',
  'sanfele': 'PZ',
  'albanodilucania': 'PZ',
  'snicola': 'PZ',
  'brienza': 'PZ',
  'lagonegro': 'PZ',
  'guardiaperticara': 'PZ',
  'laurenzana': 'PZ',
  'avigliano': 'PZ',
  'lagopesole': 'PZ',
  'forenza': 'PZ',
  'tito': 'PZ',
  'murolucano': 'PZ',
  'bellasantoniocasalini': 'PZ',
  'picerno': 'PZ',
  'potenzaqa': 'PZ',
  'marsiconuovo': 'PZ',
  'monticchiobagni': 'PZ',
  'rotonda': 'PZ',
  'potenza': 'PZ',
  'vietri': 'PZ',
  'roccanova': 'PZ',
  'noepoli': 'PZ',
  'ripacandida': 'PZ',
  'grumentopontelamarmora': 'PZ',
  'mtevulture': 'PZ',
  'melfi': 'PZ',
  'oppidolucano': 'PZ',
  'palazzosgervasio': 'PZ',
  'tatella': 'PZ',
  'episcopiapizzutello': 'PZ',
  'fmelandrosangelolefratte': 'PZ',
  'venosa': 'PZ',
  'venosaetg': 'PZ',
  'montemilone': 'PZ',
  'lavello': 'PZ',
  'castrocucco': 'PZ',
  'maratea': 'PZ',
  // Provincia di Matera (MT)
  'gorgoglione': 'MT',
  'tricarico': 'MT',
  'salandra': 'MT',
  'grassano': 'MT',
  'irsina': 'MT',
  'ferrandina': 'MT',
  'matera': 'MT',
  'tursi': 'MT',
  'smauroforte': 'MT',
  'sinniavalsinni': 'MT',
  'cracopeschiera': 'MT',
  'montescaglioso': 'MT',
  'bradanopontecolonna': 'MT',
  'sgiuliano': 'MT',
  'torreaccio': 'MT',
  'cavoness106': 'MT',
  'sinniss106': 'MT',
  'pontebradano': 'MT',
  'bradanofreatimetro': 'MT',
  'terramontonata': 'MT',
};

@Component({
  selector: 'stazioni-basilicata',
  templateUrl: './stazioni-basilicata.component.html',
  styleUrls: ['./stazioni-basilicata.component.css']
})
export class StazioniBasilicataComponent implements OnInit, OnDestroy {
  imageLoader = false;
  preventCache = Math.random();
  readonly locale = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  readonly sogliaMinuti = 120;
  readonly passoVisualizzazione = 24;
  readonly province = provinceDellaRegione('Basilicata');
  readonly stickerStorici: string[] = [
    'bsl023', 'bsl020', 'bsl026', 'bsl008', 'bsl031', 'bsl030', 'bsl032', 'bsl014'
  ];
  get stickerStoriciRighe(): string[][] {
    const righe: string[][] = [];
    for (let i = 0; i < this.stickerStorici.length; i += 2) righe.push(this.stickerStorici.slice(i, i + 2));
    return righe;
  }
  readonly ordinamenti: Array<{ valore: Ordinamento; etichetta: string }> = [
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
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteFiltro = 'Tutte';
  ricercaStazione = '';
  soloRecenti = !this.locale;
  ordinamento: Ordinamento = 'quota-desc';
  limiteVisualizzazione = this.passoVisualizzazione;
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  tutteLeStazioni: Stazione[] = [];
  stazioniFiltrate: Stazione[] = [];
  private richiesta?: Subscription;

  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService, private http: HttpClient) {
    this.seo.updateMetaInfo(
      'Stazioni Meteo Basilicata - Meteo Campoli',
      'Stazioni meteo Basilicata: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e Protezione Civile.',
      'stazioni meteo basilicata, temperature basilicata, meteonetwork basilicata, protezione civile basilicata',
      'https://meteocampoli.altervista.org/stazioni-meteo/basilicata', ''
    );
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }
  ngOnInit(): void { this.utilityService.scrollToSpecifyPosition(); this.caricaStazioni(); }
  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }
  private normalizza(v: unknown): string {
    return String(v ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  private codiceMnw(s: Stazione): string {
    const valori = [s.codiceStazione, s.nome, s.id];
    for (const valore of valori) {
      const m = String(valore || '').toLowerCase().match(/bsl\d+/);
      if (m) return m[0];
    }
    return '';
  }
  /** Cerca la provincia dalla risposta, dall'anagrafica nazionale e dal catalogo regionale. */
  private risolviProvincia(s: Stazione, comune: string, nome: string): string | null {
    const daApi = codiceProvinciaItalia(s.provincia, 'Basilicata');
    if (daApi) return daApi;

    const daComune = codiceProvinciaItalia(
      provinciaComuneMNW(comune, 'Basilicata'), 'Basilicata'
    );
    if (daComune) return daComune;

    // Alcune reti riportano esplicitamente la sigla tra parentesi nel nome.
    const sigla = /\(([A-Z]{2})\)\s*$/.exec(nome || '');
    if (sigla) {
      const daSigla = codiceProvinciaItalia(sigla[1], 'Basilicata');
      if (daSigla) return daSigla;
    }

    // Una stazione può chiamarsi esattamente come il comune (Matera, Potenza...).
    const daNome = codiceProvinciaItalia(
      provinciaComuneMNW(nome, 'Basilicata'), 'Basilicata'
    );
    if (daNome) return daNome;

    // Stazioni con nome abbreviato, località o denominazione del sensore.
    return codiceProvinciaItalia(
      PROVINCE_STAZIONI_BASILICATA[this.normalizza(nome)] || null,
      'Basilicata'
    );
  }

  private adatta(s: Stazione, rete: 'mnw' | 'dpcn'): Stazione | null {
    if (s.regione && this.normalizza(s.regione) !== 'basilicata' &&
      !(rete === 'mnw' && this.codiceMnw(s))) return null;

    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);
      if (!codice && this.normalizza(s.regione) !== 'basilicata') return null;
      const info = METEONETWORK_STAZIONI[codice];
      const comune = String(info?.[1] || s.comune || '').trim();
      const nome = nomeStazioneMeteoNetwork(codice) || s.nome;
      const provincia = this.risolviProvincia(s, comune, nome);
      return { ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice,
        nome, comune: comune || s.comune, provincia, regione: 'Basilicata', fonte: 'MeteoNetwork',
        paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink };
    }

    // Castellaneta si trova in provincia di Taranto (Puglia): non è una
    // stazione lucana, anche se presente nell'estrazione dpcn-basilicata.
    if (this.normalizza(s.nome) === 'castellaneta') return null;

    const comune = String(s.comune || '').trim();
    const provincia = this.risolviProvincia(s, comune, s.nome);
    return { ...s, id: 'dpcn-basilicata-' + s.id,
      regione: 'Basilicata', fonte: 'Protezione Civile', provincia };
  }

  private caricaFonte(rete: 'mnw' | 'dpcn') {
    const retePhp = rete === 'mnw' ? 'mnw' : 'dpcn-basilicata';
    const url = this.locale
      ? (rete === 'mnw' ? '/assets/data/italiameteo-mnw-snapshot.json' : '/assets/data/italiameteo-basilicata-snapshot.json')
      : '/assets/php/italiameteo.php';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', retePhp).set('regione', 'Basilicata');
    const richiesta = () => this.http.get<Risposta>(url, { params });
    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(switchMap(r => {
        if (Array.isArray(r.stazioni) && r.stazioni.some(s => this.codiceMnw(s as Stazione) ||
          this.normalizza(s.regione) === 'basilicata')) return of(r);
        return this.http.get<Risposta>('/assets/php/italiameteo.php', {
          params: new HttpParams().set('rete', 'mnw').set('_', String(Date.now()))
        });
      }))
      : richiesta();
    return risposta$.pipe(map(r => {
      if (!r || !Array.isArray(r.stazioni)) throw new Error('Risposta non valida');
      if (r.errore && !r.stazioni.length) throw new Error(r.errore);
      const stazioni = r.stazioni.filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
        .map(s => this.adatta(s as Stazione, rete))
        .filter((s): s is Stazione => s !== null);
      return { stazioni, errore: '', messaggio: r.messaggio || '' } as Esito;
    }), catchError(err => {
      console.error('[Stazioni Basilicata]', rete, err);
      return of({ stazioni: [], errore: (rete === 'mnw' ? 'MeteoNetwork' : 'Protezione Civile') +
          ' non disponibile', messaggio: '' } as Esito);
    }));
  }
  caricaStazioni(): void {
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.rispostaRicevuta = false;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.tutteLeStazioni = [];
    this.stazioniFiltrate = [];
    const risultati: { mnw?: Esito; dpcn?: Esito } = {};
    let completate = 0;
    this.richiesta = merge(
      this.caricaFonte('mnw').pipe(map(esito => ({ rete: 'mnw' as const, esito }))),
      this.caricaFonte('dpcn').pipe(map(esito => ({ rete: 'dpcn' as const, esito })))
    ).subscribe(({ rete, esito }) => {
      risultati[rete] = esito;
      completate++;
      this.rispostaRicevuta = true;
      this.caricamentoStazioni = completate < 2;
      const tutte = [...(risultati.mnw?.stazioni || []), ...(risultati.dpcn?.stazioni || [])];
      const uniche = new Map<string, Stazione>();
      tutte.forEach(s => {
        const key = s.fonte + '|' + (s.codiceStazione || this.normalizza(s.nome) + '|' + String(s.quotaM ?? 'ND'));
        const precedente = uniche.get(key);
        if (!precedente || ((Date.parse(s.rilevazione || '') || 0) > (Date.parse(precedente.rilevazione || '') || 0)))
          uniche.set(key, s);
      });
      this.tutteLeStazioni = Array.from(uniche.values());
      const esiti = [risultati.mnw, risultati.dpcn].filter((x): x is Esito => !!x);
      const errori = esiti.map(x => x.errore).filter(Boolean);
      const messaggi = esiti.map(x => x.messaggio).filter(Boolean);
      this.erroreStazioni = completate === 2 && errori.length === 2
        ? 'Entrambe le reti sono temporaneamente non disponibili.' : '';
      this.avvisoStazioni = [...errori, ...messaggi].join(' · ');
      this.aggiornaFiltri();
    });
  }
  get provinceDisponibili(): Array<{ valore: string; nome: string; numero: number }> {
    const conteggi: Record<string, number> = {};
    let nd = 0;
    this.tutteLeStazioni.filter(s => this.reteSelezionata === 'Tutte' ||
      s.fonte === this.reteSelezionata).forEach(s => {
      const p = codiceProvinciaItalia(s.provincia, 'Basilicata');
      if (p) conteggi[p] = (conteggi[p] || 0) + 1;
      else nd++;
    });
    const lista = this.province.map(p => ({ valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')', numero: conteggi[p.codice] || 0 }));
    if (nd) lista.push({ valore: 'ND', nome: 'Provincia non determinata', numero: nd });
    return lista;
  }
  get nomeProvinciaSelezionata(): string {
    return this.provinciaSelezionata === 'Tutte' ? 'Tutte le province' :
      this.provinceDisponibili.find(p => p.valore === this.provinciaSelezionata)?.nome || 'Tutte le province';
  }
  get conteggioMeteoNetwork(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'MeteoNetwork').length; }
  get conteggioDpcn(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'Protezione Civile').length; }
  get numeroRecenti(): number { return this.stazioniFiltrate.filter(s => this.isRecente(s)).length; }
  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = Date.parse(s.rilevazione || '');
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1) &&
      (Date.now() - ts) / 60000 >= -5 && (Date.now() - ts) / 60000 <= this.sogliaMinuti;
  }
  private misura(s: StazioneMeteoSticker, campo: CampoMisura): number | null {
    const v: unknown = s[campo];
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    const t = v.trim().replace(/\s*(m|mm|°C|%)\s*$/i, '').replace(',', '.');
    const n = Number(t);
    return t !== '' && Number.isFinite(n) ? n : null;
  }
  cambiaProvincia(v: string): void {
    this.provinciaSelezionata = v === 'Tutte' || this.provinceDisponibili.some(p => p.valore === v) ? v : 'Tutte';
    this.aggiornaFiltri();
  }
  cambiaRete(v: string): void {
    this.reteSelezionata = v === 'MeteoNetwork' || v === 'Protezione Civile' ? v : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaFiltri();
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.normalizza(this.ricercaStazione);
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      const p = codiceProvinciaItalia(s.provincia, 'Basilicata');
      return (this.reteSelezionata === 'Tutte' || s.fonte === this.reteSelezionata) &&
        (this.provinciaSelezionata === 'Tutte' || (this.provinciaSelezionata === 'ND'
          ? !p : p === this.provinciaSelezionata)) &&
        (!this.soloRecenti || this.isRecente(s)) &&
        (!ricerca || [s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte]
          .some(v => this.normalizza(v).includes(ricerca)));
    }).map(s => ({ ...s, recente: this.isRecente(s) }));
    const separator = this.ordinamento.lastIndexOf('-');
    const campo = this.ordinamento.slice(0, separator);
    const dir = this.ordinamento.endsWith('-asc') ? 1 : -1;
    this.stazioniFiltrate.sort((a, b) => {
      if (campo === 'nome') return dir * a.nome.localeCompare(b.nome, 'it');
      const k = (campo === 'quota' ? 'quotaM' : campo) as CampoMisura;
      const na = this.misura(a, k), nb = this.misura(b, k);
      if (na === null) return nb === null ? a.nome.localeCompare(b.nome, 'it') : 1;
      if (nb === null) return -1;
      return (na - nb) * dir || a.nome.localeCompare(b.nome, 'it');
    });
  }
  resetFiltri(): void {
    this.provinciaSelezionata = 'Tutte';
    this.reteSelezionata = 'Tutte';
    this.ricercaStazione = '';
    this.soloRecenti = !this.locale;
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }
  get stazioniVisibili(): Stazione[] { return this.stazioniFiltrate.slice(0, this.limiteVisualizzazione); }
  get etichettaOrdinamento(): string {
    return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || 'Altitudine: più alte prima';
  }
  mostraAltre(): void { this.limiteVisualizzazione += this.passoVisualizzazione; }
  trackStazione(_i: number, s: StazioneMeteoSticker): string { return s.id; }
}
