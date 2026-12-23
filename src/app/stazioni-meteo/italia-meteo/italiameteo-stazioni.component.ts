import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, Input, OnChanges, OnDestroy, OnInit, SimpleChanges } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { provinceDellaRegione, codiceProvinciaItalia, normalizzaRegione } from './province-italia.mapping';
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import { provinciaComuneMNW } from './meteonetwork-province.mapping';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../shared/sticker-meteo/sticker-meteo.model';

type ReteItaliaMeteo =
  'dpcn-molise' | 'dpcn-lazio' | 'dpcn-umbria' |
  'dpcn-marche' | 'mnw' | 'umbria' | 'marche';

type Ordine =
  'quota-desc' | 'quota-asc' |
  'temperaturaC-desc' | 'temperaturaC-asc' |
  'nome-asc' | 'nome-desc';

type Provincia = string;

interface StazioneItaliaMeteoGiornaliera extends StazioneMeteoSticker {
  giornoStatistiche?: string;
  pioggiaOggiParziale?: boolean;
  pioggiaCoperturaMinuti?: number;
  temperatureGiornaliereParziali?: boolean;
  pioggiaUltimaOraMm?: number | null;
  codiceStazione?: string;
}

interface RispostaItaliaMeteo extends StazioniMeteoRisposta {
  rete?: string;
  regione?: string | null;
  ultimoFile?: string | null;
  numeroStazioni?: number;
  cache?: boolean;
  cacheObsoleta?: boolean;
  messaggio?: string | null;
  errore?: string;
}

@Component({
  selector: 'app-italiameteo-stazioni',
  templateUrl: './italiameteo-stazioni.component.html',
  styleUrls: ['./italiameteo-stazioni.component.css']
})
export class ItaliaMeteoStazioniComponent
  implements OnInit, OnChanges, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  @Input() rete: ReteItaliaMeteo = 'dpcn-molise';
  @Input() regione = 'Molise';
  @Input() titolo = 'Stazioni meteo ItaliaMeteo';
  @Input() sogliaMinuti = 180;
  @Input() usaSnapshotLocale = true;

  readonly endpoint = '/assets/php/italiameteo.php';
  readonly locale = ['localhost', '127.0.0.1']
    .includes((this.mcIsBrowser ? window.location.hostname : ''));

  readonly passoVisualizzazione = 100;

  readonly ordinamenti: Array<{
    valore: Ordine;
    etichetta: string;
  }> = [
    { valore: 'quota-desc', etichetta: 'Altitudine: più alte prima' },
    { valore: 'quota-asc', etichetta: 'Altitudine: più basse prima' },
    { valore: 'temperaturaC-desc', etichetta: 'Temperatura: più calde prima' },
    { valore: 'temperaturaC-asc', etichetta: 'Temperatura: più fredde prima' },
    { valore: 'nome-asc', etichetta: 'Nome: A–Z' },
    { valore: 'nome-desc', etichetta: 'Nome: Z–A' }
  ];

  readonly regioniNordOvest = [
    'Piemonte',
    'Lombardia',
    'Liguria',
    'Valle d’Aosta'
  ];

  // Emilia-Romagna esclusa: ha una pagina indipendente.
  readonly regioniNordEst = [
    'Veneto',
    'Trentino-Alto Adige',
    'Friuli-Venezia Giulia'
  ];

  private readonly comuniStoriciMNW:
    Record<string, Record<string, string>> = {
    'Emilia-Romagna': {
      montescudo: 'RN',
      santagostino: 'FE',
      massafiscaglia: 'FE',
      tresigallo: 'FE'
    }
  };

  private readonly provinceMolise:
    Record<string, 'CB' | 'IS'> = {
    bonefro: 'CB',
    campobasso: 'CB',
    campochiaro: 'CB',
    campochiaroquirino: 'CB',
    capracotta: 'IS',
    caprafica: 'CB',
    castelmauro: 'CB',
    collialvolturno: 'IS',
    forlidelsannio: 'IS',
    fornelli: 'IS',
    frosolone: 'IS',
    gambatesa: 'CB',
    isernia: 'IS',
    lucitobiferno: 'CB',
    mafalda: 'CB',
    montefortemeteo: 'IS',
    montefortenivo: 'IS',
    palata: 'CB',
    pietrabbondante: 'IS',
    roccamandolfi: 'IS',
    termoli: 'CB',
    trignoapescolanciano: 'IS',
    triventopluvio: 'CB',
    vandraafornelli: 'IS'
  };

  modalitaSticker: 'classica' | 'compatta' | 'confronto' = 'classica';

  private readonly chiaveModalitaSticker = 'meteocampoli.modalitaSticker';

  cambiaModalitaSticker(value: string): void {
    if (value !== 'classica' && value !== 'compatta' && value !== 'confronto') return;
    this.modalitaSticker = value;
    try { localStorage.setItem(this.chiaveModalitaSticker, value); } catch {}
  }

  ricercaStazione = '';
  soloRecenti = true;

  regioneSelezionata = 'Tutte';
  provinciaSelezionata: Provincia = 'Tutte';
  ordinamento: Ordine = 'quota-desc';

  limiteVisualizzazione = 100;

  tutteLeStazioni: StazioneItaliaMeteoGiornaliera[] = [];
  stazioniFiltrate: StazioneItaliaMeteoGiornaliera[] = [];

  caricamentoStazioni = false;
  erroreStazioni = '';
  avviso = '';
  cacheUsata = false;
  usaCacheObsoleta = false;

  ultimoAggiornamento: string | null = null;
  ultimoFile: string | null = null;
  rispostaRicevuta = false;

  private avviato = false;
  private richiesta?: Subscription;

  constructor(private http: HttpClient) {}

  get sogliaEffettivaMinuti(): number {
    return this.rete === 'mnw' ? 180 : this.sogliaMinuti;
  }

  ngOnInit(): void {
    if (!this.mcIsBrowser) { return; }
    try {
      const scelta = localStorage.getItem(this.chiaveModalitaSticker);
      if (scelta === 'classica' || scelta === 'compatta' || scelta === 'confronto') {
        this.modalitaSticker = scelta;
      }
    } catch {}
    this.avviato = true;
    this.caricaStazioni();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.avviato) return;

    if (
      changes['rete'] ||
      changes['regione'] ||
      changes['usaSnapshotLocale']
    ) {
      this.regioneSelezionata = 'Tutte';
      this.provinciaSelezionata = 'Tutte';

      this.tutteLeStazioni = [];
      this.stazioniFiltrate = [];

      this.caricaStazioni();
    } else if (changes['sogliaMinuti']) {
      this.aggiornaFiltri();
    }
  }

  ngOnDestroy(): void {
    this.richiesta?.unsubscribe();
  }

  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();

    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avviso = '';
    this.rispostaRicevuta = false;

    let params = new HttpParams()
      .set('rete', this.rete)
      .set('_', String(Date.now()));

    // I gruppi NordEst e NordOvest si filtrano nel frontend.
    if (
      this.regione &&
      this.regione !== 'Tutte' &&
      this.regione !== 'NordOvest' &&
      this.regione !== 'NordEst'
    ) {
      params = params.set('regione', this.regione);
    }

    const snapshot = this.rete === 'mnw'
      ? '/assets/data/italiameteo-mnw-snapshot.json'
      : (
        this.rete === 'umbria' ||
        this.rete === 'dpcn-umbria'
      )
        ? '/assets/data/italiameteo-umbria-snapshot.json'
        : (
          this.rete === 'marche' ||
          this.rete === 'dpcn-marche'
        )
          ? '/assets/data/italiameteo-marche-snapshot.json'
          : '/assets/data/italiameteo-molise-snapshot.json';

    const usaSnapshot = this.locale && this.usaSnapshotLocale;
    const url = usaSnapshot ? snapshot : this.endpoint;

    this.richiesta = conMappaturaMeteoNetwork(this.http
      .get<RispostaItaliaMeteo>(
        url,
        { params: usaSnapshot ? undefined : params }
      ), this.rete === 'mnw')
      .subscribe({
        next: data => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.rispostaRicevuta = true;

          if (!data || !Array.isArray(data.stazioni)) {
            this.erroreStazioni =
              'La risposta ItaliaMeteo non contiene un array di stazioni.';
            return;
          }

          this.tutteLeStazioni = data.stazioni
            .filter(
              (s): s is StazioneItaliaMeteoGiornaliera =>
                !!s && s.tipo === 'meteo'
            )
            .map(s => this.applicaAnagraficaMeteoNetwork(s));

          this.ultimoAggiornamento = data.aggiornatoAlle || null;
          this.ultimoFile = data.ultimoFile || null;
          this.cacheUsata = !!data.cache;
          this.usaCacheObsoleta = !!data.cacheObsoleta;
          this.avviso = this.filtraMessaggioBackend(data.messaggio);

          this.aggiornaFiltri();
        },
        error: error => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.usaCacheObsoleta =
            this.tutteLeStazioni.length > 0;

          this.erroreStazioni =
            error?.error?.errore ||
            'ItaliaMeteo non disponibile. Controlla la richiesta SUCCESS e il log PHP.';
        }
      });
  }

  /**
   * Non mostra l'avviso ordinario sull'aggiornamento da cronjob.
   * Mantiene tutti gli altri messaggi del backend.
   */
  private filtraMessaggioBackend(
    messaggio: string | null | undefined
  ): string {
    const testo = String(messaggio || '').trim();
    if (/^Ultimi dati in cache\s*;\s*aggiornamento gestito dai cronjob\.?$/i.test(testo)) {
      return '';
    }
    return testo;
  }

  private applicaAnagraficaMeteoNetwork(
    s: StazioneItaliaMeteoGiornaliera
  ): StazioneItaliaMeteoGiornaliera {

    if (this.rete !== 'mnw') {
      return {
        ...s,
        provincia: this.risolviProvincia(s)
      };
    }

    const codice = String(
      s.codiceStazione || s.nome || ''
    ).trim().toLowerCase();

    const info = METEONETWORK_STAZIONI[codice];
    const nome =
      nomeStazioneMeteoNetwork(codice) || s.nome;

    const comune = (
      info?.[1] || s.comune || ''
    ).trim();

    const arricchita: StazioneItaliaMeteoGiornaliera = {
      ...s,
      codiceStazione: codice,
      nome,
      comune: comune || s.comune || undefined,
      paginaFonte: codice
        ? 'https://my.meteonetwork.it/station/' +
        encodeURIComponent(codice)
        : s.paginaFonte,
      testoLink: codice
        ? 'Scheda stazione'
        : s.testoLink
    };

    return {
      ...arricchita,
      provincia: this.risolviProvincia(arricchita)
    };
  }

  private normalizzaNome(nome: string): string {
    return nome
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT')
      .replace(/[^a-z0-9]/g, '');
  }


  private risolviProvincia(
    s: StazioneMeteoSticker
  ): string | null {

    const regione = normalizzaRegione(
      s.regione || this.regione
    );

    // 1. Provincia già presente nei dati del backend
    const provinciaAPI = codiceProvinciaItalia(
      s.provincia,
      regione
    );

    if (provinciaAPI) {
      return provinciaAPI;
    }

    if (this.rete === 'mnw') {

      const codice = String(
        (s as StazioneItaliaMeteoGiornaliera).codiceStazione || ''
      ).trim().toLowerCase();

      /**
       * Province attribuite tramite codice MeteoNetwork
       * e verifiche delle coordinate GPS.
       *
       * Queste eccezioni servono soprattutto per le
       * stazioni senza comune nell'anagrafica.
       */
      const provincePerCodice: Record<string, string> = {

        // EMILIA-ROMAGNA
        ero191: 'PC',
        ero665: 'FE',
        ero614: 'RE',

        // VENETO
        vnt394: 'VE', // Stra (Venezia)

        // PUGLIA
        pgl309: 'LE',

        // CALABRIA
        clb312: 'RC', // Gambarie
        clb340: 'CS', // Località Verticelli
        clb236: 'CS', // Area di Cosenza
        clb250: 'CS'  // Area di Cosenza
      };

      const provinciaDaCodice =
        provincePerCodice[codice];

      if (provinciaDaCodice) {
        const provinciaValida = codiceProvinciaItalia(
          provinciaDaCodice,
          regione
        );

        if (provinciaValida) {
          return provinciaValida;
        }
      }

      // 2. Anagrafica nazionale dei comuni
      const provincia = provinciaComuneMNW(
        s.comune || '',
        regione
      );

      if (provincia) {
        return provincia;
      }

      // 3. Comuni storici e rinominati
      const chiave = this.normalizzaNome(
        s.comune || ''
      );

      const storico =
        this.comuniStoriciMNW[regione]?.[chiave];

      if (storico) {
        return storico;
      }
    }

    // 4. Sigla provinciale esplicita nel nome
    const match = /\(([A-Z]{2})\)\s*$/.exec(
      s.nome || ''
    );

    if (match) {
      const valida = codiceProvinciaItalia(
        match[1],
        regione
      );

      if (valida) {
        return valida;
      }
    }

    // 5. Eccezioni per la rete DPCN Molise
    if (
      this.rete === 'dpcn-molise' &&
      regione === 'Molise'
    ) {
      return this.provinceMolise[
        this.normalizzaNome(s.nome || '')
        ] || null;
    }

    return null;
  }


  get mostraFiltroRegione(): boolean {
    return this.regione === 'NordEst';
  }

  get regioniDisponibili(): string[] {
    return this.regioniNordEst;
  }

  cambiaRegione(value: string): void {
    this.regioneSelezionata =
      value === 'Tutte' || this.regioniNordEst.includes(value)
        ? value
        : 'Tutte';

    // Quando cambia la regione, azzera la provincia.
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaFiltri();
  }

  get regioneTesto(): string {
    return this.regioneSelezionata === 'Tutte'
      ? 'Tutte le regioni'
      : this.regioneSelezionata;
  }

  private appartieneAllaRegioneSelezionata(
    s: StazioneMeteoSticker
  ): boolean {
    return !this.mostraFiltroRegione ||
      this.regioneSelezionata === 'Tutte' ||
      normalizzaRegione(s.regione) === this.regioneSelezionata;
  }

  get provinceDisponibili(): Array<{
    valore: Provincia;
    nome: string;
    numero: number;
  }> {
    const conteggi: Record<string, number> = {};
    let nonClassificate = 0;

    this.tutteLeStazioni
      .filter(s =>
        this.appartieneAllaRegione(s) &&
        this.appartieneAllaRegioneSelezionata(s)
      )
      .forEach(s => {
        const codice = this.codiceProvincia(s.provincia);

        if (codice) {
          conteggi[codice] =
            (conteggi[codice] || 0) + 1;
        } else {
          nonClassificate++;
        }
      });

    // Solo le province delle tre regioni del Nord-Est.
    // L'Emilia-Romagna non viene inclusa.
    const province =
      this.mostraFiltroRegione &&
      this.regioneSelezionata === 'Tutte'
        ? this.regioniNordEst.reduce(
          (acc, regione) =>
            acc.concat(provinceDellaRegione(regione)),
          [] as ReturnType<typeof provinceDellaRegione>
        )
        : provinceDellaRegione(
          this.mostraFiltroRegione
            ? this.regioneSelezionata
            : this.regione
        );

    const lista = province.map(p => ({
      valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')',
      numero: conteggi[p.codice] || 0
    }));

    if (nonClassificate) {
      lista.push({
        valore: 'ND',
        nome: 'Provincia non determinata',
        numero: nonClassificate
      });
    }

    return lista;
  }

  get totaleRegione(): number {
    return this.tutteLeStazioni
      .filter(s =>
        this.appartieneAllaRegione(s) &&
        this.appartieneAllaRegioneSelezionata(s)
      ).length;
  }

  get mostraFiltroProvincia(): boolean {
    return this.rete === 'mnw' ||
      this.tutteLeStazioni.some(s =>
        this.appartieneAllaRegione(s)
      );
  }

  private codiceProvincia(
    value: string | null | undefined
  ): string | null {
    return codiceProvinciaItalia(value, this.regione);
  }

  private appartieneAllaProvincia(
    s: StazioneMeteoSticker
  ): boolean {
    if (
      !this.mostraFiltroProvincia ||
      this.provinciaSelezionata === 'Tutte'
    ) {
      return true;
    }

    const codice = this.codiceProvincia(s.provincia);

    return this.provinciaSelezionata === 'ND'
      ? codice === null
      : codice === this.provinciaSelezionata;
  }

  private appartieneAllaRegione(
    s: StazioneMeteoSticker
  ): boolean {
    if (!this.regione || this.regione === 'Tutte') {
      return true;
    }

    if (this.regione === 'NordOvest') {
      return this.regioniNordOvest.includes(
        normalizzaRegione(s.regione)
      );
    }

    if (this.regione === 'NordEst') {
      return this.regioniNordEst.includes(
        normalizzaRegione(s.regione)
      );
    }

    return normalizzaRegione(s.regione) ===
      normalizzaRegione(this.regione);
  }

  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = s.rilevazione
      ? Date.parse(s.rilevazione)
      : NaN;

    const diff = (Date.now() - ts) / 60000;

    return Number.isFinite(diff) &&
      diff >= -5 &&
      diff <= this.sogliaEffettivaMinuti;
  }

  private numero(
    s: StazioneMeteoSticker,
    campo: 'quotaM' | 'temperaturaC'
  ): number | null {
    const valore = s[campo];

    return typeof valore === 'number' &&
    Number.isFinite(valore)
      ? valore
      : null;
  }

  aggiornaFiltri(): void {
    this.limiteVisualizzazione =
      this.passoVisualizzazione;

    const ricerca = this.ricercaStazione
      .trim()
      .toLocaleLowerCase('it-IT');

    this.stazioniFiltrate = this.tutteLeStazioni
      .filter(s =>
        this.appartieneAllaRegione(s) &&
        this.appartieneAllaRegioneSelezionata(s) &&
        this.appartieneAllaProvincia(s) &&
        (!this.soloRecenti || this.isRecente(s)) &&
        (
          !ricerca ||
          [
            s.nome,
            s.comune,
            s.provincia,
            s.codiceStazione
          ].some(v =>
            String(v || '')
              .toLocaleLowerCase('it-IT')
              .includes(ricerca)
          )
        )
      )
      .map(s => ({
        ...s,
        recente: this.isRecente(s)
      }));

    const [chiave, verso] =
      this.ordinamento.split('-');

    const segno = verso === 'asc' ? 1 : -1;

    this.stazioniFiltrate.sort((a, b) => {
      if (chiave === 'nome') {
        return segno *
          a.nome.localeCompare(b.nome, 'it');
      }

      const campo: 'quotaM' | 'temperaturaC' =
        chiave === 'quota'
          ? 'quotaM'
          : 'temperaturaC';

      const av = this.numero(a, campo);
      const bv = this.numero(b, campo);

      if (av === null && bv === null) {
        return a.nome.localeCompare(b.nome, 'it');
      }

      if (av === null) return 1;
      if (bv === null) return -1;

      return segno * (av - bv) ||
        a.nome.localeCompare(b.nome, 'it');
    });
  }

  cambiaProvincia(value: string): void {
    const disponibili =
      this.provinceDisponibili.map(x => x.valore);

    this.provinciaSelezionata =
      disponibili.includes(value)
        ? value
        : 'Tutte';

    this.aggiornaFiltri();
  }

  resetFiltri(): void {
    this.ricercaStazione = '';
    this.soloRecenti = true;
    this.regioneSelezionata = 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }

  mostraAltre(): void {
    this.limiteVisualizzazione +=
      this.passoVisualizzazione;
  }

  get stazioniVisibili(): StazioneItaliaMeteoGiornaliera[] {
    return this.stazioniFiltrate.slice(
      0,
      this.limiteVisualizzazione
    );
  }

  get aggiornamentoTesto(): string {
    if (!this.ultimoAggiornamento) return 'N/D';

    const data = Date.parse(
      this.ultimoAggiornamento
    );

    if (!Number.isFinite(data)) return 'N/D';

    return new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(data);
  }

  get ultimeRecenti(): number {
    return this.stazioniFiltrate
      .filter(s => this.isRecente(s)).length;
  }

  get ordinamentoTesto(): string {
    return this.ordinamenti.find(
      x => x.valore === this.ordinamento
    )?.etichetta || '';
  }

  get provinciaTesto(): string {
    if (this.provinciaSelezionata === 'Tutte') {
      return 'Tutte';
    }

    return this.provinceDisponibili.find(
      x => x.valore === this.provinciaSelezionata
    )?.nome || 'Tutte';
  }

  trackStazione(
    _index: number,
    s: StazioneMeteoSticker
  ): string {
    return s.id;
  }
}
