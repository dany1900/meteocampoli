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

/**
 * Provincia delle stazioni DPCN Calabria quando il backend non la indica.
 * Chiavi normalizzate (senza spazi, punteggiatura e accenti).
 * Le località ambigue restano non determinate fino a verifica della posizione.
 */
const PROVINCE_STAZIONI_CALABRIA: Readonly<Record<string, string>> = {
  // Cosenza (CS)
  'acri': 'CS',
  'albidona': 'CS',
  'altilia': 'CS',
  'amantea': 'CS',
  'belsito': 'CS',
  'belvederemarittimo': 'CS',
  'bottedonato': 'CS',
  'campotenese': 'CS',
  'cariati': 'CS',
  'cassanojonico': 'CS',
  'castrovillari': 'CS',
  'castrovillaricamerata': 'CS',
  'cecita': 'CS',
  'cerchiaradicalabria': 'CS',
  'cetrarosuperiore': 'CS',
  'coriglianocalabro': 'CS',
  'cosenza118': 'CS',
  'cosenzacrati': 'CS',
  'cropalati': 'CS',
  'domanico': 'CS',
  'fitterizzimeteo': 'CS',
  'lainoborgo': 'CS',
  'localitaverticelli': 'CS',
  'longobucco': 'CS',
  'lungro': 'CS',
  'montaltouffugo': 'CS',
  'montecurciocamigl': 'CS',
  'mormanno': 'CS',
  'nocellearvo': 'CS',
  'oriolo': 'CS',
  'paola': 'CS',
  'papasidero': 'CS',
  'parenti': 'CS',
  'rogliano': 'CS',
  'rosetocapospulico': 'CS',
  'sibari': 'CS',
  'spietroinguarano': 'CS',
  'spineto': 'CS',
  'ssosti': 'CS',
  'tarsia': 'CS',
  'toranoscalo': 'CS',
  'tortora': 'CS',
  'villapiana': 'CS',
  // Catanzaro (CZ)
  'albi': 'CZ',
  'botricello': 'CZ',
  'catanzaro': 'CZ',
  'cenadi': 'CZ',
  'cenadiserralta': 'CZ',
  'chiaravalle': 'CZ',
  'corbino': 'CZ',
  'cortale': 'CZ',
  'cropani': 'CZ',
  'decollatura': 'CZ',
  'gimigliano': 'CZ',
  'feroleto': 'CZ',
  'lamezia': 'CZ',
  'licciardi': 'CZ',
  'martirano': 'CZ',
  'nicastro': 'CZ',
  'palermiti': 'CZ',
  'petrona': 'CZ',
  'roccelletta': 'CZ',
  'santeliajano': 'CZ',
  'satriano': 'CZ',
  'scaterinadelloionio': 'CZ',
  'selliasuperiore': 'CZ',
  'soveratomarina': 'CZ',
  'soveriasimeri': 'CZ',
  'tiriolo': 'CZ',
  // Crotone (KR)
  'ciromarina': 'KR',
  'cotronei': 'KR',
  'crotonemologiunti': 'KR',
  'crucoli': 'KR',
  'cutro': 'KR',
  'isolacaporizzuto': 'KR',
  'pagliarelle': 'KR',
  'papanice': 'KR',
  'petiliapolicastro': 'KR',
  'salica': 'KR',
  'savelli': 'KR',
  'serrarossa': 'KR',
  'smauromarchesato': 'KR',
  'snicoladellalto': 'KR',
  // Vibo Valentia (VV)
  'arena': 'VV',
  'capovaticano': 'VV',
  'cassari': 'VV',
  'fabrizia': 'VV',
  'filadelfia': 'VV',
  'joppolo': 'VV',
  'maierato': 'VV',
  'mileto': 'VV',
  'mongianap': 'VV',
  'pizzoni': 'VV',
  'sannicoladacrissa': 'VV',
  'serrasbruno': 'VV',
  'spadola': 'VV',
  'vibovalentia': 'VV',
  'vibovalentialongobardi': 'VV',
  'zungri': 'VV',
  // Reggio Calabria (RC)
  'antonimina': 'RC',
  'arasi': 'RC',
  'ardore': 'RC',
  'bagnaracalabra': 'RC',
  'bovalinomarina': 'RC',
  'bovasuperiore': 'RC',
  'canolonuovo': 'RC',
  'cardeto': 'RC',
  'cittanova': 'RC',
  'gambarie': 'RC',
  'giffone': 'RC',
  'gioiatauross18': 'RC',
  'gioiosaionica': 'RC',
  'locri': 'RC',
  'molochio': 'RC',
  'montebelloionico': 'RC',
  'montescrisi': 'RC',
  'palmi': 'RC',
  'pietrastorta': 'RC',
  'plati': 'RC',
  'polistena': 'RC',
  'pontevecchio': 'RC',
  'puntastilo': 'RC',
  'reggiocalabria': 'RC',
  'reggiocalabriacatona': 'RC',
  'rosario': 'RC',
  'reggiocalabriarosario': 'RC',
  'rizziconi': 'RC',
  'roccafortedelgreco': 'RC',
  'roccellajonica': 'RC',
  'rosarno': 'RC',
  'sagatadelbianco': 'RC',
  'sanluca': 'RC',
  'santalessioinaspromonte': 'RC',
  'scilla': 'RC',
  'scillasolano': 'RC',
  'scillapianodelleaquile': 'RC',
  'scillavillaggiodelpino': 'RC',
  'scillatagli': 'RC',
  'limina': 'RC', // Passo della Limina, da confermare con coordinate della postazione
  'scristinadaspr': 'RC',
  'sinopoli': 'RC',
  'spietrodicarida': 'RC',
  'staiti': 'RC',
  'stignano': 'RC',
  'taurianova': 'RC',
};

@Component({
    imports: [SharedModule],
    selector: 'stazioni-calabria',
    templateUrl: './stazioni-calabria.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-calabria.component.css']
})
export class StazioniCalabriaComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = false;
  preventCache = Math.random();
  readonly locale = (this.mcIsBrowser ? window.location.hostname : '') === 'localhost' || (this.mcIsBrowser ? window.location.hostname : '') === '127.0.0.1';
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly province = provinceDellaRegione('Calabria');
  readonly stickerStorici: string[] = [
    'clb215', 'clb318', 'clb186', 'clb245', 'clb060', 'clb049', 'clb188', 'clb317', 'clb071',
    'clb253', 'clb059', 'clb313', 'clb057', 'clb191', 'clb193', 'clb254', 'clb241', 'clb315',
    'clb249', 'clb310', 'clb091', 'clb207', 'clb096', 'clb248', 'clb105', 'clb307', 'clb094',
    'clb176', 'clb074', 'clb306', 'clb073', 'clb080', 'clb084', 'clb201', 'clb088', 'clb086',
    'clb079', 'clb214', 'clb158', 'clb157', 'clb111', 'clb113', 'clb166', 'clb172', 'clb164',
    'clb110', 'clb171', 'clb155', 'clb106', 'clb208', 'clb168', 'clb167', 'clb115', 'clb119',
    'clb320', 'clb134', 'clb039', 'clb114', 'clb117', 'clb161', 'clb128', 'clb131', 'clb120',
    'clb132', 'clb153', 'clb127', 'clb308', 'clb148', 'clb122', 'clb135', 'clb137', 'clb312',
    'clb145', 'clb163'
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
      'Stazioni Meteo Calabria - Meteo Campoli',
      'Stazioni meteo Calabria: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e Protezione Civile.',
      'stazioni meteo calabria, temperature calabria, meteonetwork calabria, protezione civile calabria',
      'https://meteocampoli.altervista.org/stazioni-meteo/calabria', ''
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
      const m = String(valore || '').toLowerCase().match(/clb\d+/);
      if (m) return m[0];
    }
    return '';
  }
  /** Provincia da dati API, anagrafica comunale e mapping locale. */
  private risolviProvincia(s: Stazione, comune: string, nome: string): string | null {
    const daApi = codiceProvinciaItalia(s.provincia, 'Calabria');
    if (daApi) return daApi;
    const daComune = codiceProvinciaItalia(
      provinciaComuneMNW(comune, 'Calabria'), 'Calabria'
    );
    if (daComune) return daComune;
    const daNome = codiceProvinciaItalia(
      provinciaComuneMNW(nome, 'Calabria'), 'Calabria'
    );
    if (daNome) return daNome;
    const insieme = this.normalizza(comune + ' ' + nome);
    return PROVINCE_STAZIONI_CALABRIA[insieme] ||
      PROVINCE_STAZIONI_CALABRIA[this.normalizza(nome)] ||
      PROVINCE_STAZIONI_CALABRIA[this.normalizza(comune)] || null;
  }

  private adatta(s: Stazione, rete: 'mnw' | 'dpcn'): Stazione | null {
    if (s.regione && this.normalizza(s.regione) !== 'calabria') return null;
    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);
      if (!codice && this.normalizza(s.regione) !== 'calabria') return null;
      const info = METEONETWORK_STAZIONI[codice];
      const comune = String(info?.[1] || s.comune || '').trim();
      const provincia = this.risolviProvincia(
        s, comune, nomeStazioneMeteoNetwork(codice) || s.nome
      );
      return { ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice,
        nome: nomeStazioneMeteoNetwork(codice) || s.nome, comune: comune || s.comune,
        provincia, regione: 'Calabria', fonte: 'MeteoNetwork',
        paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink };
    }
    // "Allai" è un comune della Sardegna: non attribuirgli una provincia
    // calabrese senza coordinate o un'identificazione certa della postazione.
    if (this.normalizza(s.nome) === 'allai' && !s.comune) return null;
    return { ...s, id: 'dpcn-calabria-' + s.id,
      regione: 'Calabria', fonte: 'Protezione Civile',
      provincia: this.risolviProvincia(s, String(s.comune || ''), s.nome) };
  }
  private caricaFonte(rete: 'mnw' | 'dpcn') {
    const retePhp = rete === 'mnw' ? 'mnw' : 'dpcn-calabria';
    const url = this.locale
      ? (rete === 'mnw' ? '/assets/data/italiameteo-mnw-snapshot.json' : '/assets/data/italiameteo-calabria-snapshot.json')
      : '/assets/php/italiameteo.php';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', retePhp).set('regione', 'Calabria');
    const richiesta = () => this.http.get<Risposta>(url, { params });
    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(switchMap(r => {
        if (Array.isArray(r.stazioni) && r.stazioni.some(s => this.codiceMnw(s as Stazione) ||
          this.normalizza(s.regione) === 'calabria')) return of(r);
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
      console.error('[Stazioni Calabria]', rete, err);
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
      const p = codiceProvinciaItalia(s.provincia, 'Calabria');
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
      const p = codiceProvinciaItalia(s.provincia, 'Calabria');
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
