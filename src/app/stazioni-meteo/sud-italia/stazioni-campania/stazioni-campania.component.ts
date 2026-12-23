import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, merge, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';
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
    imports: [SharedModule],
    selector: 'stazioni-campania',
    templateUrl: './stazioni-campania.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-campania.component.css']
})
export class StazioniCampaniaComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = false;
  preventCache = Math.random();
  readonly locale = (this.mcIsBrowser ? window.location.hostname : '') === 'localhost' || (this.mcIsBrowser ? window.location.hostname : '') === '127.0.0.1';
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly province = provinceDellaRegione('Campania');
  // Associazioni per le postazioni DPCN Campania con provincia mancante nel feed.
  // Denominazioni ambigue non vengono forzate ad alcuna provincia.
  private readonly provinceStazioniDpcn: Record<string, string> = {
    'agerola': 'NA',
    'agerolameteo': 'NA',
    'ailano': 'CE',
    'albanella': 'SA',
    'albanellacalore': 'SA',
    'albori': 'SA',
    'alfano': 'SA',
    'alife': 'CE',
    'altavillairpina': 'AV',
    'alvignano': 'CE',
    'amalfi': 'SA',
    'amalfipogerola': 'SA',
    'andretta': 'AV',
    'arianoirpinometeo': 'AV',
    'arienzo': 'CE',
    'auletta': 'SA',
    'avella': 'AV',
    'avellinogeniocivile': 'AV',
    'bagnoliirpino': 'AV',
    'baronissi': 'SA',
    'battipaglia': 'SA',
    'bellosguardo': 'SA',
    'benevento': 'BN',
    'beneventometeo': 'BN',
    'bisaccia': 'AV',
    'bracigliano': 'SA',
    'caiazzo': 'CE',
    'calitri': 'AV',
    'campora': 'SA',
    'capaccio': 'SA',
    'caposele': 'AV',
    'capri': 'NA',
    'capua': 'CE',
    'casalettospartanomelettesorge': 'SA',
    'casertavecchia': 'CE',
    'cassanoirpino': 'AV',
    'castelfrancoinmiscano': 'BN',
    'castelnuovocilentovalloscalo': 'SA',
    'castelvolturno': 'CE',
    'castiglionedelgenovesi': 'SA',
    'cavacasariceri': 'SA',
    'cavadeitirreni': 'SA',
    'cellolemeteo': 'CE',
    'cerasoiscavivaioforestale': 'SA',
    'cervinara': 'AV',
    'cetara': 'SA',
    'cetaraserbatoiocomunale': 'SA',
    'cicciano': 'NA',
    'collesannita': 'BN',
    'contursimeteo': 'SA',
    'conzadellacampaniameteo': 'AV',
    'corbarasegidiom': 'SA',
    'corletomonfortesavucoserranu': 'SA',
    'cusanomutri': 'BN',
    'digaosento': 'AV',
    'dragonea': 'SA',
    'ercolano': 'NA',
    'forino': 'AV',
    'forio': 'NA',
    'giffoni': 'SA',
    'giffonivallepiana': 'SA',
    'gioicilento': 'SA',
    'gragnano': 'NA',
    'grazzanise': 'CE',
    'ischia': 'NA',
    'lagopatriameteo': 'NA',
    'laurinovillalittorio': 'SA',
    'letino': 'CE',
    'lettere': 'NA',
    'liberi': 'CE',
    'luogosano': 'AV',
    'maiori': 'SA',
    'massalubrense': 'NA',
    'melitoirpino': 'AV',
    'melizzano': 'BN',
    'mercatosseverino': 'SA',
    'mercogliano': 'AV',
    'moiano': 'BN',
    'montecorvinorlla': 'SA',
    'monteepomeoischia': 'NA',
    'monteforteirpino': 'AV',
    'montella': 'AV',
    'montellameteo': 'AV',
    'montemarano': 'AV',
    'montesanomarcellanameteo': 'SA',
    'montesanosullamarcellana': 'SA',
    'morcone': 'BN',
    'morigerati': 'SA',
    'morigeratibussento': 'SA',
    'mugnanocardinale': 'AV',
    'napolicamaldoli': 'NA',
    'napolicapodimonte': 'NA',
    'nisidameteo': 'NA',
    'omignanoscalo': 'SA',
    'ottaviano': 'NA',
    'paduli': 'BN',
    'pagoveiano': 'BN',
    'palmacampania': 'NA',
    'pellezzano': 'SA',
    'peritoostigliano': 'SA',
    'persanosele': 'SA',
    'pietramelara': 'CE',
    'pietrastornina': 'AV',
    'pimonte': 'NA',
    'pompei': 'NA',
    'pontecagnano': 'SA',
    'pontelatone': 'CE',
    'positano': 'SA',
    'postiglionemeteo': 'SA',
    'pozzuoli': 'NA',
    'quindici': 'AV',
    'quindicitorrevecchia': 'AV',
    'ravello': 'SA',
    'ravellosambuco': 'SA',
    'roccadaspide': 'SA',
    'roccadevandro': 'CE',
    'roccadevandrometeo': 'CE',
    'roccagloriosa': 'SA',
    'roccamonfina': 'CE',
    'rofrano': 'SA',
    'rofranofistolefaraone': 'SA',
    'rotondi': 'AV',
    'sagatadeigoti': 'BN',
    'sagatadeigotiisclero': 'BN',
    'salaconsilina': 'SA',
    'salaconsilinatanagro': 'SA',
    'salernogeniocivile': 'SA',
    'salernometeo': 'SA',
    'sangelodalife': 'CE',
    'sangelodeilombardi': 'AV',
    'sanmarcoevangelistameteo': 'CE',
    'sanza': 'SA',
    'sapritimpone': 'SA',
    'sarno': 'SA',
    'sarnocf': 'SA',
    'sarnospm20': 'SA',
    'savignanoirpino': 'AV',
    'sbartolomeometeo': 'BN',
    'scalascaterina': 'SA',
    'senerchia': 'AV',
    'serino': 'AV',
    'sfelicealcancello': 'CE',
    'sicignano': 'SA',
    'sillasassano': 'SA',
    'smariaavico': 'CE',
    'smartinovallecaudina': 'AV',
    'smarzanosarno': 'SA',
    'smauro': 'SA',
    'smaurolabruca': 'SA',
    'solofra': 'AV',
    'sorgentigrassano': 'BN',
    'sorrento': 'NA',
    'ssalvatoretelesinometeo': 'BN',
    'teora': 'AV',
    'torchiara': 'SA',
    'torraca': 'SA',
    'torredelgreco': 'NA',
    'torreorsaiameteo': 'SA',
    'tramonti': 'SA',
    'tramontichiunzi': 'SA',
    'vallodellalucania': 'SA',
    'visciano': 'NA',
    'pianidiprato': 'SA',
    'torriello': 'AV',
    'rocchetta': 'BN',
    'boiara': 'AV',
    'costadeicorvi': 'SA',
    'cetronico': 'SA',
    'ofantoamonticchio': 'AV',
    'castelluccio': 'SA',
    'pianoliguori': 'NA',
    'scalapontone': 'SA',
    'pizzolano': 'SA',
    'spietro': 'AV',
    'cologna': 'SA',
    'quattroventi': 'CE',
    'pontecamerelle': 'SA',
    'scastrese': 'CE',
  };

  private risolviProvinciaCampania(s: Stazione, comune: string): string | null {
    const provinciaApi = codiceProvinciaItalia(s.provincia, 'Campania');
    const provinciaComune = codiceProvinciaItalia(
      provinciaComuneMNW(comune, 'Campania'), 'Campania'
    );
    const provinciaNomeComune = codiceProvinciaItalia(
      provinciaComuneMNW(String(s.nome || '').trim(), 'Campania'), 'Campania'
    );
    const provinciaNome = this.provinceStazioniDpcn[this.normalizza(s.nome)];
    return provinciaApi || provinciaComune || provinciaNomeComune || provinciaNome || null;
  }

  readonly stickerStorici: string[] = [
    'cmp033', 'cmp095', 'cmp096', 'cmp073', 'cmp078', 'cmp149', 'cmp116', 'cmp168', 'cmp085',
    'cmp180', 'cmp125', 'cmp082', 'cmp091', 'cmp291', 'cmp074', 'cmp142', 'cmp094', 'cmp155',
    'cmp151', 'cmp293', 'cmp057', 'cmp292', 'cmp272', 'cmp134', 'cmp016', 'cmp249', 'cmp059',
    'cmp289', 'cmp099', 'cmp150', 'cmp173', 'cmp063', 'cmp185', 'cmp101', 'cmp110', 'cmp015',
    'cmp062', 'cmp129', 'cmp164', 'cmp159', 'cmp279', 'cmp163', 'cmp090', 'cmp087', 'cmp103',
    'cmp287', 'cmp104', 'cmp018', 'cmp051'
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
  soloRecenti = true;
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
      'Stazioni Meteo Campania - Meteo Campoli',
      'Stazioni meteo Campania: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e Protezione Civile.',
      'stazioni meteo campania, temperature campania, meteonetwork campania, protezione civile campania',
      'https://meteocampoli.altervista.org/stazioni-meteo/campania', ''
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
      const m = String(valore || '').toLowerCase().match(/cmp\d+/);
      if (m) return m[0];
    }
    return '';
  }
  private adatta(s: Stazione, rete: 'mnw' | 'dpcn'): Stazione | null {
    // S. Ambrogio è a Sant'Ambrogio sul Garigliano (FR), non in Campania.
    if (rete === 'dpcn' && this.normalizza(s.nome) === 'sambrogio') return null;
    if (s.regione && this.normalizza(s.regione) !== 'campania') return null;
    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);
      if (!codice && this.normalizza(s.regione) !== 'campania') return null;
      const info = METEONETWORK_STAZIONI[codice];
      const comune = String(info?.[1] || s.comune || '').trim();
      const provincia = this.risolviProvinciaCampania(s, comune);
      return { ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice,
        nome: nomeStazioneMeteoNetwork(codice) || s.nome, comune: comune || s.comune,
        provincia, regione: 'Campania', fonte: 'MeteoNetwork',
        paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink };
    }
    return { ...s, id: 'dpcn-campania-' + s.id,
      regione: 'Campania', fonte: 'Protezione Civile',
      provincia: this.risolviProvinciaCampania(s, String(s.comune || '').trim()) };
  }
  private caricaFonte(rete: 'mnw' | 'dpcn') {
    const retePhp = rete === 'mnw' ? 'mnw' : 'dpcn-campania';
    const url = this.locale
      ? (rete === 'mnw' ? '/assets/data/italiameteo-mnw-snapshot.json' : '/assets/data/italiameteo-campania-snapshot.json')
      : '/assets/php/italiameteo.php';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', retePhp).set('regione', 'Campania');
    const richiesta = () => this.http.get<Risposta>(url, { params });
    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(switchMap(r => {
        if (Array.isArray(r.stazioni) && r.stazioni.some(s => this.codiceMnw(s as Stazione) ||
          this.normalizza(s.regione) === 'campania')) return of(r);
        return this.http.get<Risposta>('/assets/php/italiameteo.php', {
          params: new HttpParams().set('rete', 'mnw').set('_', String(Date.now()))
        });
      }))
      : richiesta();
    return conMappaturaMeteoNetwork(risposta$, rete === 'mnw').pipe(map(r => {
      if (!r || !Array.isArray(r.stazioni)) throw new Error('Risposta non valida');
      if (r.errore && !r.stazioni.length) throw new Error(r.errore);
      const stazioni = r.stazioni.filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
        .map(s => this.adatta(s as Stazione, rete))
        .filter((s): s is Stazione => s !== null);
      return { stazioni, errore: '', messaggio: r.messaggio || '' } as Esito;
    }), catchError(err => {
      console.error('[Stazioni Campania]', rete, err);
      return of({ stazioni: [], errore: (rete === 'mnw' ? 'MeteoNetwork' : 'Protezione Civile') +
          ' non disponibile', messaggio: '' } as Esito);
    }));
  }
  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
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
        this.mcZonelessCdr.markForCheck();
      risultati[rete] = esito;
      completate++;
      this.rispostaRicevuta = true;
      this.caricamentoStazioni = completate < 2;
      const tutte = [...(risultati.mnw?.stazioni || []), ...(risultati.dpcn?.stazioni || [])];
      const uniche = new Map<string, Stazione>();
      tutte.forEach(s => {
        const key = s.fonte + '|' + (s.codiceStazione || s.id || this.normalizza(s.nome));
        const precedente = uniche.get(key);
        if (!precedente || Date.parse(s.rilevazione || '') > Date.parse(precedente.rilevazione || ''))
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
      const p = codiceProvinciaItalia(s.provincia, 'Campania');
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
      const p = codiceProvinciaItalia(s.provincia, 'Campania');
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
    this.soloRecenti = true;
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
