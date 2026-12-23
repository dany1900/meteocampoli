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

type ReteUmbria =
  | 'Tutte'
  | 'Protezione Civile'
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
    imports: [SharedModule],
    selector: 'stazioni-umbria',
    templateUrl: './stazioni-umbria.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-umbria.component.css']
})
export class StazioniUmbriaComponent implements OnInit, OnDestroy {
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

  readonly urlUmbria = this.locale
    ? '/assets/data/italiameteo-umbria-snapshot.json'
    : this.endpoint;

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : this.endpoint;

  readonly province = provinceDellaRegione('Umbria');

  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;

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
  soloRecenti = true;
  limiteVisualizzazione = 100;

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
   * Anagrafica delle localita MeteoHub Umbria.
   * Fonte principale: Regione Umbria - 'Stazioni Umbre in ordine alfabetico per stazione'.
   * Alcune abbreviazioni, valichi e stazioni aggiuntive sono state
   * controllate con l'elenco regionale delle coordinate/localita.
   * Le assegnazioni sono esplicite: nessuna ricerca per sottostringhe.
   * 'comune' vuoto significa che non va dedotto senza dati certi.
   */
  private readonly anagraficaStazioniUmbria: Readonly<
    Record<string, { comune: string; provincia: 'PG' | 'TR' }>
  > = {
    ancaiano: { comune: 'Spoleto', provincia: 'PG' },
    armenzano: { comune: 'Assisi', provincia: 'PG' },
    aviglianoumbro: { comune: 'Avigliano Umbro', provincia: 'TR' },
    azzano: { comune: 'Spoleto', provincia: 'PG' },
    bastardo: { comune: 'Giano dell\'Umbria', provincia: 'PG' },
    bastiaumbra: { comune: 'Bastia Umbra', provincia: 'PG' },
    boccaserriola: { comune: 'Città di Castello', provincia: 'PG' },
    branca: { comune: 'Gualdo Tadino', provincia: 'PG' },
    campogrande: { comune: 'Città della Pieve', provincia: 'PG' },
    carestellometeo: { comune: 'Gubbio', provincia: 'PG' },
    casacastalda: { comune: 'Valfabbrica', provincia: 'PG' },
    casanuova: { comune: 'Valfabbrica', provincia: 'PG' },
    casigliano: { comune: 'Acquasparta', provincia: 'TR' },
    cassamolinodibagni: { comune: 'Orvieto', provincia: 'TR' },
    castagnacupa: { comune: 'Spoleto', provincia: 'PG' },
    cerbara: { comune: 'San Giustino', provincia: 'PG' },
    cittadicastello: { comune: 'Città di Castello', provincia: 'PG' },
    collepepe: { comune: 'Collazzone', provincia: 'PG' },
    compignano: { comune: 'Marsciano', provincia: 'PG' },
    compresso: { comune: 'Perugia', provincia: 'PG' },
    corbara: { comune: 'Orvieto', provincia: 'TR' },
    forcacanapine: { comune: 'Norcia', provincia: 'PG' },
    forsivo: { comune: 'Norcia', provincia: 'PG' },
    labolsella: { comune: 'Assisi', provincia: 'PG' },
    labruna: { comune: 'Castel Ritaldi', provincia: 'PG' },
    massamartana: { comune: 'Massa Martana', provincia: 'PG' },
    melezzole: { comune: 'Montecchio', provincia: 'TR' },
    moiano: { comune: 'Città della Pieve', provincia: 'PG' },
    montecucco: { comune: 'Costacciaro', provincia: 'PG' },
    monteleonedispoleto: { comune: 'Monteleone di Spoleto', provincia: 'PG' },
    montelovesco: { comune: 'Gubbio', provincia: 'PG' },
    montemartano: { comune: 'Spoleto', provincia: 'PG' },
    narniscalo: { comune: 'Narni', provincia: 'TR' },
    noceraumbra: { comune: 'Nocera Umbra', provincia: 'PG' },
    orvietoscalo: { comune: 'Orvieto', provincia: 'TR' },
    palazzetta: { comune: '', provincia: 'PG' },
    passignanoalta: { comune: 'Passignano sul Trasimeno', provincia: 'PG' },
    perugiacamposportivo: { comune: 'Perugia', provincia: 'PG' },
    perugiasantagiuliana: { comune: 'Perugia', provincia: 'PG' },
    perugiasede: { comune: 'Perugia', provincia: 'PG' },
    petrelle: { comune: 'Città di Castello', provincia: 'PG' },
    petrignano: { comune: 'Assisi', provincia: 'PG' },
    pianello: { comune: 'Valfabbrica', provincia: 'PG' },
    piediluco: { comune: 'Terni', provincia: 'TR' },
    pierantonio: { comune: 'Umbertide', provincia: 'PG' },
    pievedisaddi: { comune: 'Pietralunga', provincia: 'PG' },
    pistrino: { comune: 'Città di Castello', provincia: 'PG' },
    polvese1: { comune: 'Castiglione del Lago', provincia: 'PG' },
    polvese2lavilla: { comune: 'Castiglione del Lago', provincia: 'PG' },
    ponteadunata: { comune: 'Orvieto', provincia: 'TR' },
    pontebuggianino: { comune: '', provincia: 'PG' },
    pontefelcino: { comune: 'Perugia', provincia: 'PG' },
    pontenuovoditorg: { comune: 'Torgiano', provincia: 'PG' },
    pontesmaria: { comune: 'Monteleone d\'Orvieto', provincia: 'TR' },
    ponticelli: { comune: 'Città della Pieve', provincia: 'PG' },
    pornello: { comune: 'San Venanzo', provincia: 'TR' },
    ripalvella: { comune: 'San Venanzo', provincia: 'TR' },
    sbenedettovecchio: { comune: 'Gubbio', provincia: 'PG' },
    sbiagiodellavalle: { comune: 'Marsciano', provincia: 'PG' },
    scheggia: { comune: 'Scheggia e Pascelupo', provincia: 'PG' },
    sgemini: { comune: 'San Gemini', provincia: 'TR' },
    ssavino: { comune: 'Magione', provincia: 'PG' },
    ssilvestro: { comune: 'Spoleto', provincia: 'PG' },
    stradaprov302: { comune: 'Castiglione del Lago', provincia: 'PG' },
    torredellolmo: { comune: 'Gubbio', provincia: 'PG' },
    tresa: { comune: 'Castiglione del Lago', provincia: 'PG' },
    trestina: { comune: 'Umbertide', provincia: 'PG' }
  };

  /**
   * Ricava la provincia in ordine di affidabilita:
   * 1. dato esplicito del backend;
   * 2. comune fornito dal backend (anagrafica nazionale);
   * 3. sigla (PG)/(TR) nel nome;
   * 4. nome esatto della stazione come comune ufficiale;
   * 5. eccezioni puntuali per localita e denominazioni abbreviate.
   * Lascia ND quando non si puo attribuire con sicurezza.
   */
  private risolviProvincia(
    s: StazioneUmbria,
    comune: string,
    nome: string
  ): string | null {
    const provinciaAPI = this.codiceProvincia(s.provincia);
    if (provinciaAPI) return provinciaAPI;

    const provinciaComune = this.codiceProvincia(
      provinciaComuneMNW(comune, 'Umbria')
    );
    if (provinciaComune) return provinciaComune;

    const match = /\(([A-Z]{2})\)\s*$/.exec(nome);
    if (match) {
      const codice = this.codiceProvincia(match[1]);
      if (codice) return codice;
    }

    // Regressione corretta: i record DPCN spesso hanno comune=null,
    // ma riportano il comune ufficiale direttamente nel nome.
    const provinciaDalNome = this.codiceProvincia(
      provinciaComuneMNW(nome, 'Umbria')
    );
    if (provinciaDalNome) return provinciaDalNome;

    return this.codiceProvincia(
      this.anagraficaStazioniUmbria[this.normalizza(nome)]?.provincia || null
    );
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

    const anagrafica = this.anagraficaStazioniUmbria[
      this.normalizza(s.nome)
      ];
    const comuneOriginale = String(s.comune || '').trim();
    const comune = comuneOriginale || anagrafica?.comune || '';

    return {
      ...s,
      id: 'dpcn-umbria-' + s.id,
      regione: 'Umbria',
      comune: comune || s.comune,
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

    return conMappaturaMeteoNetwork(this.http
      .get<RispostaUmbria>(url, { params }), rete === 'MeteoNetwork')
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

          if (rete === 'ItaliaMeteo Umbria' && risposta.stazioni.length && !stazioni.length) {
            console.warn('[Stazioni Umbria] Backend con stazioni, ma nessuna accettata dal frontend', {
              ricevute: risposta.stazioni.length,
              esempi: risposta.stazioni.slice(0, 3)
            });
          }

          return {
            stazioni,
            errore: risposta.errore || '',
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
  /** Caricamento progressivo: i feed partono in parallelo e ogni risposta aggiorna le schede. */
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

    const risultati: Record<string, EsitoFonteUmbria> = {};
    const totaleFonti = 2;
    let risposteCompletate = 0;

    this.richiesta = merge(
      this.caricaFonte(this.urlUmbria, 'ItaliaMeteo Umbria').pipe(
        map(esito => ({ fonte: 'italiaMeteo', esito }))
      ),
      this.caricaFonte(this.urlMeteoNetwork, 'MeteoNetwork').pipe(
        map(esito => ({ fonte: 'meteonetwork', esito }))
      )
    ).subscribe(({ fonte, esito }) => {
        this.mcZonelessCdr.markForCheck();
      risultati[fonte] = esito;
      risposteCompletate++;
      this.rispostaRicevuta = true;
      // Mantiene lo spinner fino a quando tutte le reti hanno risposto.
      this.caricamentoStazioni = risposteCompletate < totaleFonti;

      const originali: StazioneUmbria[] = [
        ...(risultati['italiaMeteo']?.stazioni || []),
        ...(risultati['meteonetwork']?.stazioni || []),
      ];
      this.tutteLeStazioni = this.rimuoviDoppioni(originali);
      this.duplicatiRimossi = originali.length - this.tutteLeStazioni.length;

      const esiti = [
        risultati['italiaMeteo'],
        risultati['meteonetwork'],
      ].filter((x): x is EsitoFonteUmbria => x !== undefined);
      this.usaCacheObsoleta = esiti.some(x => x.cacheObsoleta);
      const date = esiti.map(x => x.aggiornatoAlle)
        .filter((x): x is string => !!x && Number.isFinite(Date.parse(x)))
        .sort((a, b) => Date.parse(b) - Date.parse(a));
      this.ultimoAggiornamento = date[0] || null;

      const errori = esiti.map(x => x.errore).filter(Boolean);
      const messaggi = esiti.map(x => ('messaggio' in x ? (x as EsitoFonteUmbria & { messaggio?: string }).messaggio : '')).filter(Boolean);
      this.erroreStazioni = '';
      this.avvisoStazioni = '';
      if (risposteCompletate === totaleFonti && errori.length === totaleFonti) {
        this.erroreStazioni = 'Entrambe le reti sono temporaneamente non disponibili.';
      } else if (errori.length) {
        this.avvisoStazioni = errori.join(' · ') + '. Mostro le stazioni disponibili.';
      }
      if (messaggi.length) {
        this.avvisoStazioni += (this.avvisoStazioni ? ' ' : '') + messaggi.join(' · ');
      }
      this.aggiornaFiltri();
    });
  }

  /**
   * Il filtro mostra "Protezione Civile" e accetta anche la precedente
   * etichetta "ItaliaMeteo Umbria" presente in eventuali dati storici.
   */
  private corrispondeRete(s: StazioneUmbria): boolean {
    if (this.reteSelezionata === 'Tutte') return true;
    if (this.reteSelezionata === 'Protezione Civile') {
      return s.fonte === 'Protezione Civile' || s.fonte === 'ItaliaMeteo Umbria';
    }
    return s.fonte === this.reteSelezionata;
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

      if (!this.corrispondeRete(s)) {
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
      s => this.corrispondeRete(s)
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
      s => s.fonte === 'Protezione Civile' || s.fonte === 'ItaliaMeteo Umbria'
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

        if (!this.corrispondeRete(s)) {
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
      value === 'Protezione Civile' ||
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
