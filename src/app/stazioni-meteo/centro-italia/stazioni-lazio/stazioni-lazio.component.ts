import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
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
} from '../../italia-meteo/meteonetwork-province.mapping';

import {
  codiceProvinciaItalia,
  provinceDellaRegione
} from '../../italia-meteo/province-italia.mapping';

import { caricaStazioniEcowitt, unisciStazioniEcowitt } from '../../../shared/sticker-meteo/ecowitt-stazioni.adapter';

type ReteLazio = 'Tutte' | 'Meteo Lazio' | 'MeteoNetwork' | 'Protezione Civile' | 'Ecowitt';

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
    imports: [SharedModule],
    selector: 'stazioni-lazio',
    templateUrl: './stazioni-lazio.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-lazio.component.css']
})
export class StazioniLazioComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);


  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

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
    (this.mcIsBrowser ? window.location.hostname : '') === 'localhost' ||
    (this.mcIsBrowser ? window.location.hostname : '') === '127.0.0.1';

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

  readonly passoVisualizzazione = 100;
  readonly sogliaMinuti = 180;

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

  soloRecenti = true;
  ordinamento: OrdinamentoLazio = 'quota-desc';
  limiteVisualizzazione = 100;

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
      'pioggia e altitudine delle reti Meteo Regione Lazio, MeteoNetwork e Protezione Civile. ' +
      'Ricerca, filtri e ordinamento condivisi.';

    this.keywords =
      'temperature Lazio, stazioni meteo Lazio, Meteo Regione Lazio, ' +
      'MeteoNetwork, Protezione Civile, stazioni meteo Frosinone, Roma, Rieti, ' +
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
   * Converte le stazioni DPCN della Protezione Civile Lazio.
   * Usa la provincia del feed quando disponibile;
   * in alternativa prova il comune del dato stesso.
   */
  private readonly provinceStazioniDpcn: Readonly<Record<string, string>> = {
    'martaapiantata': 'VT', // Marta a Piantata
    'anieneapontemammolo': 'RM', // Aniene a Ponte Mammolo
    'fossocremeraalabaro': 'RM', // Fosso Cremera a Labaro
    'teverearipetta': 'RM', // Tevere a Ripetta
    'abbaziatrisulti': 'FR', // Abbazia Trisulti
    'acilia': 'RM', // Acilia
    'acquaacetosa': 'RM', // Acqua Acetosa
    'allumiere': 'RM', // Allumiere
    'amasenoafossanova': 'LT', // Amaseno a Fossanova
    'amatrice': 'RI', // Amatrice
    'anienealunghezza': 'RM', // Aniene a Lunghezza
    'anieneamaranoequo': 'RM', // Aniene a Marano Equo
    'anieneapontesalario': 'RM', // Aniene a Ponte Salario
    'anieneasubiaco': 'RM', // Aniene a Subiaco
    'anzio': 'RM', // Anzio
    'aprilia': 'LT', // Aprilia
    'ardea': 'RM', // Ardea
    'arroneamaccarese': 'RM', // Arrone a Maccarese
    'arsoli': 'RM', // Arsoli
    'aurelio': 'RM', // Aurelio
    'baccano': 'RM', // Baccano
    'bagnoregio': 'VT', // Bagnoregio
    'barbarano': 'VT', // Barbarano
    'bolsena': 'VT', // Bolsena
    'borgomontello': 'LT', // Borgo Montello
    'borgosmaria': 'LT', // Borgo S.Maria
    'borgorose': 'RI', // Borgorose
    'bracciano': 'RM', // Bracciano
    'brusciano': 'RI', // Brusciano
    'campaegli': 'RM', // Campaegli
    'campodicarne': 'LT', // Campo di Carne
    'campodimele': 'LT', // Campodimele
    'campoliappennino': 'FR', // Campoli Appennino
    'caninorlazio': 'VT', // Canino rlazio
    'capannacce': 'RM', // Capannacce
    'cassiodoro': 'RM', // Cassiodoro
    'castelcellesi': 'VT', // Castel Cellesi
    'castellovici': 'RM', // Castello Vici
    'ceccanorlazio': 'FR', // Ceccano rlazio
    'cecchina': 'RM', // Cecchina
    'cervaro': 'FR', // Cervaro
    'cerveteri': 'RM', // Cerveteri
    'cimino': 'VT', // Cimino
    'cisternadilatina': 'LT', // Cisterna di Latina
    'cittaducale': 'RI', // Cittaducale
    'cittareale': 'RI', // Cittareale
    'civitellacesi': 'VT', // Civitella Cesi
    'collaltosabino': 'RI', // Collalto Sabino
    'collesanmagno': 'FR', // Colle San Magno
    'collelacroce': 'RI', // Colle la Croce
    'collegioromano': 'RM', // Collegio Romano
    'collisulvelino': 'RI', // Colli sul Velino
    'configni': 'RI', // Configni
    'corchiano': 'VT', // Corchiano
    'cori': 'LT', // Cori
    'cosaadalatri': 'FR', // Cosa ad Alatri
    'eleniano': 'RM', // Eleniano
    'esperia': 'FR', // Esperia
    'falcognana': 'RM', // Falcognana
    'ferentino': 'FR', // Ferentino
    'fianello': 'RI', // Fianello
    'fianoromano': 'RM', // Fiano Romano
    'filettino': 'FR', // Filettino
    'fioraamontaltodicastro': 'VT', // Fiora a Montalto di Castro
    'fioraavulci': 'VT', // Fiora a Vulci
    'fiuggi': 'FR', // Fiuggi
    'flaminio': 'RM', // Flaminio
    'fondi': 'LT', // Fondi
    'fontanalirisuperiore': 'FR', // Fontana Liri Superiore
    'formello': 'RM', // Formello
    'fossodipantanelloadostia': 'RM', // Fosso di Pantanello ad Ostia
    'fossodipratolungo': 'RM', // Fosso di Pratolungo
    'frascati': 'RM', // Frascati
    'fregene': 'RM', // Fregene
    'frosinone': 'FR', // Frosinone
    'gaeta': 'LT', // Gaeta
    'giulianodiroma': 'FR', // Giuliano di Roma
    'graffignano': 'VT', // Graffignano
    'guidonia': 'RM', // Guidonia
    'ischiadicastro': 'VT', // Ischia di Castro
    'isolasacra': 'RM', // Isola Sacra
    'itri': 'LT', // Itri
    'lastorta': 'RM', // La Storta
    'lagodialbano': 'RM', // Lago di Albano
    'lagodinemi': 'RM', // Lago di Nemi
    'lanuvio': 'RM', // Lanuvio
    'latina': 'LT', // Latina
    'lenola': 'LT', // Lenola
    'licenza': 'RM', // Licenza
    'liriaceprano': 'FR', // Liri a Ceprano
    'liriapontecorvo': 'FR', // Liri a Pontecorvo
    'lugnano': 'RI', // Lugnano
    'maccareserlazio': 'RM', // Maccarese rlazio
    'mandrione': 'RM', // Mandrione
    'manziana': 'RM', // Manziana
    'marta': 'VT', // Marta
    'martaatarquinia': 'VT', // Marta a Tarquinia
    'massimina': 'RM', // Massimina
    'melfaaroccasecca': 'FR', // Melfa a Roccasecca
    'melfaadatina': 'FR', // Melfa ad Atina
    'micigliano': 'RI', // Micigliano
    'mignonessaurelia': 'VT', // Mignone SS Aurelia
    'montaltodicastrometeo': 'VT', // Montalto di Castro meteo
    'montasola': 'RI', // Montasola
    'montemario': 'RM', // Monte Mario
    'monteromano': 'VT', // Monte Romano
    'monteterminillo': 'RI', // Monte Terminillo
    'montefiascone': 'VT', // Montefiascone
    'montelibretti': 'RM', // Montelibretti
    'monterotondoetg': 'RM', // Monterotondo ETG
    'moricone': 'RM', // Moricone
    'morlupo': 'RM', // Morlupo
    'nepi': 'VT', // Nepi
    'nerola': 'RM', // Nerola
    'norma': 'LT', // Norma
    'osterianuova': 'RM', // Osteria Nuova
    'osteriadicastro': 'VT', // Osteria di Castro
    'ostia': 'RM', // Ostia
    'ostiense': 'RM', // Ostiense
    'ottavia': 'RM', // Ottavia
    'pagliaaproceno': 'VT', // Paglia a Proceno
    'palestrina': 'RM', // Palestrina
    'paliano': 'FR', // Paliano
    'palombarasabina': 'RM', // Palombara Sabina
    'passocoreseetg': 'RI', // Passo Corese ETG
    'pianetto': 'VT', // Pianetto
    'piedimontesangermano': 'FR', // Piedimonte San Germano
    'poggiomirteto': 'RI', // Poggio Mirteto
    'poggiomoiano': 'RI', // Poggio Moiano
    'poggioperugino': 'RI', // Poggio Perugino
    'pomezia': 'RM', // Pomezia
    'pontegaleria': 'RM', // Ponte Galeria
    'ponza': 'LT', // Ponza
    'posta': 'RI', // Posta
    'posticciola': 'RI', // Posticciola
    'priverno': 'LT', // Priverno
    'rapidoacassino': 'FR', // Rapido a Cassino
    'regillo': 'RM', // Regillo
    'riano': 'RM', // Riano
    'rignanoflaminio': 'RM', // Rignano Flaminio
    'riocassano': 'LT', // Rio Cassano
    'ripi': 'FR', // Ripi
    'rivodutri': 'RI', // Rivodutri
    'roccarespampani': 'VT', // Rocca Respampani
    'roccasantostefano': 'RM', // Rocca Santo Stefano
    'roccadipapa': 'RM', // Rocca di Papa
    'romabufalotta': 'RM', // Roma Bufalotta
    'romaeur': 'RM', // Roma EUR
    'romaest': 'RM', // Roma Est
    'romaflaminio': 'RM', // Roma Flaminio
    'romamacao': 'RM', // Roma Macao
    'romamontemario': 'RM', // Roma Monte Mario
    'romanord': 'RM', // Roma Nord
    'romasud': 'RM', // Roma Sud
    'ronciglionerlazio': 'VT', // Ronciglione rlazio
    'rosolinopilo': 'RM', // Rosolino Pilo
    'rota': 'RM', // Rota
    'sangelotheodice': 'FR', // S.Angelo Theodice
    'sapollinare': 'FR', // S.Apollinare
    'svitoromano': 'RM', // S.Vito Romano
    'sscosmaedamiano': 'LT', // SS.Cosma e Damiano
    'sabaudia': 'LT', // Sabaudia
    'saccoacolleferro': 'RM', // Sacco a Colleferro
    'salisano': 'RI', // Salisano
    'salone': 'RM', // Salone
    'saltoasanmartino': 'RI', // Salto a San Martino
    'sambuci': 'RM', // Sambuci
    'sanbiagiosaracinisco': 'FR', // San Biagio Saracinisco
    'sanmarino': 'FR', // San Marino
    'santasevera': 'RM', // Santa Severa
    'sassofurbara': 'RM', // Sasso Furbara
    'settefrati': 'FR', // Settefrati
    'sezze': 'LT', // Sezze
    'sgurgola': 'FR', // Sgurgola
    'sora': 'FR', // Sora
    'sorgenticapore': 'RI', // Sorgenti Capore
    'sorgentipeschiera': 'RI', // Sorgenti Peschiera
    'sorianonelcimino': 'VT', // Soriano nel Cimino
    'spignosaturnia': 'LT', // Spigno Saturnia
    'subiacoscolastica': 'RM', // Subiaco (Scolastica)
    'supino': 'FR', // Supino
    'sutri': 'VT', // Sutri
    'terracina': 'LT', // Terracina
    'tevereacastelgiubileo': 'RM', // Tevere a Castelgiubileo
    'tevereafidene': 'RM', // Tevere a Fidene
    'tevereaortescalo': 'VT', // Tevere a Orte Scalo
    'tevereapontefelice': 'VT', // Tevere a Ponte Felice
    'tevereaportaportese': 'RM', // Tevere a Porta Portese
    'tevereastimigliano': 'RI', // Tevere a Stimigliano
    'tivoli': 'RM', // Tivoli
    'tormarancia': 'RM', // Tor Marancia
    'torvergata': 'RM', // Tor Vergata
    'torrentetafone': 'VT', // Torrente Tafone
    'torritatiberina': 'RM', // Torrita Tiberina
    'tragliatellarlazio': 'RM', // Tragliatella rlazio
    'treiaacivitacastellana': 'VT', // Treia a Civita Castellana
    'trevinellazio': 'FR', // Trevi nel Lazio
    'trevignanoromano': 'RM', // Trevignano Romano
    'turanoaroccasinibalda': 'RI', // Turano a Rocca Sinibalda
    'tuscania': 'VT', // Tuscania
    'ufenteaponteferraioli': 'LT', // Ufente a Ponte Ferraioli
    'valentano': 'VT', // Valentano
    'valledelrio': 'FR', // Valle del Rio
    'vallecorsa': 'FR', // Vallecorsa
    'velinoarieti': 'RI', // Velino a Rieti
    'velletri': 'RM', // Velletri
    'veroli': 'FR', // Veroli
    'vetrallarlazio': 'VT', // Vetralla Rlazio
    'viamarchi': 'RM', // Via Marchi
    'viconellazio': 'FR', // Vico nel Lazio
    'viterbo': 'VT', // Viterbo
    'vivaroromano': 'RM', // Vivaro Romano
    'zagarolo': 'RM', // Zagarolo
  };

  /** Risolve le province DPCN: prima il dato del feed, poi i comuni e le postazioni censite. */
  private risolviProvinciaDpcn(s: StazioneLazio): string | null {
    const daFeed = codiceProvinciaItalia(s.provincia, 'Lazio');
    if (daFeed) return daFeed;

    const comune = String(s.comune || '').trim();
    if (comune) {
      const daComune = codiceProvinciaItalia(
        provinciaComuneMNW(comune, 'Lazio'), 'Lazio'
      );
      if (daComune) return daComune;
    }

    const nome = String(s.nome || '').trim();
    const dalNomeComune = codiceProvinciaItalia(
      provinciaComuneMNW(nome, 'Lazio'), 'Lazio'
    );
    if (dalNomeComune) return dalNomeComune;

    const daStazione = this.provinceStazioniDpcn[this.normalizza(nome)];
    return codiceProvinciaItalia(daStazione || null, 'Lazio');
  }

  private adattaDpcnLazio(
    s: StazioneLazio
  ): StazioneLazio | null {
    if (s.regione && this.normalizza(s.regione) !== 'lazio') {
      return null;
    }

    const provincia = this.risolviProvinciaDpcn(s);

    // Il comune deve essere presente nei dati, non solo nello sticker.
    const nome = String(s.nome || '')
      .trim()
      .replace(/\s+\d{1,4}\s*m(?:\s*s\.?l\.?m\.?)?\s*$/i, '')
      .replace(/\s*\([A-Z]{2}\)\s*$/i, '')
      .trim();

    const comune = provincia === 'FR' &&
    this.normalizza(nome) === this.normalizza('Valle del Rio')
      ? 'Campoli Appennino'
      : s.comune;

    return {
      ...s,
      id: 'dpcn-lazio-' + s.id,
      regione: 'Lazio',
      provincia,
      comune,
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
    rete: 'Meteo Lazio' | 'MeteoNetwork' | 'Protezione Civile'
  ) {
    let params = new HttpParams()
      .set('_', String(Date.now()));

    if (rete !== 'Meteo Lazio' && !this.locale) {
      params = params
        .set('rete', rete === 'MeteoNetwork' ? 'mnw' : 'dpcn-lazio')
        .set('regione', 'Lazio');
    }

    return conMappaturaMeteoNetwork(this.http.get<RispostaLazio>(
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
              : rete === 'Protezione Civile'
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
   * Carica Meteo Lazio, MeteoNetwork e Protezione Civile in parallelo.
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
  /** Esegue tre chiamate parallele e unisce i dati solo dopo tutte le risposte. */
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

    this.richiesta = forkJoin({
      meteoLazio: this.caricaFonte(this.urlMeteoLazio, 'Meteo Lazio'),
      meteonetwork: this.caricaFonte(this.urlMeteoNetwork, 'MeteoNetwork'),
      dpcnLazio: this.caricaFonte(this.urlDpcnLazio, 'Protezione Civile'),
      ecowitt: caricaStazioniEcowitt(this.http)
    }).subscribe({
      next: ({ meteoLazio, meteonetwork, dpcnLazio, ecowitt }) => {
        this.mcZonelessCdr.markForCheck();
        const originali: StazioneLazio[] = [
          ...meteoLazio.stazioni,
          ...meteonetwork.stazioni,
          ...dpcnLazio.stazioni
        ];
        this.tutteLeStazioni = unisciStazioniEcowitt(this.rimuoviDoppioni(originali), ecowitt.stazioni, this.sogliaMinuti);

        const esiti: EsitoFonteLazio[] = [meteoLazio, meteonetwork, dpcnLazio, ecowitt];
        this.usaCacheObsoleta = esiti.some(x => x.cacheObsoleta);
        const date = esiti.map(x => x.aggiornatoAlle)
          .filter((x): x is string => !!x && Number.isFinite(Date.parse(x)))
          .sort((a, b) => Date.parse(b) - Date.parse(a));
        this.ultimoAggiornamento = date[0] || null;

        const errori = esiti.map(x => x.errore).filter(Boolean);
        const messaggi = esiti.map(x => x.messaggio).filter(Boolean);
        if (errori.length === esiti.length) {
          this.erroreStazioni = 'Tutte le reti sono temporaneamente non disponibili.';
        } else if (errori.length) {
          this.avvisoStazioni = errori.join(' · ') + '. Mostro le stazioni disponibili.';
        }
        if (messaggi.length) {
          this.avvisoStazioni += (this.avvisoStazioni ? ' ' : '') + messaggi.join(' · ');
        }
        this.aggiornaFiltri();
        this.rispostaRicevuta = true;
        this.caricamentoStazioni = false;
      },
      error: error => {
        this.mcZonelessCdr.markForCheck();
        console.error('[Stazioni Lazio] Errore caricamento', error);
        this.erroreStazioni = 'Impossibile completare il caricamento delle reti.';
        this.rispostaRicevuta = true;
        this.caricamentoStazioni = false;
      }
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
  /** Allinea le etichette della select alla fonte effettiva delle stazioni. */
  private coincideRete(stazione: StazioneLazio): boolean {
    if (this.reteSelezionata === 'Tutte') return true;
    if (this.reteSelezionata === 'Protezione Civile') {
      return stazione.fonte === 'Protezione Civile';
    }
    return stazione.fonte === this.reteSelezionata;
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
        !this.coincideRete(s)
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
        !this.coincideRete(s)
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
      s =>  s.fonte === 'Protezione Civile'
    ).length;
  }

  get conteggioEcowitt(): number {
    return this.stazioniFiltrate.filter(s => s.fonte === 'Ecowitt').length;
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
      value === 'Protezione Civile' || value === 'Ecowitt'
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
   * Meteo Lazio, MeteoNetwork e Protezione Civile.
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
            !this.coincideRete(s)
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

    this.soloRecenti = true;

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
