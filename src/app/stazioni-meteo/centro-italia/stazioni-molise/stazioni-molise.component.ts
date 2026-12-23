import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, merge, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';

import {
  StazioneMeteoSticker,
  StazioniMeteoRisposta
} from '../../../shared/sticker-meteo/sticker-meteo.model';

import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI,
  nomeStazioneMeteoNetwork
} from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';

import {
  provinciaComuneMNW
} from '../../italia-meteo/meteonetwork-province.mapping';

import {
  codiceProvinciaItalia,
  provinceDellaRegione
} from '../../italia-meteo/province-italia.mapping';

type ReteMolise =
  | 'Tutte'
  | 'ItaliaMeteo Molise'
  | 'MeteoNetwork';

type OrdinamentoMolise =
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

type CampoNumerico =
  | 'quotaM'
  | 'temperaturaC'
  | 'minimaC'
  | 'massimaC'
  | 'pioggiaOggiMm';

interface StazioneMolise extends StazioneMeteoSticker {
  codiceStazione?: string;
}

interface RispostaMolise extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  errore?: string;
  messaggio?: string | null;
}

interface EsitoFonteMolise {
  stazioni: StazioneMolise[];
  errore: string;
  cacheObsoleta: boolean;
  aggiornatoAlle: string | null;
  messaggio: string;
}

@Component({
    imports: [SharedModule],
    selector: 'stazioni-molise',
    templateUrl: './stazioni-molise.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-molise.component.css']
})
export class StazioniMoliseComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = [
    'localhost',
    '127.0.0.1'
  ].includes((this.mcIsBrowser ? window.location.hostname : ''));

  readonly endpoint = '/assets/php/italiameteo.php';

  readonly urlMolise = this.locale
    ? '/assets/data/italiameteo-molise-snapshot.json'
    : this.endpoint;

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : this.endpoint;

  readonly province = provinceDellaRegione('Molise');

  readonly passoVisualizzazione = 100;

  // Soglia comune per filtro e stato delle schede.
  readonly sogliaMinuti = 180;

  readonly ordinamenti: Array<{
    valore: OrdinamentoMolise;
    etichetta: string;
  }> = [
    {
      valore: 'quota-desc',
      etichetta: 'Altitudine: più alte prima'
    },
    {
      valore: 'quota-asc',
      etichetta: 'Altitudine: più basse prima'
    },
    {
      valore: 'temperaturaC-desc',
      etichetta: 'Temperatura: più calde prima'
    },
    {
      valore: 'temperaturaC-asc',
      etichetta: 'Temperatura: più fredde prima'
    },
    {
      valore: 'minimaC-desc',
      etichetta: 'Minima: più alta prima'
    },
    {
      valore: 'minimaC-asc',
      etichetta: 'Minima: più bassa prima'
    },
    {
      valore: 'massimaC-desc',
      etichetta: 'Massima: più alta prima'
    },
    {
      valore: 'massimaC-asc',
      etichetta: 'Massima: più bassa prima'
    },
    {
      valore: 'pioggiaOggiMm-desc',
      etichetta: 'Pioggia: più piovose prima'
    },
    {
      valore: 'pioggiaOggiMm-asc',
      etichetta: 'Pioggia: meno piovose prima'
    },
    {
      valore: 'nome-asc',
      etichetta: 'Nome: A–Z'
    },
    {
      valore: 'nome-desc',
      etichetta: 'Nome: Z–A'
    }
  ];

  /**
   * Eccezioni per alcune postazioni DPCN Molise
   * la cui denominazione non corrisponde al comune.
   */
  private readonly provinceDpcn:
    Readonly<Record<string, string>> = {
    // Postazioni idrometriche/pluviometriche prive di provincia nel backend.
    // Associazioni verificate sul territorio; nessuna attribuzione automatica
    // per localita' non identificate con certezza.
    pontebarrea: 'CB',                 // Tufara (CB), fiume Fortore
    ponteventicinquearchi: 'IS',       // area Montaquila (IS), Volturno
    ponte25archi: 'IS',                // denominazione alternativa DPCN
    ponteliscione: 'CB',               // Guardialfiera (CB), Biferno
    pontecaprafica: 'CB',              // fiume Trigno, Molise
    tappinoagambatesa: 'CB',          // Gambatesa (CB)
    tappinogambatesa: 'CB',
    castropignanoidro: 'CB',
    sanmartinoinpensilis: 'CB',
    santamartinoinpensilis: 'CB',

    bonefro: 'CB',
    campobasso: 'CB',
    campochiaro: 'CB',
    campochiaroquirino: 'CB',
    caprafica: 'CB',
    castelmauro: 'CB',
    gambatesa: 'CB',
    lucitobiferno: 'CB',
    mafalda: 'CB',
    palata: 'CB',
    termoli: 'CB',
    triventopluvio: 'CB',

    capracotta: 'IS',
    collialvolturno: 'IS',
    forlidelsannio: 'IS',
    fornelli: 'IS',
    frosolone: 'IS',
    isernia: 'IS',
    montefortemeteo: 'IS',
    montefortenivo: 'IS',
    pietrabbondante: 'IS',
    roccamandolfi: 'IS',
    trignoapescolanciano: 'IS',
    vandraafornelli: 'IS'
  };

  ricercaStazione = '';
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteMolise = 'Tutte';

  ordinamento: OrdinamentoMolise = 'quota-desc';
  soloRecenti = true;
  limiteVisualizzazione = 100;

  tutteLeStazioni: StazioneMolise[] = [];
  stazioniFiltrate: StazioneMolise[] = [];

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
    this.title =
      'Stazioni Meteo Molise - Dati - Meteo Campoli';

    this.description =
      'Stazioni meteo Molise: temperatura, minime, massime, ' +
      'precipitazioni e altitudine delle reti ItaliaMeteo ' +
      'Molise e MeteoNetwork, con filtri e ordinamento.';

    this.keywords =
      'temperature molise, meteo campoli molise, ' +
      'stazioni meteo molise, stazioni meteo campobasso, ' +
      'stazioni meteo isernia, meteonetwork molise, ' +
      'italiameteo molise';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/molise';

    this.ogImage = '';

    this.seo.updateMetaInfo(
      this.title,
      this.description,
      this.keywords,
      this.ogUrl,
      this.ogImage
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

  private normalizza(
    value: string | null | undefined
  ): string {
    return String(value || '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT')
      .replace(/[^a-z0-9]/g, '');
  }

  private codiceProvincia(
    value: string | null | undefined
  ): string | null {
    return codiceProvinciaItalia(value, 'Molise');
  }

  /**
   * Recupera la provincia tramite:
   * 1. risposta del backend;
   * 2. comune anagrafico;
   * 3. eccezioni DPCN;
   * 4. eventuale sigla tra parentesi.
   */
  private risolviProvincia(
    s: StazioneMolise,
    rete: 'ItaliaMeteo Molise' | 'MeteoNetwork',
    comune: string,
    nome: string
  ): string | null {
    const daAPI = this.codiceProvincia(s.provincia);

    if (daAPI) {
      return daAPI;
    }

    const daComune = this.codiceProvincia(
      provinciaComuneMNW(comune, 'Molise')
    );

    if (daComune) {
      return daComune;
    }

    if (rete === 'ItaliaMeteo Molise') {
      const chiave = this.normalizza(nome);

      const daDpcn = this.codiceProvincia(
        this.provinceDpcn[chiave]
      );

      if (daDpcn) {
        return daDpcn;
      }
    }

    const match = /\(([A-Z]{2})\)\s*$/.exec(nome);

    return match
      ? this.codiceProvincia(match[1])
      : null;
  }

  /**
   * Adatta le stazioni MeteoNetwork al formato comune.
   */
  private adattaMeteoNetwork(
    s: StazioneMolise
  ): StazioneMolise | null {
    const codice = String(
      s.codiceStazione || s.nome || ''
    ).trim().toLowerCase();

    if (
      this.normalizza(s.regione) !== 'molise' &&
      !codice.startsWith('mls')
    ) {
      return null;
    }

    const info = METEONETWORK_STAZIONI[codice];

    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const comune = String(
      info?.[1] || s.comune || ''
    ).trim();

    const provincia = this.risolviProvincia(
      s,
      'MeteoNetwork',
      comune,
      nome
    );

    return {
      ...s,
      id: 'mnw-' + (codice || s.id),
      codiceStazione: codice,
      nome,
      comune: comune || s.comune,
      regione: 'Molise',
      provincia,
      fonte: 'MeteoNetwork',
      paginaFonte: codice
        ? 'https://my.meteonetwork.it/station/' +
        encodeURIComponent(codice)
        : s.paginaFonte,
      testoLink: codice
        ? 'Scheda stazione'
        : s.testoLink
    };
  }

  /**
   * Adatta le stazioni della rete DPCN Molise.
   */
  private adattaDpcnMolise(
    s: StazioneMolise
  ): StazioneMolise | null {
    if (
      s.regione &&
      this.normalizza(s.regione) !== 'molise'
    ) {
      return null;
    }

    const comune = String(s.comune || '').trim();

    return {
      ...s,
      id: 'dpcn-molise-' + s.id,
      regione: 'Molise',
      provincia: this.risolviProvincia(
        s,
        'ItaliaMeteo Molise',
        comune,
        s.nome
      ),
      fonte: 'Protezione Civile'
    };
  }

  /**
   * Ogni rete viene caricata indipendentemente.
   * Un errore non impedisce di mostrare l'altra.
   */
  private caricaFonte(
    url: string,
    rete: 'ItaliaMeteo Molise' | 'MeteoNetwork'
  ) {
    let params = new HttpParams()
      .set('_', String(Date.now()));

    if (!this.locale) {
      params = params
        .set(
          'rete',
          rete === 'MeteoNetwork'
            ? 'mnw'
            : 'dpcn-molise'
        )
        .set('regione', 'Molise');
    }

    return conMappaturaMeteoNetwork(this.http
      .get<RispostaMolise>(url, { params }), rete === 'MeteoNetwork')
      .pipe(
        map(risposta => {
          if (
            !risposta ||
            !Array.isArray(risposta.stazioni)
          ) {
            throw new Error(
              'Risposta non valida: ' + rete
            );
          }

          const stazioni = risposta.stazioni
            .filter(
              (s): s is StazioneMolise =>
                !!s && s.tipo === 'meteo'
            )
            .map(s =>
              rete === 'MeteoNetwork'
                ? this.adattaMeteoNetwork(s)
                : this.adattaDpcnMolise(s)
            )
            .filter(
              (s): s is StazioneMolise =>
                s !== null
            );

          return {
            stazioni,
            errore: '',
            cacheObsoleta:
              !!risposta.cacheObsoleta,
            aggiornatoAlle:
              risposta.aggiornatoAlle || null,
            messaggio:
              risposta.messaggio || ''
          } as EsitoFonteMolise;
        }),

        catchError(error => {
          console.error(
            '[Stazioni Molise] Errore rete ' + rete,
            error
          );

          return of({
            stazioni: [],
            errore: rete + ' non disponibile',
            cacheObsoleta: false,
            aggiornatoAlle: null,
            messaggio: ''
          } as EsitoFonteMolise);
        })
      );
  }

  /**
   * Timestamp originale della misura.
   * Le date mancanti o fittizie valgono come meno recenti.
   */
  private timestampRilievo(
    s: StazioneMolise
  ): number {
    const timestamp = Date.parse(
      s.rilevazione || ''
    );

    return Number.isFinite(timestamp) &&
    timestamp >= Date.UTC(2000, 0, 1)
      ? timestamp
      : Number.NEGATIVE_INFINITY;
  }

  private misura(
    s: StazioneMeteoSticker,
    campo: CampoNumerico
  ): number | null {
    const valore: unknown = s[campo];

    if (typeof valore === 'number') {
      return Number.isFinite(valore)
        ? valore
        : null;
    }

    if (typeof valore !== 'string') {
      return null;
    }

    let testo = valore.trim()
      .replace(/\s*(m|mm|°C|%)\s*$/i, '')
      .trim();

    if (!testo) {
      return null;
    }

    if (campo === 'quotaM') {
      testo = testo.replace(
        /\.(?=\d{3}(?:\D|$))/g,
        ''
      );
    }

    const numero = Number(
      testo.replace(',', '.')
    );

    return Number.isFinite(numero)
      ? numero
      : null;
  }

  private numeroMisure(
    s: StazioneMolise
  ): number {
    const campi: CampoNumerico[] = [
      'temperaturaC',
      'minimaC',
      'massimaC',
      'pioggiaOggiMm'
    ];

    return campi.filter(
      campo => this.misura(s, campo) !== null
    ).length;
  }

  /**
   * Elimina i doppioni per nome + altitudine.
   *
   * Esempio:
   * - stessa stazione, due reti, stessa quota:
   *   mantiene la misura più recente;
   * - stessa quota ma nome differente:
   *   conserva entrambe;
   * - quota non disponibile:
   *   non elimina sulla base del solo nome.
   */
  private rimuoviDoppioni(
    stazioni: StazioneMolise[]
  ): StazioneMolise[] {
    const uniche = new Map<string, StazioneMolise>();

    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');

      if (!nome || quota === null) {
        uniche.set(
          'singola:' + uniche.size,
          s
        );
        continue;
      }

      // La provincia nella chiave impedisce di unire
      // località omonime situate in province diverse.
      // Se una provincia è assente, si usa solo
      // nome + quota, come richiesto.
      const chiave = nome + '|' + String(quota);

      const precedente = uniche.get(chiave);

      if (!precedente) {
        uniche.set(chiave, s);
        continue;
      }

      const nuovoTimestamp =
        this.timestampRilievo(s);

      const vecchioTimestamp =
        this.timestampRilievo(precedente);

      if (nuovoTimestamp > vecchioTimestamp) {
        uniche.set(chiave, s);
        continue;
      }

      if (nuovoTimestamp < vecchioTimestamp) {
        continue;
      }

      if (
        this.numeroMisure(s) >
        this.numeroMisure(precedente)
      ) {
        uniche.set(chiave, s);
      }
    }

    return Array.from(uniche.values());
  }

  /**
   * Avvia entrambe le chiamate in parallelo e pubblica i risultati
   * non appena una delle reti risponde, senza attendere l'altra.
   *
   * Quando arriva la seconda risposta esegue nuovamente merge,
   * deduplicazione, filtri e ordinamento. Il loader rimane visibile
   * fino al completamento di entrambe le richieste (anche in errore).
   */
  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();

    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';

    let dpcn: EsitoFonteMolise | null = null;
    let mnw: EsitoFonteMolise | null = null;
    let risposteCompletate = 0;

    const richiestaDpcn = this.caricaFonte(
      this.urlMolise,
      'ItaliaMeteo Molise'
    ).pipe(
      map(esito => ({ rete: 'dpcn' as const, esito }))
    );

    const richiestaMnw = this.caricaFonte(
      this.urlMeteoNetwork,
      'MeteoNetwork'
    ).pipe(
      map(esito => ({ rete: 'mnw' as const, esito }))
    );

    // merge emette alla prima risposta, a differenza di forkJoin.
    this.richiesta = merge(richiestaDpcn, richiestaMnw)
      .subscribe(({ rete, esito }) => {
        this.mcZonelessCdr.markForCheck();
        if (rete === 'dpcn') {
          dpcn = esito;
        } else {
          mnw = esito;
        }

        risposteCompletate++;
        const completato = risposteCompletate === 2;

        const originali: StazioneMolise[] = [
          ...(dpcn?.stazioni || []),
          ...(mnw?.stazioni || [])
        ];

        this.tutteLeStazioni = this.rimuoviDoppioni(originali);
        this.duplicatiRimossi =
          originali.length - this.tutteLeStazioni.length;

        this.usaCacheObsoleta =
          !!dpcn?.cacheObsoleta || !!mnw?.cacheObsoleta;

        const date = [
          dpcn?.aggiornatoAlle,
          mnw?.aggiornatoAlle
        ]
          .filter((d): d is string =>
            !!d && Number.isFinite(Date.parse(d))
          )
          .sort((a, b) => Date.parse(b) - Date.parse(a));

        this.ultimoAggiornamento = date[0] || null;

        const errori = [dpcn?.errore, mnw?.errore]
          .filter((errore): errore is string => !!errore);

        const messaggi = [dpcn?.messaggio, mnw?.messaggio]
          .filter((messaggio): messaggio is string => !!messaggio);

        this.erroreStazioni = '';
        this.avvisoStazioni = '';

        if (completato && errori.length === 2) {
          this.erroreStazioni =
            'Entrambe le reti sono temporaneamente non disponibili.';
        } else if (errori.length > 0) {
          this.avvisoStazioni = completato
            ? errori.join(' · ') +
              ': mostro le stazioni della rete disponibile.'
            : errori.join(' · ') +
              ': attendo ancora la risposta dell’altra rete.';
        }

        if (messaggi.length > 0) {
          this.avvisoStazioni +=
            (this.avvisoStazioni ? ' ' : '') + messaggi.join(' · ');
        }

        this.rispostaRicevuta = true;
        this.caricamentoStazioni = !completato;

        // Aggiorna subito le schede e i conteggi, anche durante il loader.
        this.aggiornaFiltri();

        console.info('[Molise] Aggiornamento progressivo reti', {
          reteRicevuta: rete,
          richiesteCompletate: risposteCompletate,
          originali: originali.length,
          uniche: this.tutteLeStazioni.length,
          duplicatiRimossi: this.duplicatiRimossi
        });
      });
  }

  /**
   * Il filtro usa il nome visualizzato della rete, mentre il backend
   * identifica correttamente la fonte DPCN come Protezione Civile.
   * Manteniamo entrambi i nomi per compatibilità con vecchie cache.
   */
  private corrispondeRete(s: StazioneMolise): boolean {
    if (this.reteSelezionata === 'Tutte') return true;
    if (this.reteSelezionata === 'ItaliaMeteo Molise') {
      return s.fonte === 'Protezione Civile' ||
        s.fonte === 'ItaliaMeteo Molise';
    }
    return s.fonte === this.reteSelezionata;
  }

  /**
   * Opzioni provincia con conteggi già deduplicati.
   */
  get provinceDisponibili(): Array<{
    valore: string;
    nome: string;
    numero: number;
  }> {
    const conteggi: Record<string, number> = {};
    let nonDeterminate = 0;

    for (const s of this.tutteLeStazioni) {
      if (
        !this.corrispondeRete(s)
      ) {
        continue;
      }

      const provincia = this.codiceProvincia(
        s.provincia
      );

      if (provincia) {
        conteggi[provincia] =
          (conteggi[provincia] || 0) + 1;
      } else {
        nonDeterminate++;
      }
    }

    const lista = this.province.map(p => ({
      valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')',
      numero: conteggi[p.codice] || 0
    }));

    if (nonDeterminate) {
      lista.push({
        valore: 'ND',
        nome: 'Provincia non determinata',
        numero: nonDeterminate
      });
    }

    return lista;
  }

  get totaleStazioniRete(): number {
    return this.tutteLeStazioni.filter(
      s =>
        this.corrispondeRete(s)
    ).length;
  }

  get provinciaTesto(): string {
    if (this.provinciaSelezionata === 'Tutte') {
      return 'Tutte le province';
    }

    return this.provinceDisponibili.find(
      p => p.valore === this.provinciaSelezionata
    )?.nome || 'Tutte le province';
  }

  get conteggioDpcn(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'Protezione Civile' || s.fonte === 'ItaliaMeteo Molise'
    ).length;
  }

  get conteggioMeteoNetwork(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'MeteoNetwork'
    ).length;
  }

  get ultimeRecenti(): number {
    return this.stazioniFiltrate.filter(
      s => this.isRecente(s)
    ).length;
  }

  get ordinamentoTesto(): string {
    return this.ordinamenti.find(
      x => x.valore === this.ordinamento
    )?.etichetta || '';
  }

  get aggiornamentoTesto(): string {
    const timestamp = Date.parse(
      this.ultimoAggiornamento || ''
    );

    if (!Number.isFinite(timestamp)) {
      return 'N/D';
    }

    return new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(timestamp);
  }

  isRecente(
    s: StazioneMeteoSticker
  ): boolean {
    const timestamp = Date.parse(
      s.rilevazione || ''
    );

    if (
      !Number.isFinite(timestamp) ||
      timestamp < Date.UTC(2000, 0, 1)
    ) {
      return false;
    }

    const minuti =
      (Date.now() - timestamp) / 60000;

    return minuti >= -5 &&
      minuti <= this.sogliaMinuti;
  }

  private confronta(
    a: StazioneMolise,
    b: StazioneMolise
  ): number {
    const indice = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, indice);

    const segno = this.ordinamento.endsWith('-asc')
      ? 1
      : -1;

    if (chiave === 'nome') {
      return segno * a.nome.localeCompare(
        b.nome, 'it'
      );
    }

    const campo = (
      chiave === 'quota'
        ? 'quotaM'
        : chiave
    ) as CampoNumerico;

    const av = this.misura(a, campo);
    const bv = this.misura(b, campo);

    if (av === null && bv === null) {
      return a.nome.localeCompare(b.nome, 'it');
    }

    if (av === null) return 1;
    if (bv === null) return -1;

    return segno * (av - bv) ||
      a.nome.localeCompare(b.nome, 'it');
  }

  /**
   * Filtri condivisi per entrambe le reti.
   */
  aggiornaFiltri(): void {
    this.limiteVisualizzazione =
      this.passoVisualizzazione;

    const ricerca = this.ricercaStazione
      .trim()
      .toLocaleLowerCase('it-IT');

    this.stazioniFiltrate = this.tutteLeStazioni
      .filter(s => {
        if (
          !this.corrispondeRete(s)
        ) {
          return false;
        }

        const provincia = this.codiceProvincia(
          s.provincia
        );

        if (
          this.provinciaSelezionata === 'ND' &&
          provincia !== null
        ) {
          return false;
        }

        if (
          this.provinciaSelezionata !== 'Tutte' &&
          this.provinciaSelezionata !== 'ND' &&
          provincia !== this.provinciaSelezionata
        ) {
          return false;
        }

        if (
          this.soloRecenti &&
          !this.isRecente(s)
        ) {
          return false;
        }

        if (
          ricerca &&
          ![
            s.nome,
            s.comune,
            s.provincia,
            s.codiceStazione,
            s.fonte
          ].some(
            v => String(v || '')
              .toLocaleLowerCase('it-IT')
              .includes(ricerca)
          )
        ) {
          return false;
        }

        return true;
      })
      .map(s => ({
        ...s,
        recente: this.isRecente(s)
      }));

    this.stazioniFiltrate.sort(
      (a, b) => this.confronta(a, b)
    );
  }

  cambiaProvincia(value: string): void {
    this.provinciaSelezionata =
      value === 'Tutte' ||
      this.provinceDisponibili.some(
        p => p.valore === value
      )
        ? value
        : 'Tutte';

    this.aggiornaFiltri();
  }

  cambiaRete(value: string): void {
    this.reteSelezionata =
      value === 'ItaliaMeteo Molise' ||
      value === 'MeteoNetwork'
        ? value
        : 'Tutte';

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

  get stazioniVisibili(): StazioneMolise[] {
    return this.stazioniFiltrate.slice(
      0,
      this.limiteVisualizzazione
    );
  }

  mostraAltre(): void {
    this.limiteVisualizzazione +=
      this.passoVisualizzazione;
  }

  trackStazione(
    _index: number,
    s: StazioneMeteoSticker
  ): string {
    return s.id;
  }
}
