import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { geografiaDpcnLiguria } from '../../../stazioni-meteo/italia-meteo/liguria-dpcn.mapping';
import { provinciaDpcnPiemonte } from '../../../stazioni-meteo/italia-meteo/piemonte-dpcn.mapping';
import { provinciaDpcnLombardia } from '../../../stazioni-meteo/italia-meteo/lombardia-dpcn.mapping';
import { geografiaDpcnVeneto } from '../../../stazioni-meteo/italia-meteo/veneto-dpcn.mapping';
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

import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI,
  nomeStazioneMeteoNetwork
} from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';

import {
  provinciaComuneMNW
} from '../../../stazioni-meteo/italia-meteo/meteonetwork-province.mapping';

import {
  codiceProvinciaItalia,
  provinceDellaRegione,
  normalizzaRegione
} from '../../../stazioni-meteo/italia-meteo/province-italia.mapping';

type ParametroMeteo =
  'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';

type OrdinamentoNord =
  'quota-desc' | 'quota-asc' |
  'temperaturaC-desc' | 'temperaturaC-asc' |
  'minimaC-desc' | 'minimaC-asc' |
  'massimaC-desc' | 'massimaC-asc' |
  'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc';

type ReteNordOvest =
  'Tutte' | 'TorinoMeteo' | 'MeteoNetwork' | 'Protezione Civile';

interface StazioneNordOvest extends StazioneMeteoSticker {
  codiceStazione?: string;
}

interface RispostaNordOvest extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  errore?: string;
}

interface EsitoFonte {
  stazioni: StazioneNordOvest[];
  aggiornatoAlle: string | null;
  cacheObsoleta: boolean;
  errore: string;
}

@Component({
    imports: [SharedModule],
    selector: 'stazioni-nord-ovest',
    templateUrl: './stazioni-nord-ovest.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-nord-ovest.component.css']
})
export class StazioniNordOvestComponent implements OnInit, OnDestroy {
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

  readonly urlTorino = this.locale
    ? '/assets/data/torinometeo-snapshot.json'
    : '/assets/php/stazioni-torino.php';

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : '/assets/php/italiameteo.php';

  readonly retiDpcn = [
    { rete: 'dpcn-piemonte', regione: 'Piemonte', nome: 'Prot. Civile Piemonte' },
    { rete: 'dpcn-lombardia', regione: 'Lombardia', nome: 'Prot. Civile Lombardia' },
    { rete: 'dpcn-liguria', regione: 'Liguria', nome: 'Prot. Civile Liguria' },
    { rete: 'dpcn-veneto', regione: 'Veneto', nome: 'Prot. Civile Veneto' },
  ] as const;

  readonly regioni = [
    'Tutte',
    'Piemonte',
    'Lombardia',
    'Liguria',
    'Valle d’Aosta'
  ];

  regioneSelezionata = 'Tutte';
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteNordOvest = 'Tutte';
  ricercaStazione = '';

  parametroFiltro: ParametroMeteo = 'temperaturaC';
  valoreMinimo = '';
  valoreMassimo = '';
  ordinamento: OrdinamentoNord = 'quota-desc';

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
    valore: OrdinamentoNord;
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
    { valore: 'pioggiaOggiMm-asc', etichetta: 'Pioggia: meno piovose prima' }
  ];

  soloRecenti = !this.locale;
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  limiteVisualizzazione = 100;

  caricamentoStazioni = false;
  erroreStazioni = '';
  avvisoStazioni = '';

  ultimoAggiornamento: string | null = null;
  usaCacheObsoleta = false;

  tutteLeStazioni: StazioneNordOvest[] = [];
  stazioniFiltrate: StazioneNordOvest[] = [];

  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.title = 'Stazioni Meteo Nord Ovest - Meteo Campoli';

    this.description =
      'Stazioni meteo Nord Ovest: osservazioni delle reti regionali, MeteoNetwork e TorinoMeteo.';

    this.keywords =
      'stazioni meteo Nord Ovest, TorinoMeteo, MeteoNetwork, temperature Piemonte, Lombardia, Liguria, Valle d Aosta, Meteo Campoli';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/nord-ovest';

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

  private normale(
    value: string | null | undefined
  ): string {
    return String(value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT')
      .replace(/[^a-z0-9]/g, '');
  }

  private normalizzaArea(
    value: string | null | undefined
  ): string {
    const nome = normalizzaRegione(value || '');

    return this.normale(nome) === 'valledaosta'
      ? 'Valle d’Aosta'
      : nome;
  }

  private regioneDalCodice(
    codice: string
  ): string {
    const prefisso = codice
      .substring(0, 3)
      .toLowerCase();

    return ({
      pmn: 'Piemonte',
      lmb: 'Lombardia',
      lgr: 'Liguria',
      lig: 'Liguria',
      vda: 'Valle d’Aosta'
    } as Record<string, string>)[prefisso] || '';
  }

  private regioneValida(
    regione: string
  ): boolean {
    return this.regioni
      .slice(1)
      .includes(this.normalizzaArea(regione));
  }

  private provinciaMeteoNetwork(
    s: StazioneNordOvest,
    regione: string,
    comune: string
  ): string | null {
    const provinciaAPI = codiceProvinciaItalia(
      s.provincia,
      regione
    );

    if (provinciaAPI) {
      return provinciaAPI;
    }

    const provinciaComune = provinciaComuneMNW(
      comune,
      regione
    );

    if (provinciaComune) {
      return codiceProvinciaItalia(
        provinciaComune,
        regione
      );
    }

    const match = /\(([A-Z]{2})\)\s*$/.exec(
      s.nome || ''
    );

    return match
      ? codiceProvinciaItalia(match[1], regione)
      : null;
  }

  private adattaMeteoNetwork(
    s: StazioneNordOvest
  ): StazioneNordOvest | null {

    const codice = String(
      s.codiceStazione || s.nome || ''
    )
      .trim()
      .toLowerCase();

    const regione = this.normalizzaArea(
      s.regione || this.regioneDalCodice(codice)
    );

    if (!this.regioneValida(regione)) {
      return null;
    }

    const info = METEONETWORK_STAZIONI[codice];

    const comune = String(
      info?.[1] || s.comune || ''
    ).trim();

    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const provincia = this.provinciaMeteoNetwork(
      s,
      regione,
      comune
    );

    return {
      ...s,
      id: 'mnw-' + (codice || s.id),
      codiceStazione: codice,
      nome,
      comune: comune || s.comune,
      regione,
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
   * Attribuzione mirata delle stazioni TorinoMeteo del Verbano-Cusio-Ossola.
   * Non attribuisce VB a tutte le stazioni piemontesi senza provincia.
   */
  private provinciaTorinoMeteo(
    s: StazioneNordOvest,
    regione: string
  ): string | null {
    const provinciaDiretta = codiceProvinciaItalia(s.provincia, regione);
    if (provinciaDiretta) return provinciaDiretta;

    if (regione !== 'Piemonte') return null;

    const indicazioni = this.normale(String(s.provincia || ''));
    if (
      indicazioni === 'verbania' ||
      indicazioni === 'verbano' ||
      indicazioni === 'verbanocusioossola' ||
      indicazioni === 'vb'
    ) return 'VB';

    // Comune e nome possono contenere località e note come "(VB)".
    const comune = this.normale(s.comune);
    const nome = this.normale(s.nome);
    const comuniVB = [
      'macugnaga', 'craveggia', 'gurro', 'bognanco', 'malesco',
      'crodo', 'domodossola', 'ornavasso', 'gravellonatoce',
      'baveno', 'belgirate'
    ];

    const riconosciComune = (testo: string): boolean =>
      comuniVB.some(c => testo === c || testo.startsWith(c));

    if (riconosciComune(comune) || riconosciComune(nome)) return 'VB';

    // Belvedere è un nome generico: usarlo soltanto con il comune
    // Macugnaga o l'identificazione della postazione a circa 1950 m.
    if (
      nome === 'belvedere' &&
      typeof s.quotaM === 'number' &&
      s.quotaM >= 1900 && s.quotaM <= 2000
    ) return 'VB';

    return null;
  }

  private adattaTorino(
    s: StazioneNordOvest
  ): StazioneNordOvest | null {
    const regione = this.normalizzaArea(s.regione);

    if (!this.regioneValida(regione)) return null;

    return {
      ...s,
      id: 'torino-' + s.id,
      regione,
      provincia: this.provinciaTorinoMeteo(s, regione),
      fonte: 'TorinoMeteo'
    };
  }

  /**
   * Carica una delle due reti.
   * L'errore di una rete non blocca l'altra.
   */
  private fonte(
    url: string,
    nome: 'TorinoMeteo' | 'MeteoNetwork'
  ) {
    const params =
      nome === 'MeteoNetwork' && !this.locale
        ? new HttpParams()
          .set('rete', 'mnw')
          .set('_', String(Date.now()))
        : new HttpParams()
          .set('_', String(Date.now()));

    return conMappaturaMeteoNetwork(this.http
      .get<RispostaNordOvest>(
        url,
        { params }
      ), nome === 'MeteoNetwork')
      .pipe(
        map(risposta => {
          if (
            !risposta ||
            !Array.isArray(risposta.stazioni)
          ) {
            throw new Error(
              'Risposta ' + nome +
              ' senza array stazioni'
            );
          }

          const stazioni = risposta.stazioni
            .filter(
              (s): s is StazioneNordOvest =>
                !!s && s.tipo === 'meteo'
            )
            .map(s =>
              nome === 'MeteoNetwork'
                ? this.adattaMeteoNetwork(s)
                : this.adattaTorino(s)
            )
            .filter(
              (s): s is StazioneNordOvest =>
                s !== null
            );

          return {
            stazioni,
            aggiornatoAlle:
              risposta.aggiornatoAlle || null,
            cacheObsoleta:
              !!risposta.cacheObsoleta,
            errore: ''
          } as EsitoFonte;
        }),

        catchError(errore => {
          console.error(
            '[' + nome + '] Caricamento fallito',
            errore
          );

          return of({
            stazioni: [],
            aggiornatoAlle: null,
            cacheObsoleta: false,
            errore: nome + ' non disponibile'
          } as EsitoFonte);
        })
      );
  }

  /**
   * Unisce TorinoMeteo e MeteoNetwork
   * nello stesso array delle stazioni.
   */
  private fonteRegionale(info: { rete: string; regione: string; nome: string }) {
    const url = this.locale
      ? '/assets/data/italiameteo-' + info.rete + '-snapshot.json'
      : '/assets/php/italiameteo.php';
    const params = new HttpParams().set('_', String(Date.now()));
    return this.http.get<RispostaNordOvest>(url, {
      params: this.locale ? params : params.set('rete', info.rete)
    }).pipe(
      map(res => {
        if (!res || !Array.isArray(res.stazioni) || (res.errore && !res.stazioni.length)) {
          throw new Error('Risposta non valida');
        }
        return {
          stazioni: res.stazioni.filter(s => s && s.tipo === 'meteo').map(s => {
            const geo = info.rete === 'dpcn-veneto' ? geografiaDpcnVeneto(s.nome) :
              info.rete === 'dpcn-liguria' ? geografiaDpcnLiguria(s.nome) : null;
            const regione = geo?.regione || info.regione;
            return { ...s, regione,
              provincia: geo?.provincia || codiceProvinciaItalia(s.provincia, regione) ||
                (info.rete === 'dpcn-piemonte' ? provinciaDpcnPiemonte(s.nome) :
                  info.rete === 'dpcn-lombardia' ? provinciaDpcnLombardia(s.nome) : null),
              fonte: info.rete.startsWith('dpcn-') ? 'Protezione Civile' : info.nome };
          }).filter(s => this.regioneValida(s.regione)),
          aggiornatoAlle: res.aggiornatoAlle || null,
          cacheObsoleta: !!res.cacheObsoleta,
          errore: ''
        } as EsitoFonte;
      }),
      catchError(err => {
        console.error('[' + info.nome + ']', err);
        return of({ stazioni: [], aggiornatoAlle: null, cacheObsoleta: false,
          errore: info.nome + ' non disponibile' } as EsitoFonte);
      })
    );
  }

  get retiDisponibili() {
    return Array.from(new Set(['MeteoNetwork', 'TorinoMeteo',
      ...this.retiDpcn.map(r => r.rete.startsWith('dpcn-') ? 'Protezione Civile' : r.nome)]))
      .map(nome => ({ valore: nome, etichetta: nome === 'Protezione Civile' ? 'Prot. Civile' : nome }));
  }

  get conteggiRete() {
    return this.retiDisponibili.map(r => ({ nome: r.etichetta,
      numero: this.stazioniFiltrate.filter(s => s.fonte === r.valore).length }));
  }

  get fontiDisponibili() {
    return this.retiDisponibili.map(r => ({ nome: r.etichetta,
      url: r.valore === 'TorinoMeteo' ? 'https://www.torinometeo.org/' :
        'https://meteohub.agenziaitaliameteo.it/app/maps/observations',
      descrizione: r.valore === 'TorinoMeteo' ? 'Rete di stazioni meteorologiche' : 'Osservazioni tramite MeteoHub / ItaliaMeteo' }));
  }

  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.richiesta = forkJoin([
      this.fonte(this.urlTorino, 'TorinoMeteo'),
      this.fonte(this.urlMeteoNetwork, 'MeteoNetwork'),
      ...this.retiDpcn.map(r => this.fonteRegionale(r))
    ]).subscribe(esiti => {
        this.mcZonelessCdr.markForCheck();
      this.caricamentoStazioni = false;
      this.tutteLeStazioni = esiti.flatMap(e => e.stazioni);
      this.usaCacheObsoleta = esiti.some(e => e.cacheObsoleta);
      this.ultimoAggiornamento = esiti.map(e => e.aggiornatoAlle)
        .filter((d): d is string => !!d && Number.isFinite(Date.parse(d)))
        .sort((a,b) => Date.parse(b) - Date.parse(a))[0] || null;
      const problemi = esiti.map(e => e.errore).filter(Boolean);
      if (problemi.length === esiti.length) {
        this.erroreStazioni = 'Nessuna fonte disponibile.';
      } else if (problemi.length) {
        this.avvisoStazioni = problemi.join(' · ') + ': visualizzo le altre reti disponibili.';
      }
      this.aggiornaFiltri();
    });
  }

  cambiaRegione(
    value: string
  ): void {
    this.regioneSelezionata =
      this.regioni.includes(value)
        ? value
        : 'Tutte';

    this.provinciaSelezionata = 'Tutte';

    this.aggiornaFiltri();
  }

  cambiaProvincia(
    value: string
  ): void {
    this.provinciaSelezionata =
      this.provinceDisponibili.some(
        p => p.valore === value
      )
        ? value
        : 'Tutte';

    this.aggiornaFiltri();
  }

  get provinceDisponibili(): Array<{
    valore: string;
    nome: string;
    numero: number;
  }> {

    const comuni = this.tutteLeStazioni.filter(
      s =>
        this.regioneSelezionata === 'Tutte' ||
        s.regione === this.regioneSelezionata
    );

    const conteggi: Record<string, number> = {};
    let nd = 0;

    for (const s of comuni) {
      const provincia = codiceProvinciaItalia(
        s.provincia,
        s.regione || undefined
      );

      if (provincia) {
        conteggi[provincia] =
          (conteggi[provincia] || 0) + 1;
      } else {
        nd++;
      }
    }

    const lista = provinceDellaRegione(
      this.regioneSelezionata === 'Tutte'
        ? 'NordOvest'
        : this.regioneSelezionata
    ).map(p => ({
      valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')',
      numero: conteggi[p.codice] || 0
    }));

    if (nd) {
      lista.push({
        valore: 'ND',
        nome: 'Provincia non determinata',
        numero: nd
      });
    }

    return lista;
  }

  get provinciaTesto(): string {
    if (this.provinciaSelezionata === 'Tutte') {
      return 'Tutte le province';
    }

    return this.provinceDisponibili.find(
      p => p.valore === this.provinciaSelezionata
    )?.nome || 'Tutte le province';
  }

  get numeroRegione(): number {
    return this.tutteLeStazioni.filter(
      s =>
        this.regioneSelezionata === 'Tutte' ||
        s.regione === this.regioneSelezionata
    ).length;
  }

  get conteggioTorino(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'TorinoMeteo'
    ).length;
  }

  get conteggioMeteoNetwork(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'MeteoNetwork'
    ).length;
  }

  isRecente(
    s: StazioneMeteoSticker
  ): boolean {
    if (!s.rilevazione) {
      return false;
    }

    const time = Date.parse(
      s.rilevazione
    );

    if (!Number.isFinite(time)) {
      return false;
    }

    const minuti =
      (Date.now() - time) / 60000;

    return minuti >= -5 &&
      minuti <= this.sogliaMinuti;
  }

  private limiteNumerico(
    valore: string
  ): number | null {
    const pulito = valore
      .trim()
      .replace(',', '.');

    if (!pulito) {
      return null;
    }

    const numero = Number(pulito);

    return Number.isFinite(numero)
      ? numero
      : null;
  }

  /**
   * Accetta numeri o stringhe con unità di misura.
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

    testo = campo === 'quotaM'
      ? testo
        .replace(/\.(?=\d{3}(?:\D|$))/g, '')
        .replace(',', '.')
      : testo.replace(',', '.');

    const numero = Number(testo);

    return Number.isFinite(numero)
      ? numero
      : null;
  }

  private confrontaStazioni(
    a: StazioneMeteoSticker,
    b: StazioneMeteoSticker
  ): number {
    const separatore =
      this.ordinamento.lastIndexOf('-');

    const valoreCampo =
      this.ordinamento.slice(0, separatore);

    const campo = (
      valoreCampo === 'quota'
        ? 'quotaM'
        : valoreCampo
    ) as ParametroMeteo | 'quotaM';

    const direzione =
      this.ordinamento.endsWith('-asc')
        ? 1
        : -1;

    const va = this.misura(a, campo);
    const vb = this.misura(b, campo);

    if (va === null && vb === null) {
      return a.nome.localeCompare(
        b.nome,
        'it'
      );
    }

    if (va === null) return 1;
    if (vb === null) return -1;

    return (
      ((va - vb) * direzione) ||
      a.nome.localeCompare(b.nome, 'it')
    );
  }

  /**
   * Tutti i filtri si applicano contemporaneamente
   * alle stazioni di entrambe le reti.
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
      this.tutteLeStazioni.filter(s => {

        if (
          this.regioneSelezionata !== 'Tutte' &&
          s.regione !== this.regioneSelezionata
        ) {
          return false;
        }

        if (
          this.reteSelezionata !== 'Tutte' &&
          s.fonte !== this.reteSelezionata
        ) {
          return false;
        }

        const codice = codiceProvinciaItalia(
          s.provincia,
          s.regione || undefined
        );

        if (
          this.provinciaSelezionata === 'ND' &&
          codice !== null
        ) {
          return false;
        }

        if (
          this.provinciaSelezionata !== 'Tutte' &&
          this.provinciaSelezionata !== 'ND' &&
          codice !== this.provinciaSelezionata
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
      });

    this.stazioniFiltrate.sort(
      (a, b) => this.confrontaStazioni(a, b)
    );
  }

  resetFiltri(): void {
    this.regioneSelezionata = 'Tutte';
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

  get stazioniVisibili(): StazioneNordOvest[] {
    return this.stazioniFiltrate.slice(
      0,
      this.limiteVisualizzazione
    );
  }

  get nomeRegioneSelezionata(): string {
    return this.regioneSelezionata === 'Tutte'
      ? 'Tutte le regioni'
      : this.regioneSelezionata;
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

    const nome = parametro
      ? parametro.etichetta
      : 'Temperatura attuale';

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
