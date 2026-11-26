

import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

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

type ReteLazio = 'Tutte' | 'Meteo Lazio' | 'MeteoNetwork' | 'DPCN Lazio';

type ParametroMeteo =
  | 'temperaturaC'
  | 'minimaC'
  | 'massimaC'
  | 'pioggiaOggiMm';

type OrdinamentoLazio =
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

interface StazioneLazio extends StazioneMeteoSticker {
  codiceStazione?: string;
}

interface RispostaLazio extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  errore?: string;
  messaggio?: string | null;
}

interface EsitoFonteLazio {
  stazioni: StazioneLazio[];
  errore: string;
  cacheObsoleta: boolean;
  aggiornatoAlle: string | null;
  messaggio: string;
}

@Component({
  selector: 'stazioni-lazio',
  templateUrl: './stazioni-lazio.component.html',
  styleUrls: ['./stazioni-lazio.component.css']
})
export class StazioniLazioComponent implements OnInit, OnDestroy {

  // Cache busting per gli sticker orizzontali storici.
  preventCache = Math.random();
  // Partenza senza overlay: la griglia moderna carica indipendentemente.
  imageLoader = false;

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  readonly urlMeteoLazio = this.locale
    ? '/assets/data/meteo-lazio-snapshot.json'
    : '/assets/php/meteo-lazio.php';

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : '/assets/php/italiameteo.php';

  readonly urlDpcnLazio = this.locale
    ? '/assets/data/italiameteo-lazio-snapshot.json'
    : '/assets/php/italiameteo.php';

  readonly province = provinceDellaRegione('Lazio');

  readonly passoVisualizzazione = 24;
  readonly sogliaMinuti = 120;

  readonly parametriFiltro: Array<{
    valore: ParametroMeteo;
    etichetta: string;
  }> = [
    {
      valore: 'temperaturaC',
      etichetta: 'Temperatura attuale (°C)'
    },
    {
      valore: 'minimaC',
      etichetta: 'Minima di oggi (°C)'
    },
    {
      valore: 'massimaC',
      etichetta: 'Massima di oggi (°C)'
    },
    {
      valore: 'pioggiaOggiMm',
      etichetta: 'Pioggia oggi (mm)'
    }
  ];

  readonly ordinamenti: Array<{
    valore: OrdinamentoLazio;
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

  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteLazio = 'Tutte';
  ricercaStazione = '';

  parametroFiltro: ParametroMeteo = 'temperaturaC';
  valoreMinimo = '';
  valoreMassimo = '';

  soloRecenti = !this.locale;
  ordinamento: OrdinamentoLazio = 'quota-desc';
  limiteVisualizzazione = 24;

  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';

  ultimoAggiornamento: string | null = null;
  usaCacheObsoleta = false;

  tutteLeStazioni: StazioneLazio[] = [];
  stazioniFiltrate: StazioneLazio[] = [];

  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.title =
      'Stazioni Meteo Lazio - Temperature in tempo reale - Meteo Campoli';

    this.description =
      'Stazioni meteo Lazio: temperatura attuale, minime, massime, ' +
      'pioggia e altitudine delle reti Meteo Regione Lazio, MeteoNetwork e DPCN Lazio. ' +
      'Ricerca, filtri e ordinamento condivisi.';

    this.keywords =
      'temperature Lazio, stazioni meteo Lazio, Meteo Regione Lazio, ' +
      'MeteoNetwork, DPCN Lazio, stazioni meteo Frosinone, Roma, Rieti, ' +
      'Latina, Viterbo, Meteo Campoli';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/lazio';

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
    valore: string | null | undefined
  ): string {
    return String(valore || '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT')
      .replace(/[^a-z0-9]/g, '');
  }

  /**
   * Arricchisce il dato MeteoNetwork utilizzando
   * il mapping delle stazioni e dei comuni.
   */
  private adattaMeteoNetwork(
    s: StazioneLazio
  ): StazioneLazio | null {

    const codice = String(
      s.codiceStazione || s.nome || ''
    ).trim().toLowerCase();

    const regione = this.normalizza(s.regione);

    if (
      regione !== 'lazio' &&
      !codice.startsWith('laz')
    ) {
      return null;
    }

    const info = METEONETWORK_STAZIONI[codice];

    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const comune = String(
      info?.[1] || s.comune || ''
    ).trim();

    const provinciaDaAPI = codiceProvinciaItalia(
      s.provincia,
      'Lazio'
    );

    const provinciaDaComune = codiceProvinciaItalia(
      provinciaComuneMNW(comune, 'Lazio'),
      'Lazio'
    );

    const match = /\(([A-Z]{2})\)\s*$/.exec(
      s.nome || ''
    );

    const provinciaDaNome = match
      ? codiceProvinciaItalia(match[1], 'Lazio')
      : null;

    const provincia =
      provinciaDaAPI ||
      provinciaDaComune ||
      provinciaDaNome ||
      null;

    return {
      ...s,
      id: 'mnw-' + (codice || s.id),
      codiceStazione: codice,
      nome,
      comune: comune || s.comune,
      provincia,
      regione: 'Lazio',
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
   * Adatta i dati Meteo Regione Lazio allo stesso
   * formato usato dagli sticker MeteoNetwork.
   */
  private adattaMeteoLazio(
    s: StazioneLazio
  ): StazioneLazio | null {

    if (
      s.regione &&
      this.normalizza(s.regione) !== 'lazio'
    ) {
      return null;
    }

    return {
      ...s,
      id: 'meteo-lazio-' + s.id,
      regione: 'Lazio',
      provincia:
        codiceProvinciaItalia(s.provincia, 'Lazio') ||
        null,
      fonte: 'Meteo Lazio'
    };
  }

  /**
   * Converte le stazioni Protezione Civile / DPCN Lazio.
   * Usa la provincia del feed quando disponibile;
   * in alternativa prova il comune del dato stesso.
   */
  private adattaDpcnLazio(
    s: StazioneLazio
  ): StazioneLazio | null {
    if (s.regione && this.normalizza(s.regione) !== 'lazio') {
      return null;
    }

    const comune = String(s.comune || '').trim();
    const provincia =
      codiceProvinciaItalia(s.provincia, 'Lazio') ||
      codiceProvinciaItalia(
        provinciaComuneMNW(comune, 'Lazio'),
        'Lazio'
      ) || null;

    return {
      ...s,
      id: 'dpcn-lazio-' + s.id,
      regione: 'Lazio',
      provincia,
      fonte: 'Protezione Civile'
    };
  }

  /**
   * Carica una fonte e converte la risposta
   * in un formato comune.
   *
   * L'errore di una rete non blocca l'altra.
   */
  private caricaFonte(
    url: string,
    rete: 'Meteo Lazio' | 'MeteoNetwork' | 'DPCN Lazio'
  ) {
    let params = new HttpParams()
      .set('_', String(Date.now()));

    if (rete !== 'Meteo Lazio' && !this.locale) {
      params = params
        .set('rete', rete === 'MeteoNetwork' ? 'mnw' : 'dpcn-lazio')
        .set('regione', 'Lazio');
    }

    return this.http.get<RispostaLazio>(
      url,
      { params }
    ).pipe(
      map(risposta => {
        if (
          !risposta ||
          !Array.isArray(risposta.stazioni)
        ) {
          throw new Error(
            'Risposta ' + rete + ' non valida'
          );
        }

        if (risposta.errore && risposta.stazioni.length === 0) {
          throw new Error(String(risposta.errore));
        }

        const stazioni = risposta.stazioni
          .filter(
            (s): s is StazioneLazio =>
              !!s && s.tipo === 'meteo'
          )
          .map(s =>
            rete === 'MeteoNetwork'
              ? this.adattaMeteoNetwork(s)
              : rete === 'DPCN Lazio'
                ? this.adattaDpcnLazio(s)
                : this.adattaMeteoLazio(s)
          )
          .filter(
            (s): s is StazioneLazio =>
              s !== null
          );

        return {
          stazioni,
          errore: '',
          cacheObsoleta: !!risposta.cacheObsoleta,
          aggiornatoAlle: risposta.aggiornatoAlle || null,
          messaggio: risposta.messaggio || ''
        } as EsitoFonteLazio;
      }),
      catchError(error => {
        console.error(
          '[Stazioni Lazio] Errore ' + rete,
          error
        );

        return of({
          stazioni: [],
          errore: rete + ' non disponibile',
          cacheObsoleta: false,
          aggiornatoAlle: null,
          messaggio: ''
        } as EsitoFonteLazio);
      })
    );
  }


  /**
   * Carica Meteo Lazio, MeteoNetwork e DPCN Lazio in parallelo.
   *
   * Le stazioni vengono:
   * 1. recuperate dalle rispettive API;
   * 2. convertite nello stesso formato;
   * 3. unite in un solo array;
   * 4. deduplicate per nome + altitudine;
   * 5. filtrate e ordinate.
   *
   * Se una fonte fallisce, l'altra rimane disponibile.
   */
  caricaStazioni(): void {
    this.richiesta?.unsubscribe();

    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';

    this.richiesta = forkJoin({
      meteoLazio: this.caricaFonte(
        this.urlMeteoLazio,
        'Meteo Lazio'
      ),
      meteonetwork: this.caricaFonte(
        this.urlMeteoNetwork,
        'MeteoNetwork'
      ),
      dpcnLazio: this.caricaFonte(
        this.urlDpcnLazio,
        'DPCN Lazio'
      )
    }).subscribe(({ meteoLazio, meteonetwork, dpcnLazio }) => {

      this.caricamentoStazioni = false;
      this.rispostaRicevuta = true;

      // Tutte le osservazioni prima della deduplicazione.
      const stazioniOriginali: StazioneLazio[] = [
        ...meteoLazio.stazioni,
        ...meteonetwork.stazioni,
        ...dpcnLazio.stazioni
      ];

      // Una sola osservazione per nome + altitudine,
      // privilegiando quella più aggiornata.
      this.tutteLeStazioni =
        this.rimuoviDoppioni(stazioniOriginali);

      this.usaCacheObsoleta =
        meteoLazio.cacheObsoleta ||
        meteonetwork.cacheObsoleta ||
        dpcnLazio.cacheObsoleta;

      const date = [
        meteoLazio.aggiornatoAlle,
        meteonetwork.aggiornatoAlle,
        dpcnLazio.aggiornatoAlle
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
        meteoLazio.errore,
        meteonetwork.errore,
        dpcnLazio.errore
      ].filter(Boolean);

      const messaggi = [
        meteoLazio.messaggio,
        meteonetwork.messaggio,
        dpcnLazio.messaggio
      ].filter(Boolean);

      if (errori.length === 3) {
        this.erroreStazioni =
          'Tutte e tre le reti sono temporaneamente non disponibili.';
      } else if (errori.length > 0) {
        this.avvisoStazioni =
          errori.join(' · ') +
          ': visualizzo le stazioni delle reti disponibili.';
      }

      if (messaggi.length) {
        this.avvisoStazioni +=
          (this.avvisoStazioni ? ' ' : '') +
          messaggi.join(' · ');
      }

      const duplicatiRimossi =
        stazioniOriginali.length -
        this.tutteLeStazioni.length;

      console.info(
        '[Stazioni Lazio] Deduplicazione:',
        {
          originali: stazioniOriginali.length,
          uniche: this.tutteLeStazioni.length,
          duplicatiRimossi
        }
      );

      // Tutti i filtri e i conteggi partono
      // esclusivamente dalle stazioni uniche.
      this.aggiornaFiltri();
    });
  }


  /**
   * Elimina le stazioni duplicate quando coincidono:
   * - nome, ignorando maiuscole, accenti e punteggiatura;
   * - altitudine numerica.
   *
   * Tra due duplicati conserva:
   * 1. quello con il rilievo più recente;
   * 2. a parità di rilievo, quello con più dati disponibili;
   * 3. a ulteriore parità, quello incontrato per primo.
   *
   * Una quota assente non è sufficiente per stabilire
   * che due stazioni siano la stessa postazione.
   */
  private rimuoviDoppioni(
    stazioni: StazioneLazio[]
  ): StazioneLazio[] {

    const uniche = new Map<string, StazioneLazio>();

    const timestampValido = (
      s: StazioneLazio
    ): number => {
      const timestamp = Date.parse(s.rilevazione || '');

      return Number.isFinite(timestamp) &&
      timestamp >= Date.UTC(2000, 0, 1)
        ? timestamp
        : Number.NEGATIVE_INFINITY;
    };

    const numeroMisure = (
      s: StazioneLazio
    ): number => {
      const campi: Array<
        'temperaturaC' |
        'minimaC' |
        'massimaC' |
        'pioggiaOggiMm'
      > = [
        'temperaturaC',
        'minimaC',
        'massimaC',
        'pioggiaOggiMm'
      ];

      return campi.filter(
        campo => this.misura(s, campo) !== null
      ).length;
    };

    for (const stazione of stazioni) {

      const nome = this.normalizza(stazione.nome);

      const quota = this.misura(
        stazione,
        'quotaM'
      );

      // Non unire postazioni se mancano nome o quota.
      if (!nome || quota === null) {
        uniche.set(
          'singola:' + uniche.size,
          stazione
        );
        continue;
      }

      const chiave = nome + '|' + String(quota);

      const esistente = uniche.get(chiave);

      if (!esistente) {
        uniche.set(chiave, stazione);
        continue;
      }

      const timestampNuovo =
        timestampValido(stazione);

      const timestampEsistente =
        timestampValido(esistente);

      if (timestampNuovo > timestampEsistente) {
        uniche.set(chiave, stazione);
        continue;
      }

      if (timestampNuovo < timestampEsistente) {
        continue;
      }

      // A parità di aggiornamento, preferisce
      // la scheda con più misure disponibili.
      if (
        numeroMisure(stazione) >
        numeroMisure(esistente)
      ) {
        uniche.set(chiave, stazione);
      }
    }

    return Array.from(uniche.values());
  }



  /**
   * Elenco province con conteggio delle stazioni
   * di entrambe le reti.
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

      const provincia = codiceProvinciaItalia(
        s.provincia,
        'Lazio'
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

  get numeroProvincia(): number {
    return this.tutteLeStazioni.filter(s => {
      if (
        this.reteSelezionata !== 'Tutte' &&
        s.fonte !== this.reteSelezionata
      ) {
        return false;
      }

      if (this.provinciaSelezionata === 'Tutte') {
        return true;
      }

      const provincia = codiceProvinciaItalia(
        s.provincia,
        'Lazio'
      );

      return this.provinciaSelezionata === 'ND'
        ? provincia === null
        : provincia === this.provinciaSelezionata;
    }).length;
  }

  get nomeProvinciaSelezionata(): string {
    if (this.provinciaSelezionata === 'Tutte') {
      return 'Tutte le province';
    }

    return this.provinceDisponibili.find(
      p => p.valore === this.provinciaSelezionata
    )?.nome || 'Tutte le province';
  }

  get conteggioMeteoLazio(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'Meteo Lazio'
    ).length;
  }

  get conteggioMeteoNetwork(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'MeteoNetwork'
    ).length;
  }

  get conteggioDpcnLazio(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'DPCN Lazio'
    ).length;
  }

  get numeroRecenti(): number {
    return this.stazioniFiltrate.filter(
      s => this.isRecente(s)
    ).length;
  }

  cambiaProvincia(value: string): void {
    this.provinciaSelezionata =
      value === 'Tutte' ||
      this.provinceDisponibili.some(p => p.valore === value)
        ? value
        : 'Tutte';

    this.aggiornaFiltri();
  }

  cambiaRete(value: string): void {
    this.reteSelezionata =
      value === 'Meteo Lazio' ||
      value === 'MeteoNetwork' ||
      value === 'DPCN Lazio'
        ? value
        : 'Tutte';

    this.provinciaSelezionata = 'Tutte';
    this.aggiornaFiltri();
  }

  /**
   * Il controllo recente dipende sempre
   * dall'orario effettivo di rilevazione.
   */
  isRecente(s: StazioneMeteoSticker): boolean {
    if (!s.rilevazione) {
      return false;
    }

    const timestamp = Date.parse(s.rilevazione);

    if (
      !Number.isFinite(timestamp) ||
      timestamp < Date.UTC(2000, 0, 1)
    ) {
      return false;
    }

    const minuti = (Date.now() - timestamp) / 60000;

    return minuti >= -5 &&
      minuti <= this.sogliaMinuti;
  }

  private limiteNumerico(
    valore: string
  ): number | null {
    const testo = valore.trim().replace(',', '.');

    if (testo === '') {
      return null;
    }

    const numero = Number(testo);

    return Number.isFinite(numero)
      ? numero
      : null;
  }

  /**
   * Supporta valori numerici e stringhe
   * con separatori e unità di misura.
   */
  private misura(
    s: StazioneMeteoSticker,
    campo: ParametroMeteo | 'quotaM'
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
      testo = testo
        .replace(/\.(?=\d{3}(?:\D|$))/g, '')
        .replace(',', '.');
    } else {
      testo = testo.replace(',', '.');
    }

    const numero = Number(testo);

    return Number.isFinite(numero)
      ? numero
      : null;
  }

  private confrontaStazioni(
    a: StazioneMeteoSticker,
    b: StazioneMeteoSticker
  ): number {

    const separatore = this.ordinamento.lastIndexOf('-');

    const campoOrdinamento =
      this.ordinamento.slice(0, separatore);

    const direzione =
      this.ordinamento.endsWith('-asc') ? 1 : -1;

    if (campoOrdinamento === 'nome') {
      return direzione * a.nome.localeCompare(
        b.nome,
        'it'
      );
    }

    const campo = (
      campoOrdinamento === 'quota'
        ? 'quotaM'
        : campoOrdinamento
    ) as ParametroMeteo | 'quotaM';

    const va = this.misura(a, campo);
    const vb = this.misura(b, campo);

    if (va === null && vb === null) {
      return a.nome.localeCompare(b.nome, 'it');
    }

    if (va === null) return 1;
    if (vb === null) return -1;

    return ((va - vb) * direzione) ||
      a.nome.localeCompare(b.nome, 'it');
  }

  /**
   * Filtra contemporaneamente le stazioni
   * Meteo Lazio, MeteoNetwork e DPCN Lazio.
   */
  aggiornaFiltri(): void {
    this.limiteVisualizzazione =
      this.passoVisualizzazione;

    const ricerca = this.ricercaStazione
      .trim()
      .toLocaleLowerCase('it-IT');

    const minimo = this.limiteNumerico(
      this.valoreMinimo
    );

    const massimo = this.limiteNumerico(
      this.valoreMassimo
    );

    const filtroNumericoAttivo =
      minimo !== null ||
      massimo !== null;

    this.stazioniFiltrate =
      this.tutteLeStazioni
        .filter(s => {
          if (
            this.reteSelezionata !== 'Tutte' &&
            s.fonte !== this.reteSelezionata
          ) {
            return false;
          }

          const provincia = codiceProvinciaItalia(
            s.provincia,
            'Lazio'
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

          if (filtroNumericoAttivo) {
            const valore = this.misura(
              s,
              this.parametroFiltro
            );

            if (valore === null) {
              return false;
            }

            if (
              minimo !== null &&
              valore < minimo
            ) {
              return false;
            }

            if (
              massimo !== null &&
              valore > massimo
            ) {
              return false;
            }
          }

          return true;
        })
        .map(s => ({
          ...s,
          recente: this.isRecente(s)
        }));

    this.stazioniFiltrate.sort(
      (a, b) => this.confrontaStazioni(a, b)
    );
  }

  resetFiltri(): void {
    this.provinciaSelezionata = 'Tutte';
    this.reteSelezionata = 'Tutte';
    this.ricercaStazione = '';

    this.soloRecenti = !this.locale;

    this.parametroFiltro = 'temperaturaC';
    this.valoreMinimo = '';
    this.valoreMassimo = '';

    this.ordinamento = 'quota-desc';

    this.aggiornaFiltri();
  }

  get stazioniVisibili(): StazioneLazio[] {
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

  get filtroNumericoImpostato(): boolean {
    return this.limiteNumerico(
        this.valoreMinimo
      ) !== null ||
      this.limiteNumerico(
        this.valoreMassimo
      ) !== null;
  }

  get etichettaFiltroNumerico(): string {
    const parametro = this.parametriFiltro.find(
      p => p.valore === this.parametroFiltro
    );

    const nome = parametro?.etichetta ||
      'Temperatura attuale';

    const minimo = this.limiteNumerico(
      this.valoreMinimo
    );

    const massimo = this.limiteNumerico(
      this.valoreMassimo
    );

    const formato = (v: number) =>
      v.toLocaleString(
        'it-IT',
        { maximumFractionDigits: 2 }
      );

    if (
      minimo !== null &&
      massimo !== null
    ) {
      return `${nome}: ${formato(minimo)} – ${formato(massimo)}`;
    }

    if (minimo !== null) {
      return `${nome}: almeno ${formato(minimo)}`;
    }

    if (massimo !== null) {
      return `${nome}: al massimo ${formato(massimo)}`;
    }

    return 'Nessun limite';
  }

  get aggiornamentoTesto(): string {
    const data = Date.parse(
      this.ultimoAggiornamento || ''
    );

    if (!Number.isFinite(data)) {
      return 'N/D';
    }

    return new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(data);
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


