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

@Component({
  selector: 'stazioni-puglia',
  templateUrl: './stazioni-puglia.component.html',
  styleUrls: ['./stazioni-puglia.component.css']
})
export class StazioniPugliaComponent implements OnInit, OnDestroy {
  imageLoader = false;
  preventCache = Math.random();
  readonly locale = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 24;
  readonly province = provinceDellaRegione('Puglia');
  readonly stickerStorici: string[] = [
    'pgl119', 'pgl226', 'pgl047', 'pgl168', 'pgl098', 'pgl250', 'pgl198', 'pgl199', 'pgl025',
    'pgl187', 'pgl045', 'pgl125', 'pgl231', 'pgl249', 'pgl221', 'pgl104', 'pgl005', 'pgl072',
    'pgl080', 'pgl191', 'pgl197', 'pgl167', 'pgl178', 'pgl241', 'pgl067', 'pgl188', 'pgl094',
    'pgl140', 'pgl141', 'pgl139', 'pgl242', 'pgl164', 'pgl266', 'pgl031', 'pgl239', 'pgl245',
    'pgl194', 'pgl192', 'pgl222', 'pgl020', 'pgl227', 'pgl118', 'pgl216', 'pgl012', 'pgl142',
    'pgl251', 'pgl036', 'pgl149', 'pgl224', 'pgl131', 'pgl015', 'pgl169', 'pgl186', 'pgl240',
    'pgl176', 'pgl111', 'pgl247', 'pgl008', 'pgl248', 'pgl195', 'pgl126', 'pgl218', 'pgl060',
    'pgl124', 'pgl171', 'pgl190', 'pgl107', 'pgl228', 'pgl262', 'pgl206', 'pgl230', 'pgl214',
    'pgl092', 'pgl132', 'pgl128'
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
      'Stazioni Meteo Puglia - Meteo Campoli',
      'Stazioni meteo Puglia: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e Protezione Civile.',
      'stazioni meteo puglia, temperature puglia, meteonetwork puglia, protezione civile puglia',
      'https://meteocampoli.altervista.org/stazioni-meteo/puglia', ''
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
      const m = String(valore || '').toLowerCase().match(/pgl\d+/);
      if (m) return m[0];
    }
    return '';
  }
  /** Stazioni MNW identificate tramite codice ufficiale. */
  private readonly dettagliMeteoNetwork: Record<string, {
    nome: string;
    comune: string;
    provincia: string;
  }> = {
    pgl350: { nome: 'San Michele Salentino', comune: 'San Michele Salentino', provincia: 'BR' },
    pgl309: { nome: 'Matino', comune: 'Matino', provincia: 'LE' },
    pgl332: { nome: 'Foggia Ovest', comune: 'Foggia', provincia: 'FG' }
  };

  /**
   * Province delle stazioni Protezione Civile che arrivano senza sigla.
   * Associazioni per nome ESATTO normalizzato (non per sottostringa).
   * Non sostituisce una provincia gia valida restituita dal backend.
   */
  private readonly provinceStazioniDpcn: Record<string, string> = {
    // FG
    'ortodizolfo': 'FG',
    'anzanodipuglia': 'FG',
    'monteleonedipuglia': 'FG',
    'boscoumbra': 'FG',
    'panni': 'FG',
    'montesangelo': 'FG',
    'faeto': 'FG',
    'alberona': 'FG',
    'orsaradipuglia': 'FG',
    'poggioimperiale': 'FG',
    'rocchettasantantonio': 'FG',
    'volturino': 'FG',
    'sagatadipuglia': 'FG',
    'bovino': 'FG',
    'volturaraappula': 'FG',
    'celenzavalfortore': 'FG',
    'carlantino': 'FG',
    'smarcoinlamis': 'FG',
    'sgiovannirotondo': 'FG',
    'biccari': 'FG',
    'deliceto': 'FG',
    'vicodelgargano': 'FG',
    'pietramontecorvino': 'FG',
    'candela': 'FG',
    'ascolisatriano': 'FG',
    'troia': 'FG',
    'cerignola': 'FG',
    'tertiveri': 'FG',
    'castellucciodeisauri': 'FG',
    'borgoliberta': 'FG',
    'lucera': 'FG',
    'serracapriola': 'FG',
    'sannicandrogarganico': 'FG',
    'cagnanovarano': 'FG',
    'digacelone': 'FG',
    'torremaggiore': 'FG',
    'foggiaistitutoagrario': 'FG',
    'ssevero': 'FG',
    'foggiaosservatorio': 'FG',
    'ortanova': 'FG',
    'torrentesaccionesp142': 'FG',
    'fonterosa': 'FG',
    'fiumefortoreaponteripalta': 'FG',
    'vieste': 'FG',
    'lesina': 'FG',
    'manfredoniabs': 'FG',
    'arpinova': 'FG',
    'casalnuovomonterotaro': 'FG',
    'salsola': 'FG',
    'carpino': 'FG',
    'peschici': 'FG',
    'rodigarganico': 'FG',
    // BT
    'minervinomurge': 'BT',
    'casteldelmonte': 'BT',
    'spinazzola': 'BT',
    'andria': 'BT',
    'canosadipuglia': 'BT',
    'bisceglie': 'BT',
    'barletta': 'BT',
    'loconia': 'BT',
    'digalocone': 'BT',
    'fofanto': 'BT',
    'ssamueledicafiero': 'BT', // F. Ofanto - S. Samuele di Cafiero, San Ferdinando di Puglia
    'massschiara': 'BT', // Mass. S. Chiara, Trinitapoli
    // BA
    'santeramoincolle': 'BA',
    'altamura': 'BA',
    'mercadante': 'BA',
    'noci': 'BA',
    'locorotondo': 'BA',
    'quasano': 'BA',
    'gioiadelcolle': 'BA',
    'cassanomurge': 'BA',
    'castellanagrotte': 'BA',
    'ruvodipuglia': 'BA',
    'corato': 'BA',
    'casamassima': 'BA',
    'turi': 'BA',
    'conversano': 'BA',
    'grumoappula': 'BA',
    'adelfia': 'BA',
    'bitonto': 'BA',
    'baricampus': 'BA',
    'giovinazzo': 'BA',
    'bariosservatorio': 'BA',
    'bariufficioidrografico': 'BA',
    'gravinainpuglia': 'BA',
    'monopoli': 'BA',
    'polignano': 'BA',
    'acquavivadellefonti': 'BA',
    // TA
    'martinafranca': 'TA',
    'mottola': 'TA',
    'crispiano': 'TA',
    'ginosa': 'TA',
    'grottaglie': 'TA',
    'manduria': 'TA',
    'massafra': 'TA',
    'avetrana': 'TA',
    'lizzano': 'TA',
    'palagiano': 'TA',
    'talsano': 'TA',
    'taranto': 'TA',
    'sgjonico': 'TA',
    'ginosamarina': 'TA',
    'laterza': 'TA',
    'montemesola': 'TA',
    'palagianello': 'TA',
    'polibasedetaranto': 'TA',
    'statte': 'TA',
    // BR
    'cegliemessapica': 'BR',
    'ostuni': 'BR',
    'fasano': 'BR',
    'latiano': 'BR',
    'svitodeinormanni': 'BR',
    'cellinosmarco': 'BR',
    'sanpancraziosalentino': 'BR',
    'brindisi': 'BR',
    'spietrovernotico': 'BR',
    // LE
    'collepasso': 'LE',
    'ruffano': 'LE',
    'presicce': 'LE',
    'coriglianodotranto': 'LE',
    'vignacastrisi': 'LE',
    'minervinodilecce': 'LE',
    'maglie': 'LE',
    'galatina': 'LE',
    'massmonteruga': 'LE',
    'lecce': 'LE',
    'nardo': 'LE',
    'melendugno': 'LE',
    'copertino': 'LE',
    'novoli': 'LE',
    'otranto': 'LE',
    'smdileuca': 'LE',
    'alessano': 'LE'
  };

  private provinciaDaNomeDpcn(s: Stazione): string | null {
    const nomi = [s.nome, s.comune];
    for (const nome of nomi) {
      const codice = this.provinceStazioniDpcn[this.normalizza(nome)];
      if (codice) return codice;
    }
    return null;
  }

  private adatta(s: Stazione, rete: 'mnw' | 'dpcn'): Stazione | null {
    if (s.regione && this.normalizza(s.regione) !== 'puglia' &&
      !(rete === 'mnw' && this.codiceMnw(s))) return null;
    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);
      if (!codice && this.normalizza(s.regione) !== 'puglia') return null;
      const info = METEONETWORK_STAZIONI[codice];
      const verificata = this.dettagliMeteoNetwork[codice];
      const comune = String(verificata?.comune || info?.[1] || s.comune || '').trim();
      const provincia = codiceProvinciaItalia(s.provincia, 'Puglia') ||
        verificata?.provincia ||
        codiceProvinciaItalia(provinciaComuneMNW(comune, 'Puglia'), 'Puglia') || null;
      const nomeMappato = nomeStazioneMeteoNetwork(codice);
      const nome = verificata?.nome || nomeMappato || s.nome;
      return { ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice,
        nome, comune: comune || s.comune,
        provincia, regione: 'Puglia', fonte: 'MeteoNetwork',
        paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink };
    }
    return { ...s, id: 'dpcn-puglia-' + s.id,
      regione: 'Puglia', fonte: 'Protezione Civile',
      provincia: codiceProvinciaItalia(s.provincia, 'Puglia') ||
        this.provinciaDaNomeDpcn(s) || null };
  }
  private caricaFonte(rete: 'mnw' | 'dpcn') {
    const retePhp = rete === 'mnw' ? 'mnw' : 'dpcn-puglia';
    const url = this.locale
      ? (rete === 'mnw' ? '/assets/data/italiameteo-mnw-snapshot.json' : '/assets/data/italiameteo-puglia-snapshot.json')
      : '/assets/php/italiameteo.php';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', retePhp).set('regione', 'Puglia');
    const richiesta = () => this.http.get<Risposta>(url, { params });
    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(switchMap(r => {
        if (Array.isArray(r.stazioni) && r.stazioni.some(s => this.codiceMnw(s as Stazione) ||
          this.normalizza(s.regione) === 'puglia')) return of(r);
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
      console.error('[Stazioni Puglia]', rete, err);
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
      const p = codiceProvinciaItalia(s.provincia, 'Puglia');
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
      const p = codiceProvinciaItalia(s.provincia, 'Puglia');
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
