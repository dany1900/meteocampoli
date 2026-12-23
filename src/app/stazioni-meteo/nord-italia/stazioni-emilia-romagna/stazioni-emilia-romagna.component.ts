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
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork, METEONETWORK_PROVINCE_PER_CODICE } from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione } from '../../italia-meteo/province-italia.mapping';

type ReteFiltro = 'Tutte' | 'MeteoNetwork' | 'Reti locali' | 'SIMN Parma' | 'SIMN Bologna' | 'AGRMET' | 'SPDSRA' | 'Urbane';
type ReteEmilia = 'mnw' | 'locali' | 'simnpr' | 'simnbo' | 'agrmet' | 'spdsra' | 'urbane';

type Ordinamento =
  | 'quota-desc'
  | 'quota-asc'
  | 'temperaturaC-desc'
  | 'temperaturaC-asc'
  | 'minimaC-desc'
  | 'minimaC-asc'
  | 'massimaC-desc'
  | 'massimaC-asc'
  | 'pioggiaOggiMm-desc'
  | 'pioggiaOggiMm-asc'
  | 'nome-asc'
  | 'nome-desc';

type CampoMisura =
  | 'temperaturaC'
  | 'minimaC'
  | 'massimaC'
  | 'pioggiaOggiMm'
  | 'quotaM';

interface Stazione extends StazioneMeteoSticker {
  codiceStazione?: string;
  reteDataset?: ReteEmilia;
}

interface Risposta extends StazioniMeteoRisposta {
  errore?: string;
  messaggio?: string | null;
}

interface Esito {
  stazioni: Stazione[];
  errore: string;
  messaggio: string;
}

@Component({
    imports: [SharedModule],
    selector: 'stazioni-emilia-romagna',
    templateUrl: './stazioni-emilia-romagna.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-emilia-romagna.component.css']
})
export class StazioniEmiliaRomagnaComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = false;
  preventCache = Math.random();

  readonly locale =
    (this.mcIsBrowser ? window.location.hostname : '') === 'localhost' ||
    (this.mcIsBrowser ? window.location.hostname : '') === '127.0.0.1';

  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly retiEmilia: ReteEmilia[] = ['mnw', 'locali', 'simnpr', 'simnbo', 'agrmet', 'spdsra', 'urbane'];
  readonly nomiRete: Record<ReteEmilia, ReteFiltro> = { mnw: 'MeteoNetwork', ...{ locali: 'Reti locali', simnpr: 'SIMN Parma', simnbo: 'SIMN Bologna', agrmet: 'AGRMET', spdsra: 'SPDSRA', urbane: 'Urbane' } } as Record<ReteEmilia, ReteFiltro>;
  readonly retiDisponibili = this.retiEmilia.map(r => ({ valore: this.nomiRete[r], etichetta: this.nomiRete[r] }));
  conteggiRete: Array<{ nome: string; numero: number }> = [];
  readonly province = provinceDellaRegione('Emilia-Romagna');

  readonly stickerStorici: string[] = [
    'ero174', 'ero614', 'ero521', 'ero245', 'ero608',
    'ero512', 'ero064', 'ero536', 'ero514', 'ero480',
    'ero519', 'ero001', 'ero560', 'ero232', 'ero246',
    'ero130', 'ero068', 'ero206', 'ero019', 'ero506',
    'ero559', 'ero552', 'ero526', 'ero558', 'ero508',
    'ero202', 'ero153', 'ero607', 'ero122', 'ero292',
    'ero299', 'ero396', 'ero303', 'ero170', 'ero312',
    'ero354', 'ero288', 'ero308', 'ero298', 'ero309',
    'ero314', 'ero306', 'ero291', 'ero573', 'ero572',
    'ero629', 'ero268', 'ero237', 'ero321', 'ero251',
    'ero113', 'ero002', 'ero198', 'ero077', 'ero049',
    'ero257', 'ero621', 'ero368', 'ero191', 'ero431',
    'ero275', 'ero152', 'ero239', 'ero388', 'ero382',
    'ero383', 'ero241', 'ero110', 'ero367', 'ero363',
    'ero262', 'ero341', 'ero338', 'ero317', 'ero115',
    'ero394'
  ];

  get stickerStoriciRighe(): string[][] {
    const righe: string[][] = [];

    for (let i = 0; i < this.stickerStorici.length; i += 2) {
      righe.push(this.stickerStorici.slice(i, i + 2));
    }

    return righe;
  }

  readonly ordinamenti: Array<{
    valore: Ordinamento;
    etichetta: string;
  }> = [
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

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.seo.updateMetaInfo(
      'Stazioni Meteo Emilia-Romagna - Meteo Campoli',
      'Stazioni meteo Emilia-Romagna: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e Rete locali.',
      'stazioni meteo emilia-romagna, temperature emilia-romagna, meteonetwork emilia-romagna, rete locali emilia-romagna',
      'https://meteocampoli.altervista.org/stazioni-meteo/emilia-romagna',
      ''
    );

    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.caricaStazioni();
  }

  ngOnDestroy(): void {
    this.richiesta?.unsubscribe();
  }

  private normalizza(v: unknown): string {
    return String(v ?? '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  private codiceMnw(s: Stazione): string {
    const valori = [s.codiceStazione, s.nome, s.id];

    for (const valore of valori) {
      const m = String(valore || '')
        .toLowerCase()
        .match(/ero\d+/);

      if (m) {
        return m[0];
      }
    }

    return '';
  }

  /**
   * Fallback per le stazioni che non trasmettono una provincia valida.
   * Associazioni puntuali: nessun match per sottostringa, per evitare
   * omonimie e assegnazioni errate a località di altre province.
   */
  private provinciaDaAnagrafica(s: Stazione, rete: 'mnw' | 'dpcn'): string | null {
    const codice = rete === 'mnw' ? this.codiceMnw(s) : '';

    const provinciaCodice = codiceProvinciaItalia(
      METEONETWORK_PROVINCE_PER_CODICE[codice], 'Emilia-Romagna'
    );
    if (provinciaCodice) return provinciaCodice;
    if (rete === 'dpcn' && this.normalizza(s.nome) === 'martorano') return 'FC';

    const provincePerNome: Record<string, string> = {
      sassomarconiarpa: 'BO',
      sassomarconiappa: 'BO',
      mulazzano: 'RN', // Coriano (190 m)
      panocchia: 'PR', // Langhirano (169 m)
      vignola: 'MO',
      casaledirivalta: 'RE',
      casaledirivaltare: 'RE',
      reggioemilia: 'RE',
      granarolofaentino: 'RA',
      faenza: 'RA',
      sanlazzarodisavena: 'BO',
      imolamarioneri: 'BO',
      rolo: 'RE',
      finaleemilia: 'MO',
      spietrocapofiume: 'BO',
      sanpietrocapofiume: 'BO'
    };

    const nome = this.normalizza(s.nome);
    const comune = this.normalizza(s.comune);
    return provincePerNome[nome] || provincePerNome[comune] || null;
  }

  private adatta(
    s: Stazione,
    rete: ReteEmilia
  ): Stazione | null {

    if (
      s.regione &&
      this.normalizza(s.regione) !== 'emiliaromagna' &&
      !(rete === 'mnw' && this.codiceMnw(s))
    ) {
      return null;
    }

    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);

      if (
        !codice &&
        this.normalizza(s.regione) !== 'emiliaromagna'
      ) {
        return null;
      }

      const info = METEONETWORK_STAZIONI[codice];
      const comune = String(info?.[1] || s.comune || '').trim();

      const provincia =
        codiceProvinciaItalia(s.provincia, 'Emilia-Romagna') ||
        codiceProvinciaItalia(
          provinciaComuneMNW(comune, 'Emilia-Romagna'),
          'Emilia-Romagna'
        ) ||
        this.provinciaDaAnagrafica({ ...s, nome: nomeStazioneMeteoNetwork(codice) || s.nome, comune: comune || s.comune }, rete) ||
        null;

      return {
        ...s,
        id: 'mnw-' + (codice || s.id),
        codiceStazione: codice,
        nome: nomeStazioneMeteoNetwork(codice) || s.nome,
        comune: comune || s.comune,
        provincia,
        regione: 'Emilia-Romagna',
        fonte: 'MeteoNetwork',
        paginaFonte: codice
          ? 'https://my.meteonetwork.it/station/' +
          encodeURIComponent(codice)
          : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink
      };
    }

    return {
      ...s,
      id: rete + '-' + s.id,
      reteDataset: rete,
      regione: 'Emilia-Romagna',
      fonte: this.nomiRete[rete],
      provincia:
        codiceProvinciaItalia(s.provincia, 'Emilia-Romagna') ||
        codiceProvinciaItalia(
          provinciaComuneMNW(String(s.comune || ''), 'Emilia-Romagna'),
          'Emilia-Romagna'
        ) ||
        this.provinciaDaAnagrafica(s, 'dpcn') ||
        null
    };
  }

  private caricaFonte(rete: ReteEmilia) {
    const retePhp = rete;

    const url = this.locale
      ? (
        rete === 'mnw'
          ? '/assets/data/italiameteo-mnw-snapshot.json'
          : '/assets/data/italiameteo-emilia-romagna-snapshot.json'
      )
      : '/assets/php/italiameteo.php';

    let params = new HttpParams().set('_', String(Date.now()));

    if (!this.locale) {
      params = params
        .set('rete', retePhp)
        .set('regione', 'Emilia-Romagna');
    }

    const richiesta = () =>
      this.http.get<Risposta>(url, { params });

    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(
        switchMap(r => {
          if (
            Array.isArray(r.stazioni) &&
            r.stazioni.some(
              s =>
                this.codiceMnw(s as Stazione) ||
                this.normalizza(s.regione) === 'emiliaromagna'
            )
          ) {
            return of(r);
          }

          return this.http.get<Risposta>(
            '/assets/php/italiameteo.php',
            {
              params: new HttpParams()
                .set('rete', 'mnw')
                .set('_', String(Date.now()))
            }
          );
        })
      )
      : richiesta();

    return conMappaturaMeteoNetwork(risposta$, rete === 'mnw').pipe(
      map(r => {
        if (!r || !Array.isArray(r.stazioni)) {
          throw new Error('Risposta non valida');
        }

        if (r.errore && !r.stazioni.length) {
          throw new Error(r.errore);
        }

        const stazioni = r.stazioni
          .filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
          .map(s => this.adatta(s as Stazione, rete))
          .filter((s): s is Stazione => s !== null);

        return {
          stazioni,
          errore: '',
          messaggio: r.messaggio || ''
        } as Esito;
      }),
      catchError(err => {
        console.error('[Stazioni Emilia-Romagna]', rete, err);

        return of({
          stazioni: [],
          errore:
            (rete === 'mnw' ? 'MeteoNetwork' : rete === 'locali' ? 'Rete locali' : rete.toUpperCase()) +
            ' non disponibile',
          messaggio: ''
        } as Esito);
      })
    );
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

    // In sviluppo locale i due snapshot esistenti restano utilizzabili.
    // In produzione ogni dataset legge la sua cache pubblica indipendente.
    const reti: ReteEmilia[] = this.locale ? ['mnw', 'locali'] : this.retiEmilia;
    const risultati: Partial<Record<ReteEmilia, Esito>> = {};
    let completate = 0;

    this.richiesta = merge(
      ...reti.map(rete => this.caricaFonte(rete).pipe(
        map(esito => ({ rete, esito }))
      ))
    ).subscribe(({ rete, esito }) => {
        this.mcZonelessCdr.markForCheck();
      risultati[rete] = esito;
      completate++;

      this.rispostaRicevuta = true;
      this.caricamentoStazioni = completate < reti.length;

      const tutte: Stazione[] = [];
      reti.forEach(r => tutte.push(...(risultati[r]?.stazioni || [])));

      const uniche = new Map<string, Stazione>();

      tutte.forEach(s => {
        // La stessa località può avere più strumenti a coordinate differenti.
        // Per le reti Emilia usa le coordinate esatte e la quota, non il solo nome.
        // MNW conserva l'identità tramite codice stazione.
        const coordinate = String(s.id || '').match(/-(\d{7})-(\d{6,7})$/);
        const key = s.fonte === 'MeteoNetwork'
          ? 'mnw|' + (s.codiceStazione || s.id)
          : coordinate
            ? 'emilia|' + coordinate[1] + '|' + coordinate[2] + '|' + String(s.quotaM ?? 'ND')
            : 'emilia|' + String(s.id || (this.normalizza(s.nome) + '|' + String(s.quotaM ?? 'ND')));

        const precedente = uniche.get(key);

        if (
          !precedente ||
          (
            (Date.parse(s.rilevazione || '') || 0) >
            (Date.parse(precedente.rilevazione || '') || 0)
          )
        ) {
          uniche.set(key, s);
        }
      });

      this.tutteLeStazioni = Array.from(uniche.values());

      const esiti = reti.map(r => risultati[r]).filter((x): x is Esito => !!x);

      const errori = esiti
        .map(x => x.errore)
        .filter(Boolean);

      // Non mostrare il messaggio informativo dei cronjob.
      // Gli altri messaggi e gli errori continuano a essere visibili.
      const messaggi = esiti
        .map(x => x.messaggio)
        .filter(Boolean)
        .filter(
          messaggio =>
            !/^Ultimi dati in cache\s*;\s*aggiornamento gestito dai cronjob\.?$/i
              .test(messaggio.trim())
        );

      this.erroreStazioni =
        completate === reti.length && errori.length === reti.length
          ? 'Tutte le reti sono temporaneamente non disponibili.'
          : '';

      this.avvisoStazioni = [
        ...errori,
        ...messaggi
      ].join(' · ');

      this.aggiornaFiltri();
    });
  }

  get provinceDisponibili(): Array<{
    valore: string;
    nome: string;
    numero: number;
  }> {
    const conteggi: Record<string, number> = {};
    let nd = 0;

    this.tutteLeStazioni
      .filter(
        s =>
          this.reteSelezionata === 'Tutte' ||
          s.fonte === this.reteSelezionata
      )
      .forEach(s => {
        const p = codiceProvinciaItalia(
          s.provincia,
          'Emilia-Romagna'
        );

        if (p) {
          conteggi[p] = (conteggi[p] || 0) + 1;
        } else {
          nd++;
        }
      });

    const lista = this.province.map(p => ({
      valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')',
      numero: conteggi[p.codice] || 0
    }));

    if (nd || this.provinciaSelezionata === 'ND') {
      lista.push({
        valore: 'ND',
        nome: 'Provincia non determinata',
        numero: nd
      });
    }

    return lista;
  }

  get nomeProvinciaSelezionata(): string {
    return this.provinciaSelezionata === 'Tutte'
      ? 'Tutte le province'
      : this.provinceDisponibili.find(
      p => p.valore === this.provinciaSelezionata
    )?.nome || 'Tutte le province';
  }

  get conteggioMeteoNetwork(): number {
    return this.conteggiRete.find(r => r.nome === 'MeteoNetwork')?.numero || 0;
  }

  get conteggioSecondaRete(): number {
    return this.conteggiRete.filter(r => r.nome !== 'MeteoNetwork').reduce((n, r) => n + r.numero, 0);
  }

  get numeroRecenti(): number {
    return this.stazioniFiltrate.filter(
      s => this.isRecente(s)
    ).length;
  }

  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = Date.parse(s.rilevazione || '');

    return (
      Number.isFinite(ts) &&
      ts >= Date.UTC(2000, 0, 1) &&
      (Date.now() - ts) / 60000 >= -5 &&
      (Date.now() - ts) / 60000 <= this.sogliaMinuti
    );
  }

  private misura(
    s: StazioneMeteoSticker,
    campo: CampoMisura
  ): number | null {
    const v: unknown = s[campo];

    if (typeof v === 'number') {
      return Number.isFinite(v) ? v : null;
    }

    if (typeof v !== 'string') {
      return null;
    }

    let t = v.trim()
      .replace(/\s*(mm|m|°C|%)\s*$/i, '');

    if (campo === 'quotaM') {
      t = t.replace(/\.(?=\d{3}(?:\D|$))/g, '');
    }

    t = t.replace(',', '.');

    const n = Number(t);

    return t !== '' && Number.isFinite(n)
      ? n
      : null;
  }

  cambiaProvincia(v: string): void {
    this.provinciaSelezionata =
      v === 'Tutte' ||
      this.provinceDisponibili.some(p => p.valore === v)
        ? v
        : 'Tutte';

    this.aggiornaFiltri();
  }

  cambiaRete(v: string): void {
    this.reteSelezionata = this.retiDisponibili.some(r => r.valore === v)
      ? v as ReteFiltro : 'Tutte';
    this.aggiornaFiltri();
  }

  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.normalizza(this.ricercaStazione);

    const base = this.tutteLeStazioni
      .filter(s => {
        const p = codiceProvinciaItalia(
          s.provincia,
          'Emilia-Romagna'
        );

        return (
          (
            this.provinciaSelezionata === 'Tutte' ||
            (
              this.provinciaSelezionata === 'ND'
                ? !p
                : p === this.provinciaSelezionata
            )
          ) &&
          (
            !this.soloRecenti ||
            this.isRecente(s)
          ) &&
          (
            !ricerca ||
            [
              s.nome,
              s.comune,
              s.provincia,
              s.codiceStazione,
              s.reteDataset,
              s.fonte
            ].some(v =>
              this.normalizza(v).includes(ricerca)
            )
          )
        );
      });

    this.conteggiRete = this.retiDisponibili.map(r => ({
      nome: r.valore, numero: base.filter(s => s.fonte === r.valore).length
    }));
    this.stazioniFiltrate = base
      .filter(s => this.reteSelezionata === 'Tutte' || s.fonte === this.reteSelezionata)
      .map(s => ({
        ...s,
        recente: this.isRecente(s)
      }));

    const separator = this.ordinamento.lastIndexOf('-');
    const campo = this.ordinamento.slice(0, separator);
    const dir = this.ordinamento.endsWith('-asc') ? 1 : -1;

    this.stazioniFiltrate.sort((a, b) => {
      if (campo === 'nome') {
        return dir * a.nome.localeCompare(b.nome, 'it');
      }

      const k = (
        campo === 'quota' ? 'quotaM' : campo
      ) as CampoMisura;

      const na = this.misura(a, k);
      const nb = this.misura(b, k);

      if (na === null) {
        return nb === null
          ? a.nome.localeCompare(b.nome, 'it')
          : 1;
      }

      if (nb === null) {
        return -1;
      }

      return (na - nb) * dir ||
        a.nome.localeCompare(b.nome, 'it');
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

  get stazioniVisibili(): Stazione[] {
    return this.stazioniFiltrate.slice(
      0,
      this.limiteVisualizzazione
    );
  }

  get etichettaOrdinamento(): string {
    return this.ordinamenti.find(
      o => o.valore === this.ordinamento
    )?.etichetta || 'Altitudine: più alte prima';
  }

  mostraAltre(): void {
    this.limiteVisualizzazione += this.passoVisualizzazione;
  }

  trackStazione(
    _i: number,
    s: StazioneMeteoSticker
  ): string {
    return String(s.id || s.nome);
  }
}
