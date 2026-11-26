
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';

import {
  StazioneMeteoSticker,
  StazioniMeteoRisposta
} from '../../../shared/sticker-meteo/sticker-meteo.model';

import {
  METEONETWORK_STAZIONI,
  nomeStazioneMeteoNetwork
} from '../../../shared/sticker-meteo/meteonetwork-stazioni.mapping';

import {
  provinciaComuneMNW
} from '../../italia-meteo/meteonetwork-province.mapping';

import {
  codiceProvinciaItalia,
  provinceDellaRegione
} from '../../italia-meteo/province-italia.mapping';

type ReteUmbria =
  | 'Tutte'
  | 'ItaliaMeteo Umbria'
  | 'MeteoNetwork';

type OrdinamentoUmbria =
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

interface StazioneUmbria extends StazioneMeteoSticker {
  codiceStazione?: string;
}

interface RispostaUmbria extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  errore?: string;
  messaggio?: string | null;
}

interface EsitoFonteUmbria {
  stazioni: StazioneUmbria[];
  errore: string;
  cacheObsoleta: boolean;
  aggiornatoAlle: string | null;
  messaggio: string;
}

@Component({
  selector: 'stazioni-umbria',
  templateUrl: './stazioni-umbria.component.html',
  styleUrls: ['./stazioni-umbria.component.css']
})
export class StazioniUmbriaComponent implements OnInit, OnDestroy {

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = [
    'localhost',
    '127.0.0.1'
  ].includes(window.location.hostname);

  readonly endpoint = '/assets/php/italiameteo.php';

  readonly urlUmbria = this.locale
    ? '/assets/data/italiameteo-umbria-snapshot.json'
    : this.endpoint;

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : this.endpoint;

  readonly province = provinceDellaRegione('Umbria');

  readonly sogliaMinuti = 120;
  readonly passoVisualizzazione = 24;

  readonly ordinamenti: Array<{
    valore: OrdinamentoUmbria;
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

  ricercaStazione = '';
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteUmbria = 'Tutte';
  ordinamento: OrdinamentoUmbria = 'quota-desc';
  soloRecenti = false;
  limiteVisualizzazione = 24;

  tutteLeStazioni: StazioneUmbria[] = [];
  stazioniFiltrate: StazioneUmbria[] = [];

  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';

  usaCacheObsoleta = false;
  ultimoAggiornamento: string | null = null;
  duplicatiRimossi = 0;

  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    // Manteniamo URL e impostazioni SEO della pagina.
    this.title =
      'Stazioni Meteo Umbria e Marche - Dati - Meteo Campoli';

    this.description =
      'Stazioni meteo Umbria: temperature, minime, massime, ' +
      'pioggia e altitudine di ItaliaMeteo e MeteoNetwork. ' +
      'Consulta le stazioni di Perugia e Terni con filtri condivisi.';

    this.keywords =
      'stazioni meteo Umbria e Marche, temperature Umbria, ' +
      'meteo Perugia, meteo Terni, ItaliaMeteo Umbria, ' +
      'stazioni MeteoNetwork, Meteo Campoli';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/umbria-marche';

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
    return codiceProvinciaItalia(value, 'Umbria');
  }

  /**
   * Determina la provincia PG/TR:
   * 1. eventuale sigla del backend
   * 2. comune ufficiale
   * 3. sigla riportata nel nome
   */
  private risolviProvincia(
    s: StazioneUmbria,
    comune: string,
    nome: string
  ): string | null {

    const provinciaAPI =
      this.codiceProvincia(s.provincia);

    if (provinciaAPI) {
      return provinciaAPI;
    }

    const provinciaComune =
      this.codiceProvincia(
        provinciaComuneMNW(comune, 'Umbria')
      );

    if (provinciaComune) {
      return provinciaComune;
    }

    const match = /\(([A-Z]{2})\)\s*$/.exec(nome);

    if (match) {
      return this.codiceProvincia(match[1]);
    }

    return null;
  }

  /**
   * Trasforma una stazione MeteoNetwork
   * in una scheda condivisa.
   */
  private adattaMeteoNetwork(
    s: StazioneUmbria
  ): StazioneUmbria | null {

    const codice = String(
      s.codiceStazione || s.nome || ''
    ).trim().toLowerCase();

    if (
      this.normalizza(s.regione) !== 'umbria' &&
      !codice.startsWith('mbr')
    ) {
      return null;
    }

    const info = METEONETWORK_STAZIONI[codice];

    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const comune = String(
      info?.[1] || s.comune || ''
    ).trim();

    return {
      ...s,
      id: 'mnw-' + (codice || s.id),
      codiceStazione: codice,
      nome,
      comune: comune || s.comune,
      provincia: this.risolviProvincia(
        s,
        comune,
        nome
      ),
      regione: 'Umbria',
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
   * Trasforma le stazioni ItaliaMeteo Umbria
   * nello stesso formato di MeteoNetwork.
   */
  private adattaItaliaMeteo(
    s: StazioneUmbria
  ): StazioneUmbria | null {

    if (
      s.regione &&
      this.normalizza(s.regione) !== 'umbria'
    ) {
      return null;
    }

    const comune = String(s.comune || '').trim();

    return {
      ...s,
      id: 'dpcn-umbria-' + s.id,
      regione: 'Umbria',
      provincia: this.risolviProvincia(
        s,
        comune,
        s.nome
      ),
      fonte: 'Protezione Civile'
    };
  }

  /**
   * Scarica e adatta una fonte.
   * In caso di errore mantiene disponibile l'altra rete.
   */
  private caricaFonte(
    url: string,
    rete: 'ItaliaMeteo Umbria' | 'MeteoNetwork'
  ) {
    let params = new HttpParams()
      .set('_', String(Date.now()));

    if (!this.locale) {
      params = params
        .set(
          'rete',
          rete === 'MeteoNetwork'
            ? 'mnw'
            : 'dpcn-umbria'
        )
        .set('regione', 'Umbria');
    }

    return this.http
      .get<RispostaUmbria>(url, { params })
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
              (s): s is StazioneUmbria =>
                !!s && s.tipo === 'meteo'
            )
            .map(s =>
              rete === 'MeteoNetwork'
                ? this.adattaMeteoNetwork(s)
                : this.adattaItaliaMeteo(s)
            )
            .filter(
              (s): s is StazioneUmbria =>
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
          } as EsitoFonteUmbria;
        }),

        catchError(error => {
          console.error(
            '[Stazioni Umbria] Errore ' + rete,
            error
          );

          return of({
            stazioni: [],
            errore: rete + ' non disponibile',
            cacheObsoleta: false,
            aggiornatoAlle: null,
            messaggio: ''
          } as EsitoFonteUmbria);
        })
      );
  }

  /**
   * Converte una misura in numero.
   * Gestisce valori con virgola e quota con
   * separatore delle migliaia.
   */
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

    let testo = valore
      .trim()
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

  /**
   * Restituisce il timestamp del rilievo.
   * Le date mancanti e quelle fittizie non
   * vengono considerate più recenti.
   */
  private timestampRilievo(
    s: StazioneUmbria
  ): number {
    const timestamp = Date.parse(
      s.rilevazione || ''
    );

    return Number.isFinite(timestamp) &&
    timestamp >= Date.UTC(2000, 0, 1)
      ? timestamp
      : Number.NEGATIVE_INFINITY;
  }

  private numeroMisure(
    s: StazioneUmbria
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
   * Rimuove i doppioni per nome normalizzato
   * e quota numerica.
   *
   * Mantiene:
   * - rilievo più recente;
   * - a parità di orario, più misure disponibili;
   * - a ulteriore parità, prima stazione incontrata.
   */
  private rimuoviDoppioni(
    stazioni: StazioneUmbria[]
  ): StazioneUmbria[] {

    const uniche = new Map<string, StazioneUmbria>();
    let indiceSingola = 0;

    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');

      // Non deduplicare sulla sola base del nome.
      if (!nome || quota === null) {
        uniche.set(
          'singola:' + indiceSingola++,
          s
        );
        continue;
      }

      const chiave = nome + '|' + String(quota);
      const precedente = uniche.get(chiave);

      if (!precedente) {
        uniche.set(chiave, s);
        continue;
      }

      const timestampNuovo =
        this.timestampRilievo(s);

      const timestampPrecedente =
        this.timestampRilievo(precedente);

      if (timestampNuovo > timestampPrecedente) {
        uniche.set(chiave, s);
        continue;
      }

      if (timestampNuovo < timestampPrecedente) {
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
   * Carica ItaliaMeteo Umbria e MeteoNetwork,
   * unisce e deduplica prima dei filtri.
   */
  caricaStazioni(): void {
    this.richiesta?.unsubscribe();

    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';

    this.richiesta = forkJoin({
      italiaMeteo: this.caricaFonte(
        this.urlUmbria,
        'ItaliaMeteo Umbria'
      ),
      meteonetwork: this.caricaFonte(
        this.urlMeteoNetwork,
        'MeteoNetwork'
      )
    }).subscribe(({ italiaMeteo, meteonetwork }) => {
      this.caricamentoStazioni = false;
      this.rispostaRicevuta = true;

      const originali: StazioneUmbria[] = [
        ...italiaMeteo.stazioni,
        ...meteonetwork.stazioni
      ];

      this.tutteLeStazioni =
        this.rimuoviDoppioni(originali);

      this.duplicatiRimossi =
        originali.length -
        this.tutteLeStazioni.length;

      this.usaCacheObsoleta =
        italiaMeteo.cacheObsoleta ||
        meteonetwork.cacheObsoleta;

      const date = [
        italiaMeteo.aggiornatoAlle,
        meteonetwork.aggiornatoAlle
      ]
        .filter(
          (d): d is string =>
            !!d && Number.isFinite(Date.parse(d))
        )
        .sort(
          (a, b) =>
            Date.parse(b) - Date.parse(a)
        );

      this.ultimoAggiornamento =
        date[0] || null;

      const errori = [
        italiaMeteo.errore,
        meteonetwork.errore
      ].filter(Boolean);

      const messaggi = [
        italiaMeteo.messaggio,
        meteonetwork.messaggio
      ].filter(Boolean);

      if (errori.length === 2) {
        this.erroreStazioni =
          'Entrambe le reti sono temporaneamente non disponibili.';
      } else if (errori.length === 1) {
        this.avvisoStazioni =
          errori[0] +
          ': mostro le stazioni della rete disponibile.';
      }

      if (messaggi.length) {
        this.avvisoStazioni +=
          (this.avvisoStazioni ? ' ' : '') +
          messaggi.join(' · ');
      }

      console.info('[Umbria] Unione reti', {
        originali: originali.length,
        uniche: this.tutteLeStazioni.length,
        duplicatiRimossi: this.duplicatiRimossi
      });

      this.aggiornaFiltri();
    });
  }

  /**
   * Opzioni Provincia con conteggi deduplicati
   * e coerenti con la rete selezionata.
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
        this.reteSelezionata !== 'Tutte' &&
        s.fonte !== this.reteSelezionata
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
        this.reteSelezionata === 'Tutte' ||
        s.fonte === this.reteSelezionata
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

  get conteggioItaliaMeteo(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'ItaliaMeteo Umbria'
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
    a: StazioneUmbria,
    b: StazioneUmbria
  ): number {
    const indice =
      this.ordinamento.lastIndexOf('-');

    const chiave =
      this.ordinamento.slice(0, indice);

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
          this.reteSelezionata !== 'Tutte' &&
          s.fonte !== this.reteSelezionata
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
      value === 'ItaliaMeteo Umbria' ||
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
    this.soloRecenti = false;
    this.ordinamento = 'quota-desc';

    this.aggiornaFiltri();
  }

  get stazioniVisibili(): StazioneUmbria[] {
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
