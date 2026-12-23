import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, merge, of } from 'rxjs';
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
} from '../../italia-meteo/meteonetwork-province.mapping';

import {
  codiceProvinciaItalia,
  provinceDellaRegione
} from '../../italia-meteo/province-italia.mapping';

type ReteAbruzzo = 'Tutte' | 'Meteo Abruzzo' | 'MeteoNetwork';

type OrdinamentoAbruzzo =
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

interface StazioneAbruzzo extends StazioneMeteoSticker {
  codiceStazione?: string;
}

interface RispostaAbruzzo extends StazioniMeteoRisposta {
  cacheObsoleta?: boolean;
  errore?: string;
}

interface EsitoFonteAbruzzo {
  stazioni: StazioneAbruzzo[];
  errore: string;
  cacheObsoleta: boolean;
  aggiornatoAlle: string | null;
}

@Component({
    imports: [SharedModule],
    selector: 'stazioni-abruzzo',
    templateUrl: './stazioni-abruzzo.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-abruzzo.component.css']
})
export class StazioniAbruzzoComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = ['localhost', '127.0.0.1']
    .includes((this.mcIsBrowser ? window.location.hostname : ''));

  readonly urlMeteoAbruzzo =
    '/assets/php/meteoregione-abruzzo.php';

  readonly urlMeteoNetwork = this.locale
    ? '/assets/data/italiameteo-mnw-snapshot.json'
    : '/assets/php/italiameteo.php';

  readonly province = provinceDellaRegione('Abruzzo');

  readonly passoVisualizzazione = 100;
  readonly sogliaMinuti = 180;

  readonly ordinamenti: Array<{
    valore: OrdinamentoAbruzzo;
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

  ricercaStazione = '';
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteAbruzzo = 'Tutte';
  soloRecenti = true;
  ordinamento: OrdinamentoAbruzzo = 'quota-desc';
  limiteVisualizzazione = 100;

  tutteLeStazioni: StazioneAbruzzo[] = [];
  stazioniFiltrate: StazioneAbruzzo[] = [];

  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  cacheObsoleta = false;
  ultimoAggiornamento: string | null = null;

  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.title = 'Stazioni Meteo Abruzzo - Meteo Campoli';
    this.description =
      'Stazioni meteo Abruzzo: temperature, minime, massime, ' +
      'pioggia e altitudine delle reti Meteo Regione Abruzzo e MeteoNetwork.';

    this.keywords =
      'temperature Abruzzo, stazioni meteo Abruzzo, MeteoNetwork, ' +
      'Meteo Regione Abruzzo, Meteo Campoli, L Aquila, Chieti, ' +
      'Pescara, Teramo';

    this.ogUrl =
      'https://meteocampoli.altervista.org/stazioni-meteo/abruzzo';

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

  private normalizza(value: string | null | undefined): string {
    return String(value || '')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT')
      .replace(/[^a-z0-9]/g, '');
  }

  private adattaMeteoNetwork(
    s: StazioneAbruzzo
  ): StazioneAbruzzo | null {

    const codice = String(
      s.codiceStazione || s.nome || ''
    ).trim().toLowerCase();

    const regione = String(s.regione || '').trim();

    if (
      this.normalizza(regione) !== 'abruzzo' &&
      !codice.startsWith('abr')
    ) {
      return null;
    }

    const info = METEONETWORK_STAZIONI[codice];

    const comune = String(
      info?.[1] || s.comune || ''
    ).trim();

    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const provincia =
      codiceProvinciaItalia(s.provincia, 'Abruzzo') ||
      codiceProvinciaItalia(
        provinciaComuneMNW(comune, 'Abruzzo'),
        'Abruzzo'
      );

    return {
      ...s,
      id: 'mnw-' + (codice || s.id),
      codiceStazione: codice,
      nome,
      comune: comune || s.comune,
      regione: 'Abruzzo',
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

  private adattaMeteoAbruzzo(
    s: StazioneAbruzzo
  ): StazioneAbruzzo {
    return {
      ...s,
      id: 'mra-' + s.id,
      regione: 'Abruzzo',
      provincia:
        codiceProvinciaItalia(s.provincia, 'Abruzzo') ||
        null,
      fonte: 'Meteo Abruzzo'
    };
  }

  private caricaFonte(
    url: string,
    rete: 'Meteo Abruzzo' | 'MeteoNetwork'
  ) {
    let params = new HttpParams()
      .set('_', String(Date.now()));

    if (rete === 'MeteoNetwork' && !this.locale) {
      params = params
        .set('rete', 'mnw')
        .set('regione', 'Abruzzo');
    }

    return conMappaturaMeteoNetwork(this.http.get<RispostaAbruzzo>(
      url,
      { params }
    ), rete === 'MeteoNetwork').pipe(
      map(risposta => {
        if (
          !risposta ||
          !Array.isArray(risposta.stazioni)
        ) {
          throw new Error(
            'Risposta ' + rete + ' non valida'
          );
        }

        const stazioni = risposta.stazioni
          .filter(
            (s): s is StazioneAbruzzo =>
              !!s && s.tipo === 'meteo'
          )
          .map(s =>
            rete === 'MeteoNetwork'
              ? this.adattaMeteoNetwork(s)
              : this.adattaMeteoAbruzzo(s)
          )
          .filter(
            (s): s is StazioneAbruzzo => s !== null
          );

        return {
          stazioni,
          errore: '',
          cacheObsoleta: !!risposta.cacheObsoleta,
          aggiornatoAlle: risposta.aggiornatoAlle || null
        } as EsitoFonteAbruzzo;
      }),

      catchError(error => {
        console.error(
          '[Abruzzo] Errore rete ' + rete,
          error
        );

        return of({
          stazioni: [],
          errore: rete + ' non disponibile',
          cacheObsoleta: false,
          aggiornatoAlle: null
        } as EsitoFonteAbruzzo);
      })
    );
  }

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
    this.cacheObsoleta = false;


    const risultati: Record<string, EsitoFonteAbruzzo> = {};
    const totaleFonti = 2;
    let risposteCompletate = 0;

    this.richiesta = merge(
      this.caricaFonte(this.urlMeteoAbruzzo, 'Meteo Abruzzo').pipe(
        map(esito => ({ fonte: 'mra', esito }))
      ),
      this.caricaFonte(this.urlMeteoNetwork, 'MeteoNetwork').pipe(
        map(esito => ({ fonte: 'mnw', esito }))
      )
    ).subscribe(({ fonte, esito }) => {
        this.mcZonelessCdr.markForCheck();
      risultati[fonte] = esito;
      risposteCompletate++;
      this.rispostaRicevuta = true;
      // Mantiene lo spinner fino a quando tutte le reti hanno risposto.
      this.caricamentoStazioni = risposteCompletate < totaleFonti;

      const originali: StazioneAbruzzo[] = [
        ...(risultati['mra']?.stazioni || []),
        ...(risultati['mnw']?.stazioni || []),
      ];
      this.tutteLeStazioni = originali;


      const esiti = [
        risultati['mra'],
        risultati['mnw'],
      ].filter((x): x is EsitoFonteAbruzzo => x !== undefined);
      this.cacheObsoleta = esiti.some(x => x.cacheObsoleta);
      const date = esiti.map(x => x.aggiornatoAlle)
        .filter((x): x is string => !!x && Number.isFinite(Date.parse(x)))
        .sort((a, b) => Date.parse(b) - Date.parse(a));
      this.ultimoAggiornamento = date[0] || null;

      const errori = esiti.map(x => x.errore).filter(Boolean);
      const messaggi = esiti.map(x => ('messaggio' in x ? (x as EsitoFonteAbruzzo & { messaggio?: string }).messaggio : '')).filter(Boolean);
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
        'Abruzzo'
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

    if (nonDeterminate > 0) {
      lista.push({
        valore: 'ND',
        nome: 'Provincia non determinata',
        numero: nonDeterminate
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

  get conteggioMeteoAbruzzo(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'Meteo Abruzzo'
    ).length;
  }

  get conteggioMeteoNetwork(): number {
    return this.stazioniFiltrate.filter(
      s => s.fonte === 'MeteoNetwork'
    ).length;
  }

  get totaleStazioni(): number {
    return this.tutteLeStazioni.length;
  }

  isRecente(s: StazioneMeteoSticker): boolean {
    if (!s.rilevazione) return false;

    const data = Date.parse(s.rilevazione);

    if (
      !Number.isFinite(data) ||
      data < Date.UTC(2000, 0, 1)
    ) {
      return false;
    }

    const minuti = (Date.now() - data) / 60000;

    return minuti >= -5 &&
      minuti <= this.sogliaMinuti;
  }

  private misura(
    s: StazioneMeteoSticker,
    campo: 'quotaM' | 'temperaturaC' |
      'minimaC' | 'massimaC' | 'pioggiaOggiMm'
  ): number | null {
    const valore: unknown = s[campo];

    if (
      typeof valore === 'number' &&
      Number.isFinite(valore)
    ) {
      return valore;
    }

    if (typeof valore !== 'string') return null;

    let testo = valore.trim()
      .replace(/\s*(m|mm|°C|%)\s*$/i, '')
      .trim();

    if (campo === 'quotaM') {
      testo = testo.replace(
        /\.(?=\d{3}(?:\D|$))/g,
        ''
      );
    }

    const numero = Number(testo.replace(',', '.'));

    return testo && Number.isFinite(numero)
      ? numero : null;
  }

  private confronta(
    a: StazioneMeteoSticker,
    b: StazioneMeteoSticker
  ): number {
    const indice = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, indice);
    const segno = this.ordinamento.endsWith('-asc')
      ? 1 : -1;

    if (chiave === 'nome') {
      return segno * a.nome.localeCompare(
        b.nome, 'it'
      );
    }

    const campo = (
      chiave === 'quota' ? 'quotaM' : chiave
    ) as 'quotaM' | 'temperaturaC' |
      'minimaC' | 'massimaC' | 'pioggiaOggiMm';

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

        const provincia = codiceProvinciaItalia(
          s.provincia,
          'Abruzzo'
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
      this.provinceDisponibili.some(
        p => p.valore === value
      )
        ? value : 'Tutte';

    this.aggiornaFiltri();
  }

  cambiaRete(value: string): void {
    this.reteSelezionata =
      value === 'Meteo Abruzzo' ||
      value === 'MeteoNetwork'
        ? value : 'Tutte';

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

  get stazioniVisibili(): StazioneAbruzzo[] {
    return this.stazioniFiltrate.slice(
      0, this.limiteVisualizzazione
    );
  }

  get ultimeRecenti(): number {
    return this.stazioniFiltrate.filter(
      s => this.isRecente(s)
    ).length;
  }

  get ordinamentoTesto(): string {
    return this.ordinamenti.find(
      o => o.valore === this.ordinamento
    )?.etichetta || '';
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
