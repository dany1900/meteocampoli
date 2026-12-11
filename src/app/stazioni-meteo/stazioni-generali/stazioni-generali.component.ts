import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { geografiaDpcnLiguria } from '../italia-meteo/liguria-dpcn.mapping';
import { provinciaDpcnPiemonte } from '../italia-meteo/piemonte-dpcn.mapping';
import { provinciaDpcnLombardia } from '../italia-meteo/lombardia-dpcn.mapping';
import { geografiaDpcnVeneto } from '../italia-meteo/veneto-dpcn.mapping';
import { provinciaDpcnBasilicata } from '../italia-meteo/basilicata-dpcn.mapping';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, from, of } from 'rxjs';
import { catchError, timeout, map, mergeMap } from 'rxjs/operators';
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork, METEONETWORK_PROVINCE_PER_CODICE} from '../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import {
  codiceProvinciaItalia,
  normalizzaRegione,
  PROVINCE_PER_REGIONE,
  provinceDellaRegione
} from '../italia-meteo/province-italia.mapping';
import {StazioneMeteoSticker, StazioniMeteoRisposta} from '../../shared/sticker-meteo/sticker-meteo.model';
import {caricaStazioniEcowitt, unisciStazioniEcowitt} from '../../shared/sticker-meteo/ecowitt-stazioni.adapter';
import {SEOService} from '../../service/seoservice.service';
import {UtiliyService} from '../../service/utiliy.service';
import {provinciaComuneMNW} from '../italia-meteo/meteonetwork-province.mapping';
import { anagraficaDpcnSardegna } from '../italia-meteo/sardegna-dpcn.mapping';

import { provinciaDpcnPuglia } from '../italia-meteo/puglia-dpcn.mapping';
import { provinciaDpcnSicilia } from '../italia-meteo/sicilia-dpcn.mapping';

type OrdineGenerali = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' | 'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' | 'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type CampoNumerico = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';
interface StazioneGenerali extends StazioneMeteoSticker { codiceStazione?: string; }
interface FonteGenerali { id: string; nome: string; url: string; regione?: string; rete?: string; snapshot?: string; }
interface EsitoGenerali { stazioni: StazioneGenerali[]; errore: string; cacheObsoleta: boolean; messaggio?: string | null; }
interface RispostaMeteoNetwork extends StazioniMeteoRisposta { cacheObsoleta?: boolean; messaggio?: string | null; ultimoFile?: string | null; }

@Component({
    imports: [SharedModule],
    selector: 'stazioni-generali',
    templateUrl: './stazioni-generali.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-generali.component.css']
})
export class StazioniGeneraliComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  preventCache = Math.random();
  mostraStickerStorici = false;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = ['localhost', '127.0.0.1'].includes((this.mcIsBrowser ? window.location.hostname : ''));
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 24;
  readonly regioni = Object.keys(PROVINCE_PER_REGIONE);
  readonly prefissiRegione: Record<string, string> = {
    abr: 'Abruzzo', bsl: 'Basilicata', clb: 'Calabria', cmp: 'Campania',
    ero: 'Emilia-Romagna', fvg: 'Friuli-Venezia Giulia', laz: 'Lazio',
    lig: 'Liguria', lmb: 'Lombardia', mrc: 'Marche', mls: 'Molise',
    mbr: 'Umbria', pgl: 'Puglia', pmn: 'Piemonte', scl: 'Sicilia',
    srd: 'Sardegna', trn: 'Trentino-Alto Adige', tsc: 'Toscana',
    vda: 'Valle d’Aosta', vnt: 'Veneto'
  };
  readonly ordinamenti: Array<{ valore: OrdineGenerali; etichetta: string }> = [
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

  reteSelezionata = 'Tutte';
  regioneSelezionata = 'Tutte';
  provinciaSelezionata = 'Tutte';
  ricercaStazione = '';
  soloRecenti = true;
  ordinamento: OrdineGenerali = 'quota-desc';
  limiteVisualizzazione = 24;
  stazioniVisibili: StazioneGenerali[] = [];
  regioniDisponibili: Array<{ nome: string; numero: number }> = [];
  provinceDisponibili: Array<{ codice: string; nome: string; numero: number }> = [];
  totaleRegione = 0;
  recenti = 0;
  tutteLeStazioni: StazioneGenerali[] = [];
  stazioniFiltrate: StazioneGenerali[] = [];
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  usaCacheObsoleta = false;
  duplicatiRimossi = 0;
  private readonly provinceLazio: Readonly<Record<string, string>> = {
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
  private readonly provinceToscana: Record<string, string> = {
    "abbadiasslaghettoverde": "SI", // Abbadia S. S. Laghetto Verde
    "acquisti": "GR", // Acquisti, SIR Toscana
    "acquerino": "PT", // Acquerino
    "albano": "PT", // Albano
    "alberese": "GR", // Alberese
    "alpedipoti": "AR", // Alpe di Poti
    "amiata": "GR", // Amiata
    "anghiari": "AR", // Anghiari
    "anqua": "SI", // Anqua
    "aquilea": "LU", // Aquilea
    "arezzo": "AR", // Arezzo
    "argentario": "GR", // Argentario
    "artimino": "PO", // Artimino
    "ascianopisano": "PI", // Asciano Pisano
    "avenza": "MS", // Avenza
    "azzano": "LU", // Azzano
    "baccinello": "GR", // Baccinello
    "badiaagnano": "AR", // Badia Agnano
    "badiaprataglia": "AR", // Badia Prataglia
    "baggio": "PT", // Baggio
    "bagnidilucca": "LU", // Bagni di Lucca
    "bagnone": "MS", // Bagnone
    "barberino": "FI", // Barberino
    "barga": "LU", // Barga
    "batignano": "GR", // Batignano
    "bettolle": "SI", // Bettolle
    "bibbiena": "AR", // Bibbiena
    "bibbona": "LI", // Bibbona
    "boboli": "FI", // Boboli
    "boccadarno": "PI", // Bocca d'Arno
    "boccadiserchio": "PI", // Bocca di Serchio
    "borgoamozzano": "LU", // Borgo a Mozzano
    "borgoslorenzo": "FI", // Borgo S. Lorenzo
    "borgoslorenzo2": "FI", // Borgo S. Lorenzo 2
    "boscodirossano": "MS", // Bosco di Rossano
    "boscolungo": "PT", // Boscolungo
    "braccagni": "GR", // Braccagni
    "buoncoventoarsia": "SI", // Buoncovento Arsia
    "calavorno": "LU", // Calavorno
    "caldana": "GR", // Caldana
    "caldine": "FI", // Caldine
    "calenzano": "FI", // Calenzano
    "camaiore": "LU", // Camaiore
    "camaioredeifrati": "LU", // Camaiore dei frati
    "camaldoli": "AR", // Camaldoli
    "campagrina": "LU", // Campagrina
    "campigliamarittima": "LI", // Campiglia Marittima
    "campocecina": "MS", // Campocecina
    "camporgiano": "LU", // Camporgiano
    "candiascurtarola": "MS", // Candia Scurtarola
    "canevara": "MS", // Canevara
    "cantagallo": "PO", // Cantagallo
    "capalbio": "GR", // Capalbio
    "capanne": "PI", // Capanne
    "capannedisillano": "LU", // Capanne di Sillano
    "capannoli": "PI", // Capannoli
    "capannori": "LU", // Capannori
    "capezzine": "SI", // Capezzine
    "capraia": "LI", // Capraia
    "cardoso": "LU", // Cardoso
    "careggine": "LU", // Careggine
    "casacce": "PI", // Casacce
    "casarota": "AR", // Casa Rota
    "cascianaterme": "PI", // Casciana Terme
    "casepasserini": "FI", // Case Passerini
    "casonediprofecchia": "LU", // Casone di Profecchia
    "casottidicutigliano": "PT", // Casotti di Cutigliano
    "casottodeipescatori": "GR", // Casotto dei Pescatori
    "castagneto": "LI", // Castagneto
    "castagnetocarducci": "LI", // Castagneto Carducci
    "casteani": "GR", // Casteani
    "casteldelpiano": "GR", // Castel del Piano
    "castelfalfi": "FI", // Castelfalfi
    "castelfiorentino": "FI", // Castelfiorentino
    "castellinainchianti": "SI", // Castellina in Chianti
    "castellinamarittimapluvio": "PI", // Castellina Marittima Pluvio
    "castelmartini": "PT", // Castelmartini
    "castelnuovobga": "SI", // Castelnuovo B.ga
    "castelnuovomisericordia": "LI", // Castelnuovo Misericordia
    "castelnuovovaldicecina": "PI", // Castelnuovo Val di Cecina
    "castiglionedellapescaia": "GR", // Castiglione della Pescaia
    "castiglionedorcia": "SI", // Castiglione d'Orcia
    "castiglionfibocchi": "AR", // Castiglion Fibocchi
    "castiglionfiorentino": "AR", // Castiglion Fiorentino
    "cavallina": "FI", // Cavallina
    "cecina": "LI", // Cecina
    "cercina": "FI", // Cercina
    "cerretoguidi": "FI", // Cerreto Guidi
    "certaldo": "FI", // Certaldo
    "cervaiole": "LU", // Cervaiole
    "cesa": "AR", // Cesa
    "chiancianoselena": "SI", // Chianciano S. Elena
    "chiatri": "LU", // Chiatri
    "chifenti": "LU", // Chifenti
    "cimonemonteserra": "PI", // Cimone-Monte Serra
    "collesalvetti": "LI", // Collesalvetti
    "coltano": "PI", // Coltano
    "comano": "MS", // Comano
    "consuma": "FI", // Consuma
    "convalle": "LU", // Convalle
    "corbolone": "LI", // Corbolone
    "correntometrocastiglionedella": "GR", // Correntometro Castiglione della
    "cortona": "AR", // Cortona
    "crocearcana": "PT", // Croce Arcana
    "crocedilignano": "AR", // Croce di Lignano
    "dicomanopluvio": "FI", // Dicomano Pluvio
    "donoratico": "LI", // Donoratico
    "elba": "LI", // Elba
    "empoli": "FI", // Empoli
    "equiterme": "MS", // Equi Terme
    "fabbrichedivallico": "LU", // Fabbriche di Vallico
    "fattoriaiavello": "PO", // Fattoria Iavello
    "fattoriamigliarina": "AR", // Fattoria Migliarina
    "fattoriascaletta": "PI", // Fattoria Scaletta
    "ferrone": "FI", // Ferrone
    "firenzeortobotanicogc": "FI", // Firenze Orto Botanico / G.C.
    "firenzeuniversita": "FI", // Firenze Universita'
    "foceagiovo": "LU", // Foce a Giovo
    "follonica": "GR", // Follonica
    "fornacino": "PI", // Fornacino
    "fornovolasco": "LU", // Fornovolasco
    "fortedeimarmi": "LU", // Forte dei Marmi
    "gabbro": "LI", // Gabbro
    "gaioleinchianti": "SI", // Gaiole in Chianti
    "gallena": "SI", // Gallena
    "gallicano": "LU", // Gallicano
    "gavigno": "PO", // Gavigno
    "gello": "PI", // Gello
    "gerfalco": "GR", // Gerfalco
    "gigliocastello": "GR", // Giglio Castello
    "giglioporto": "GR", // Giglio Porto
    "giogo": "FI", // Giogo
    "gombitelli": "LU", // Gombitelli
    "gorgona": "LI", // Gorgona
    "granaione": "GR", // Granaione
    "greveinchianti": "FI", // Greve in Chianti
    "guinadipresaverde": "MS", // Guinadi Presa Verde
    "iera": "MS", // Iera
    "ilpalagio": "FI", // Il Palagio
    "incisavalle": "AR", // Incisa Valle
    "isolasanta": "LU", // Isola Santa
    "laferruccia": "PT", // La Ferruccia
    "lafoce": "SI", // La Foce
    "lajatico": "PI", // Lajatico
    "lamadonnina": "PI", // La Madonnina
    "lamole": "FI", // Lamole
    "larugeaii": "PO", // La Rugea II
    "laverna": "AR", // La Verna
    "lecroci": "FI", // Le Croci
    "lecrocicalenzano": "FI", // Le Croci Calenzano
    "legoli": "PI", // Legoli
    "libbiano": "PI", // Libbiano
    "licciananardi": "MS", // Licciana Nardi
    "lidodicamaiore": "LU", // Lido di Camaiore
    "livorno": "LI", // Livorno
    "lucca": "LU", // Lucca
    "luccaortobotanico": "LU", // Lucca (Orto Botanico)
    "madonnaabrolio": "SI", // Madonna a Brolio
    "manciano": "GR", // Manciano
    "mangona": "FI", // Mangona
    "marsiliana": "GR", // Marsiliana
    "massa": "MS", // Massa
    "massamarittimafiletto": "GR", // Massa Marittima Filetto
    "massamarittimavalpiana": "GR", // Massa Marittima Valpiana
    "mazzola": "MS", // Mazzola
    "melo": "PT", // Melo
    "mensano": "SI", // Mensano
    "metato": "PI", // Metato
    "miemo": "PI", // Miemo
    "minucciano": "LU", // Minucciano
    "molinodera": "PI", // Molino d'Era
    "monasterodombrone": "SI", // Monastero d'Ombrone
    "montagnana": "PT", // Montagnana
    "montalcinello": "SI", // Montalcinello
    "montalcino": "SI", // Montalcino
    "monteantico": "SI", // Monte Antico
    "monteborro": "AR", // Monteborro
    "montecarlo": "LU", // Montecarlo
    "montecastellino": "LU", // Monte Castellino
    "montecatiniterme": "PT", // Montecatini Terme
    "montecatinivaldicecina": "PI", // Montecatini Val di Cecina
    "montecristo": "LI", // Montecristo
    "montedifo": "FI", // Monte di Fo'
    "monteginezzo": "AR", // Monte Ginezzo
    "montegiovi": "FI", // Monte Giovi
    "montemignaio": "AR", // Montemignaio
    "montenero": "GR", // Montenero
    "monteoliveto": "SI", // Monte Oliveto
    "monteoppio": "PT", // Monte Oppio
    "monteperone": "LI", // Monte Perone
    "montepisanonord": "PI", // Monte Pisano Nord
    "montepulciano": "SI", // Montepulciano
    "montepulcianoazienda": "SI", // Montepulciano Azienda
    "monterchi": "AR", // Monterchi
    "monteromecchio": "LU", // Monte Romecchio
    "monteroniarbiabiena": "SI", // Monteroni Arbia Biena
    "monterotondo": "GR", // Monterotondo
    "monteserra": "PI", // Monte Serra
    "montespertoli": "FI", // Montespertoli
    "montessavino": "AR", // Monte S. Savino
    "montevarchi": "AR", // Montevarchi
    "monticchiello": "SI", // Monticchiello
    "monticiano": "SI", // Monticiano
    "montisi": "SI", // Montisi
    "montopoli": "PI", // Montopoli
    "mutigliano": "LU", // Mutigliano
    "navedirosanomonte": "FI", // Nave di Rosano Monte
    "novegigola": "MS", // Novegigola
    "nusennainchianti": "SI", // Nusenna in Chianti
    "olmi": "PT", // Olmi
    "orbetelloexarsia": "GR", // Orbetello Ex Arsia
    "orciatico": "PI", // Orciatico
    "orechiella": "LU", // Orechiella
    "orentano": "PI", // Orentano
    "ortignano": "AR", // Ortignano
    "ortodidonna": "LU", // Orto di Donna
    "paganico": "GR", // Paganico
    "palagnana": "LU", // Palagnana
    "palazzodelpero": "AR", // Palazzo del Pero
    "parana": "MS", // Parana
    "pari": "SI", // Pari
    "parranasmartino": "LI", // Parrana S.Martino
    "passodelbratello": "MS", // Passo del Bratello
    "passodelcerreto": "MS", // Passo del Cerreto
    "passodellacisa": "MS", // Passo della Cisa
    "passopradarena": "LU", // Passo Pradarena
    "passoradici": "LU", // Passo Radici
    "patigno": "MS", // Patigno
    "patresimortigliano": "LI", // Patresi Mortigliano
    "pelago": "FI", // Pelago
    "pentolina": "SI", // Pentolina
    "pescia": "PT", // Pescia
    "piaggione": "LU", // Piaggione
    "piancastagnaio": "SI", // Piancastagnaio
    "piandellafioba": "MS", // Pian della Fioba
    "piandisco": "AR", // Pian di Sco'
    "piazzaalserchio": "LU", // Piazza al Serchio
    "pienzamadonnina": "SI", // Pienza Madonnina
    "pietrapiccata": "MS", // Pietra Piccata
    "pievedicompito": "LU", // Pieve di Compito
    "pievesantostefano": "AR", // Pieve Santo Stefano
    "pievesstefano": "AR", // Pieve S. Stefano
    "pisafacagraria": "PI", // Pisa (Fac. Agraria)
    "pitigliano": "GR", // Pitigliano
    "pizzorne": "LU", // Pizzorne
    "poggibonsi": "SI", // Poggibonsi
    "poggioaglione": "FI", // Poggio Aglione
    "poggioallacroce": "FI", // Poggio alla Croce
    "poggioperotto": "GR", // Poggio Perotto
    "polladeigangheri": "SI", // Polla dei Gangheri
    "pomezzana": "LU", // Pomezzana
    "ponsano": "PI", // Ponsano
    "ponteaolmo": "FI", // Ponte a Olmo
    "ponteasigna": "FI", // Ponte a Signa
    "pontedera": "PI", // Pontedera
    "pontedicampia": "LU", // Ponte di Campia
    "pontedilucchio": "LU", // Ponte di Lucchio
    "pontedimonterufoli": "PI", // Ponte di Monterufoli
    "ponteginori": "PI", // Ponteginori
    "ponteguido": "GR", // Ponte Guido
    "pontelungo": "PT", // Pontelungo
    "ponteorgia": "SI", // Ponte Orgia
    "pontesr439cecina": "PI", // Ponte SR439 Cecina
    "pontetavole": "PT", // Ponte Tavole
    "pontetetto": "LU", // Pontetetto
    "pontetura": "GR", // Ponte Tura
    "pontremoli": "MS", // Pontremoli
    "pontremolidepuratore": "MS", // Pontremoli depuratore
    "populonia": "LI", // Populonia
    "portoferraioarsia": "LI", // Portoferraio Arsia
    "prata": "GR", // Prata
    "pratogalceti": "PO", // Prato Galceti
    "pratomagno": "AR", // Pratomagno
    "pratometeo": "PO", // Prato Meteo
    "presagordana": "MS", // Presa Gordana
    "prunetta": "PT", // Prunetta
    "puntato": "LU", // Puntato
    "puretta": "PT", // Puretta
    "quercianella": "LI", // Quercianella
    "raddainchianti": "SI", // Radda in Chianti
    "radicofani": "SI", // Radicofani
    "razzuolo": "FI", // Razzuolo
    "remole": "FI", // Remole
    "renaio": "LU", // Renaio
    "retignano": "LU", // Retignano
    "rigomagno": "SI", // Rigomagno
    "ripa": "LU", // Ripa
    "ripafratta": "PI", // Ripafratta
    "riparbella": "PI", // Riparbella
    "rispescia": "GR", // Rispescia
    "roccalbegna": "GR", // Roccalbegna
    "roccasigillina": "MS", // Rocca Sigillina
    "roccastradapluvio": "GR", // Roccastrada pluvio
    "roccastradatsirt": "GR", // Roccastrada TSIRT
    "roccatederighi": "GR", // Roccatederighi
    "rocchetta": "MS", // Rocchetta, SIR Toscana
    "ronta": "FI", // Ronta
    "rosignanoq": "LI", // Rosignano Q
    "sagatadelmugello": "FI", // S. Agata del Mugello
    "salutio": "AR", // Salutio
    "sambuca": "PO", // Sambuca
    "sammomme": "PT", // Sammomme'
    "sangiovannivalle": "AR", // San Giovanni Valle
    "sanmarcellopistoiese": "PT", // San Marcello Pistoiese
    "sanpietroamarcigliano": "LU", // San Pietro a Marcigliano
    "santaluce": "PI", // Santa Luce
    "santermo": "PI", // Santermo
    "santomato": "PT", // Santomato
    "sanvincenzoexarsia": "LI", // San Vincenzo ex Arsia
    "sassa": "PI", // Sassa
    "sassetta": "LI", // Sassetta
    "sbaronto": "PT", // S. Baronto
    "sbrigidaallopaco": "FI", // S. Brigida all'Opaco
    "scansano": "GR", // Scansano
    "scarlinotsirt": "GR", // Scarlino TSIRT
    "scarlosolvay": "LI", // S. Carlo Solvay
    "scorgiano": "SI", // Scorgiano
    "sdalmazio": "PI", // S. Dalmazio
    "sdonato": "LI", // S. Donato
    "sdonatoincollina": "FI", // S. Donato in Collina
    "semproniano": "GR", // Semproniano
    "seravezza": "LU", // Seravezza
    "serrapistoiese": "PT", // Serra Pistoiese
    "serrazzanopaese": "PI", // Serrazzano paese
    "sestino": "AR", // Sestino
    "sferdinando": "SI", // S. Ferdinando
    "sfiora": "GR", // S. Fiora
    "sgimignano": "SI", // S. Gimignano
    "siberia": "PI", // Siberia
    "sienapoggioalvento": "SI", // Siena Poggio al Vento
    "simignano": "SI", // Simignano
    "sminiato": "PI", // S. Miniato
    "sminiatopoggioalpino": "PI", // S.Miniato Poggio al Pino
    "soliera": "MS", // Soliera
    "sorana": "PT", // Sorana
    "sovicille": "SI", // Sovicille
    "spieroasieve": "FI", // S. Piero a Sieve
    "spineta": "SI", // Spineta
    "srossore": "PI", // S. Rossore
    "stabbia": "FI", // Stabbia
    "stagno": "LI", // Stagno
    "stiaarsia": "AR", // Stia Arsia
    "stiacciole": "GR", // Stiacciole
    "stiapluvio": "AR", // Stia Pluvio
    "stradainchianti": "FI", // Strada in Chianti
    "strettoia": "LU", // Strettoia
    "suvereto": "LI", // Suvereto
    "svincenzo": "LI", // S. Vincenzo
    "talamone": "GR", // Talamone
    "tavarnelle": "FI", // Tavarnelle
    "tavernedarbia": "SI", // Taverne d'Arbia
    "tendola": "MS", // Tendola
    "tereglio": "LU", // Tereglio
    "terricciola": "PI", // Terricciola
    "terrinca": "LU", // Terrinca
    "tistinodiga": "GR", // Tistino diga
    "torano": "MS", // Torano
    "torredellago": "LU", // Torre del Lago
    "trappola": "AR", // Trappola
    "turano": "MS", // Turano
    "turbone": "FI", // Turbone
    "vadabonifica": "LI", // Vada (Bonifica)
    "vaglia": "FI", // Vaglia
    "vagliagli": "SI", // Vagliagli
    "vaglidisotto": "LU", // Vagli di Sotto
    "vaiano": "PO", // Vaiano
    "vaianogamberame": "PO", // Vaiano Gamberame
    "vallebenedetta": "LI", // Valle Benedetta
    "vallelunga": "LU", // Vallelunga
    "vallombrosa": "FI", // Vallombrosa
    "vallucciole": "AR", // Vallucciole
    "vecchiastataleaurelia": "LI", // Vecchia statale Aurelia
    "vecchiassaurelia": "LI", // Variante del nome
    "vecchiano": "PI", // Vecchiano
    "venturina": "LI", // Venturina
    "vergheto": "MS", // Vergheto
    "vernio": "PO", // Vernio
    "viareggio1": "LU", // Viareggio 1
    "viareggiolungomare": "LU", // Viareggio Lungomare
    "villacollemandina": "LU", // Villacollemandina
    "villacollemandinadiga": "LU", // Villacollemandina diga
    "villadellolio": "AR", // Villa dell'Olio
    "villafranca": "MS", // Villafranca
    "villore": "FI", // Villore
    "vinchiana": "LU", // Vinchiana
    "vinci": "FI", // Vinci
    "vingone": "FI", // Vingone
    "vivodorcia": "SI", // Vivo d'Orcia
    "volterra": "PI", // Volterra
    "zoopoppi": "AR", // Zoo Poppi
    "selvadeiporci": "PT", // Selva dei Porci, SIR Toscana
    "montecchio": "AR", // Montecchio, SIR Toscana
    "cerreto": "MS", // Cerreto, SIR Toscana
    "campiano": "GR", // Campiano, SIR Toscana
    "usi": "GR", // Usi, SIR Toscana
    "vara": "MS", // Vara, SIR Toscana
    "ottavo": "AR", // Ottavo, SIR Toscana
    "canneto": "PI", // Canneto, SIR Toscana
    "lago": "GR", // Lago, SIR Toscana
    "casasartori": "FI", // Casa Sartori, SIR Toscana
    "torricelle": "GR", // Torricelle, SIR Toscana
    "cacciatina": "LI", // Cacciatina, SIR Toscana
    "calzalunga": "LI", // Calzalunga, SIR Toscana
    "sgiusto": "FI", // S. Giusto, SIR Toscana
    "5a": "LI", // 5A, SIR Toscana
  };
  private richiesta?: Subscription;
  // In locale si usano snapshot se presenti, altrimenti il PHP pubblico.
  private readonly baseProduzione = 'https://meteocampoli.altervista.org';
  readonly fontiConfigurate: FonteGenerali[] = [
    {"id": "mnw", "nome": "MeteoNetwork", "url": "/assets/php/italiameteo.php", "rete": "mnw", "snapshot": "italiameteo-mnw-snapshot.json"},
    {"id": "dpcn-molise", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Molise", "rete": "dpcn-molise", "snapshot": "italiameteo-molise-snapshot.json"},
    {"id": "dpcn-marche", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Marche", "rete": "dpcn-marche", "snapshot": "italiameteo-marche-snapshot.json"},
    {"id": "dpcn-lazio", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Lazio", "rete": "dpcn-lazio", "snapshot": "italiameteo-lazio-snapshot.json"},
    {"id": "dpcn-umbria", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Umbria", "rete": "dpcn-umbria", "snapshot": "italiameteo-umbria-snapshot.json"},
    {"id": "dpcn-campania", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Campania", "rete": "dpcn-campania", "snapshot": "italiameteo-campania-snapshot.json"},
    {"id": "dpcn-basilicata", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Basilicata", "rete": "dpcn-basilicata", "snapshot": "italiameteo-basilicata-snapshot.json"},
    {"id": "dpcn-calabria", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Calabria", "rete": "dpcn-calabria", "snapshot": "italiameteo-calabria-snapshot.json"},
    {"id": "dpcn-puglia", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Puglia", "rete": "dpcn-puglia", "snapshot": "italiameteo-puglia-snapshot.json"},
    {"id": "dpcn-sardegna", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Sardegna", "rete": "dpcn-sardegna", "snapshot": "italiameteo-sardegna-snapshot.json"},
    {"id": "dpcn-sicilia", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Sicilia", "rete": "dpcn-sicilia", "snapshot": "italiameteo-sicilia-snapshot.json"},
    {"id": "sir-toscana", "nome": "SIR Toscana", "url": "/assets/php/italiameteo.php", "regione": "Toscana", "rete": "sir-toscana", "snapshot": "italiameteo-toscana-snapshot.json"},
    {"id": "locali", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "locali", "snapshot": "italiameteo-emilia-romagna-snapshot.json"},
    {"id": "simnpr", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "simnpr"},
    {"id": "simnbo", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "simnbo"},
    {"id": "agrmet", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "agrmet"},
    {"id": "spdsra", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "spdsra"},
    {"id": "urbane", "nome": "Rete regionale Emilia-Romagna", "url": "/assets/php/italiameteo.php", "regione": "Emilia-Romagna", "rete": "urbane"},
    {"id": "dpcn-piemonte", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Piemonte", "rete": "dpcn-piemonte", "snapshot": "italiameteo-dpcn-piemonte-snapshot.json"},
    {"id": "dpcn-lombardia", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Lombardia", "rete": "dpcn-lombardia", "snapshot": "italiameteo-dpcn-lombardia-snapshot.json"},
    {"id": "dpcn-liguria", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Liguria", "rete": "dpcn-liguria", "snapshot": "italiameteo-dpcn-liguria-snapshot.json"},
    {"id": "dpcn-veneto", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Veneto", "rete": "dpcn-veneto", "snapshot": "italiameteo-dpcn-veneto-snapshot.json"},
    {"id": "dpcn-bolzanoboze", "nome": "Protezione Civile", "url": "/assets/php/italiameteo.php", "regione": "Trentino-Alto Adige", "rete": "dpcn-bolzanoboze", "snapshot": "italiameteo-dpcn-bolzanoboze-snapshot.json"},
    {"id": "open-trentino", "nome": "Meteo Trentino", "url": "/assets/php/italiameteo.php", "regione": "Trentino-Alto Adige", "rete": "open-trentino", "snapshot": "italiameteo-open-trentino-snapshot.json"},
    {"id": "torino", "nome": "TorinoMeteo", "url": "/assets/php/stazioni-torino.php", "snapshot": "torinometeo-snapshot.json"},
    {"id": "abruzzo", "nome": "Meteo Abruzzo", "url": "/assets/php/meteoregione-abruzzo.php", "regione": "Abruzzo"},
    {"id": "meteo-lazio", "nome": "Meteo Lazio", "url": "/assets/php/meteo-lazio.php", "regione": "Lazio", "snapshot": "meteo-lazio-snapshot.json"}
  ];
  readonly retiDisponibili = Array.from(new Set([...this.fontiConfigurate.map(f => f.nome), 'Ecowitt']))
    .map(nome => ({ valore: nome, etichetta: nome === 'Ecowitt' ? 'Ecowitt · Meteo Campoli' : nome }));
  private readonly fontiEmilia: Record<string, string> = { locali: 'Reti locali', simnpr: 'SIMN Parma', simnbo: 'SIMN Bologna', agrmet: 'AGRMET', spdsra: 'SPDSRA', urbane: 'Urbane' };

  private gruppoRete(s: StazioneGenerali): string {
    return Object.values(this.fontiEmilia).includes(s.fonte) ? 'Rete regionale Emilia-Romagna' : s.fonte;
  }

  conteggiRete: Array<{ nome: string; numero: number }> = [];
  fontiCompletate = 0;
  get totaleFonti(): number { return this.fontiConfigurate.length + 1; }


  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService, private http: HttpClient) {
    this.title = 'Stazioni Meteo Italia - Tutte le reti - Dati - Meteo Campoli';
    this.description = 'Stazioni meteorologiche delle reti italiane e stazioni Ecowitt di Meteo Campoli, con filtri per regione e provincia, temperature, piogge e ordinamento per altitudine.';
    this.keywords = 'stazioni meteo Italia, MeteoNetwork, stazioni meteo per regione e provincia, temperature, altitudine, Meteo Campoli';
    // Mantieni qui l'URL canonico effettivo della rotta Generali se diverso.
    this.ogUrl = 'https://meteocampoli.altervista.org/stazioni-meteo/generale';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();

    if (this.mcIsBrowser) {
      setTimeout(() => {
        this.caricaStazioni();
      }, 0);
    }
  }

  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }

  private normalizza(value: string | null | undefined): string {
    return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('it-IT').replace(/[^a-z0-9]/g, '');
  }

  /** Codice MNW: usa anche ID, link della scheda e nome grezzo quando l'API omette il campo. */
  private codiceMeteoNetwork(s: StazioneGenerali): string {
    const candidati = [s.codiceStazione, s.id, s.nome];
    for (const candidato of candidati) {
      const match = /^(?:mnw[-_:])?([a-z]{3}\d{3,5})$/i.exec(String(candidato || '').trim());
      if (match && this.prefissiRegione[match[1].slice(0, 3).toLowerCase()]) {
        return match[1].toLowerCase();
      }
    }
    const link = /^https?:\/\/my\.meteonetwork\.it\/station\/([a-z]{3}\d{3,5})(?:[/?#]|$)/i.exec(s.paginaFonte || '');
    return link ? link[1].toLowerCase() : '';
  }

  private regioneStazione(s: StazioneGenerali): string {
    const daApi = normalizzaRegione(s.regione);
    if (daApi && PROVINCE_PER_REGIONE[daApi]) return daApi;
    const codice = this.codiceMeteoNetwork(s);
    return this.prefissiRegione[codice.slice(0, 3)] || 'ND';
  }

  private codiceProvincia(s: StazioneGenerali): string | null {
    const regione = this.regioneStazione(s);
    if (regione === 'ND') return null;
    if (s.fonte === 'MeteoNetwork') {
      const codice = this.codiceMeteoNetwork(s);
      const provincia = codiceProvinciaItalia(METEONETWORK_PROVINCE_PER_CODICE[codice], regione);
      if (provincia) return provincia;
    }
    if (regione === 'Sardegna' && s.fonte === 'Protezione Civile') {
      const info = anagraficaDpcnSardegna(s.nome, s.comune);
      if (info?.provincia) return info.provincia;
    }
    const daApi = codiceProvinciaItalia(s.provincia, regione);
    if (daApi) return daApi;
    if (regione === 'Basilicata' && s.fonte === 'Protezione Civile') {
      const provincia = codiceProvinciaItalia(provinciaDpcnBasilicata(s.nome, s.comune), regione);
      if (provincia) return provincia;
    }
    if (regione === 'Puglia' && s.fonte === 'Protezione Civile') {
      const provincia = codiceProvinciaItalia(provinciaDpcnPuglia(s.nome, s.comune), regione);
      if (provincia) return provincia;
    }
    if (regione === 'Emilia-Romagna' && this.gruppoRete(s) === 'Rete regionale Emilia-Romagna') {
      const provinceLocali: Record<string, string> = {
        granarolofaentino: 'RA', martorano: 'FC', sassomarconiarpa: 'BO', sassomarconiappa: 'BO',
        mulazzano: 'RN', panocchia: 'PR', vignola: 'MO', imolamarioneri: 'BO',
        rolo: 'RE', finaleemilia: 'MO', spietrocapofiume: 'BO', sanpietrocapofiume: 'BO'
      };
      const provincia = provinceLocali[this.normalizza(s.nome)];
      if (provincia) return provincia;
    }
    const daComune = codiceProvinciaItalia(provinciaComuneMNW(s.comune || '', regione), regione);
    if (daComune) return daComune;
    const daNome = codiceProvinciaItalia(provinciaComuneMNW(s.nome || '', regione), regione);
    if (daNome) return daNome;
    const nome = this.normalizza(s.nome);
    const mappa = regione === 'Lazio' ? this.provinceLazio : regione === 'Toscana' ? this.provinceToscana : null;
    if (mappa && mappa[nome]) return codiceProvinciaItalia(mappa[nome], regione);
    const match = /\(([A-Z]{2})\)\s*$/.exec(s.nome || '');
    return match ? codiceProvinciaItalia(match[1], regione) : null;
  }

  private adattaStazione(s: StazioneGenerali): StazioneGenerali {
    const codice = this.codiceMeteoNetwork(s);
    const info = codice ? METEONETWORK_STAZIONI[codice] : null;
    const nome = (codice ? nomeStazioneMeteoNetwork(codice) : null) || s.nome;
    const comune = String(info?.[1] || s.comune || '').trim();
    const arricchita: StazioneGenerali = {
      ...s, id: s.id || ('mnw-' + codice), codiceStazione: codice,
      nome, comune: comune || s.comune, fonte: 'MeteoNetwork',
      regione: normalizzaRegione(s.regione) || this.prefissiRegione[codice.slice(0, 3)] || undefined,
      paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
      testoLink: codice ? 'Scheda stazione' : s.testoLink
    };
    return { ...arricchita, provincia: this.codiceProvincia(arricchita) };
  }

  private misura(s: StazioneMeteoSticker, campo: CampoNumerico): number | null {
    const raw: unknown = s[campo];
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    if (typeof raw !== 'string') return null;
    let testo = raw.trim().replace(/\s*(mm|m|°C|%)\s*$/i, '').trim();
    if (!testo) return null;
    if (campo === 'quotaM') testo = testo.replace(/\.(?=\d{3}(?:\D|$))/g, '');
    const value = Number(testo.replace(',', '.'));
    return Number.isFinite(value) ? value : null;
  }

  private timestamp(s: StazioneGenerali): number {
    const t = Date.parse(s.rilevazione || '');
    return Number.isFinite(t) && t >= Date.UTC(2000, 0, 1) ? t : -Infinity;
  }

  private misurePresenti(s: StazioneGenerali): number {
    const campi: CampoNumerico[] = ['temperaturaC', 'minimaC', 'massimaC', 'pioggiaOggiMm'];
    return campi.filter(c => this.misura(s, c) !== null).length;
  }

  private rimuoviDoppioni(stazioni: StazioneGenerali[]): StazioneGenerali[] {
    const uniche = new Map<string, StazioneGenerali>();
    let singola = 0;
    for (const s of stazioni) {
      const nome = this.normalizza(s.nome);
      const quota = this.misura(s, 'quotaM');
      // Non accorpare nomi omonimi di regioni differenti.
      const coordinateEmilia = this.gruppoRete(s) === 'Rete regionale Emilia-Romagna'
        ? String(s.id || '').match(/-(\d{7})-(\d{6,7})$/) : null;
      const chiave = coordinateEmilia
        ? 'emilia|' + coordinateEmilia[1] + '|' + coordinateEmilia[2] + '|' + String(quota ?? 'ND')
        : nome && quota !== null
          ? this.regioneStazione(s) + '|' + nome + '|' + quota
          : 'singola:' + singola++;
      const precedente = uniche.get(chiave);
      if (!precedente || this.timestamp(s) > this.timestamp(precedente) ||
        (this.timestamp(s) === this.timestamp(precedente) &&
          this.misurePresenti(s) > this.misurePresenti(precedente))) {
        uniche.set(chiave, s);
      }
    }
    return Array.from(uniche.values());
  }

  private caricaFonte(f: FonteGenerali) {
    let params = new HttpParams().set('_', String(Date.now())).set('ngsw-bypass', '1');
    if (f.rete) params = params.set('rete', f.rete);
    if (f.rete && f.regione) params = params.set('regione', f.regione);
    const remoto = () => this.http.get<RispostaMeteoNetwork>(
      (this.locale ? this.baseProduzione : '') + f.url, { params }).pipe(timeout(20000));
    const richiesta = this.locale && f.snapshot
      ? this.http.get<RispostaMeteoNetwork>('/assets/data/' + f.snapshot).pipe(
        timeout(5000), catchError(() => remoto()))
      : remoto();
    return conMappaturaMeteoNetwork(richiesta, f.id === 'mnw').pipe(map(r => {
      if (!r || !Array.isArray(r.stazioni)) throw new Error('Risposta non valida');
      const stazioni = r.stazioni.filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
        // Le cinque postazioni estere note non appartengono al monitoraggio Italia.
        .filter(s => f.id !== 'torino' || !['bessansromma', 'prayon', 'leysin',
          'gapbrianconhopital', 'gap', 'brianconhopital', 'lausanne'].includes(this.normalizza(s.nome || '')))
        .map(s => {
          if (f.id === 'mnw') return this.adattaStazione(s);
          const regione = normalizzaRegione(s.regione) || f.regione;
          const adattata: StazioneGenerali = { ...s, id: f.id + '-' + s.id,
            fonte: this.fontiEmilia[f.id] || f.nome, regione, tipo: 'meteo' };
          if (f.id === 'dpcn-veneto') {
            const geo = geografiaDpcnVeneto(s.nome);
            if (geo) {
              adattata.regione = geo.regione;
              adattata.provincia = geo.provincia;
            }
          }
          if (f.id === 'dpcn-liguria') {
            const geo = geografiaDpcnLiguria(s.nome);
            if (geo) {
              adattata.regione = geo.regione;
              adattata.provincia = geo.provincia;
            }
          }
          if (f.id === 'dpcn-piemonte') {
            adattata.provincia = codiceProvinciaItalia(s.provincia, 'Piemonte') || provinciaDpcnPiemonte(s.nome);
          }
          if (f.id === 'dpcn-lombardia') {
            adattata.provincia = codiceProvinciaItalia(s.provincia, 'Lombardia') || provinciaDpcnLombardia(s.nome);
          }
          if (f.id === 'dpcn-bolzanoboze') adattata.provincia = 'BZ';
          if (f.id === 'open-trentino') adattata.provincia = 'TN';
          if (f.id === 'dpcn-sicilia') {
            adattata.provincia = codiceProvinciaItalia(s.provincia, 'Sicilia') ||
              codiceProvinciaItalia(provinciaDpcnSicilia(s.nome), 'Sicilia');
          }
          if (f.id === 'dpcn-sardegna') {
            const info = anagraficaDpcnSardegna(s.nome, s.comune);
            if (info) adattata.comune = info.comune;
          }
          if (f.id === 'dpcn-lazio' && this.normalizza(s.nome) === 'valledelrio') adattata.comune = 'Campoli Appennino';
          return { ...adattata, provincia: this.codiceProvincia(adattata) };
        });
      return { stazioni, errore: stazioni.length ? '' : f.nome + ' · ' + (f.regione || f.id) + ': nessuna stazione',
        cacheObsoleta: !!r.cacheObsoleta, messaggio: r.messaggio } as EsitoGenerali;
    }), catchError(() => of({ stazioni: [], errore: f.nome + ' · ' + (f.regione || f.id) + ' non disponibile',
      cacheObsoleta: false } as EsitoGenerali)));
  }

  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.rispostaRicevuta = false;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.usaCacheObsoleta = false;
    this.fontiCompletate = 0;
    const risultati: Record<string, EsitoGenerali> = {};
    // Al massimo quattro richieste contemporanee; nessun cron avviato dal FE.
    const fonti = [...this.fontiConfigurate.map(f => ({ id: f.id, richiesta: this.caricaFonte(f) })),
      { id: 'ecowitt', richiesta: caricaStazioniEcowitt(this.http).pipe(
          map(r => r as EsitoGenerali), catchError(() => of({ stazioni: [], errore: 'Ecowitt non disponibile', cacheObsoleta: false } as EsitoGenerali))) }];
    this.richiesta = from(fonti).pipe(mergeMap(f => f.richiesta.pipe(map(esito => ({ id: f.id, esito }))), 4))
      .subscribe({ next: ({ id, esito }) => {
        this.mcZonelessCdr.markForCheck();
          risultati[id] = esito;
          this.fontiCompletate++;
          const esterne = Object.keys(risultati).filter(k => k !== 'ecowitt')
            .reduce((acc, k) => acc.concat(risultati[k].stazioni), [] as StazioneGenerali[]);
          const ecowitt = risultati.ecowitt?.stazioni || [];
          this.tutteLeStazioni = unisciStazioniEcowitt(this.rimuoviDoppioni(esterne), ecowitt, this.sogliaMinuti);
          this.duplicatiRimossi = esterne.length + ecowitt.length - this.tutteLeStazioni.length;
          this.usaCacheObsoleta = Object.values(risultati).some(r => r.cacheObsoleta);
          this.avvisoStazioni = Object.values(risultati).map(r => r.errore).filter(Boolean).join(' · ');
          this.rispostaRicevuta = true;
          this.aggiornaStatisticheRegioni();
          this.aggiornaStatisticheProvince();
          this.aggiornaFiltri();
        }, complete: () => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.erroreStazioni = this.tutteLeStazioni.length ? '' : 'Nessuna rete disponibile.';
        }, error: () => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.rispostaRicevuta = true;
          this.erroreStazioni = 'Impossibile completare il caricamento.';
        }});
  }

  get conteggioEcowitt(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'Ecowitt').length; }
  get conteggioMeteoNetwork(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'MeteoNetwork').length; }

  cambiaRete(value: string): void {
    this.reteSelezionata = this.retiDisponibili.some(r => r.valore === value) ? value : 'Tutte';
    // Il cambio rete non modifica i filtri geografici correnti.
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }

  /** I conteggi vengono calcolati soltanto quando arrivano nuovi dati. */
  private aggiornaStatisticheRegioni(): void {
    const conteggi: Record<string, number> = {};
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && this.gruppoRete(s) !== this.reteSelezionata) continue;
      const regione = this.regioneStazione(s);
      conteggi[regione] = (conteggi[regione] || 0) + 1;
    }
    this.regioniDisponibili = this.regioni.map(nome => ({
      nome, numero: conteggi[nome] || 0
    }));
  }

  /** Le province si ricalcolano solo al cambio di regione o di dati. */
  private aggiornaStatisticheProvince(): void {
    const conteggi: Record<string, number> = {};
    let nonDeterminate = 0;
    let totale = 0;
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && this.gruppoRete(s) !== this.reteSelezionata) continue;
      if (this.regioneSelezionata !== 'Tutte' &&
        this.regioneStazione(s) !== this.regioneSelezionata) continue;
      totale++;
      const provincia = this.codiceProvincia(s);
      if (provincia) conteggi[provincia] = (conteggi[provincia] || 0) + 1;
      else nonDeterminate++;
    }
    this.totaleRegione = totale;
    // Come prima, se sono selezionate tutte le regioni, si offre
    // "Provincia non determinata"; il filtro provincia e' soprattutto regionale.
    const elenco = provinceDellaRegione(this.regioneSelezionata);
    this.provinceDisponibili = elenco.map(p => ({
      codice: p.codice, nome: p.nome, numero: conteggi[p.codice] || 0
    }));
    if (nonDeterminate || this.provinciaSelezionata === 'ND') {
      this.provinceDisponibili.push({
        codice: 'ND', nome: 'Provincia non determinata', numero: nonDeterminate
      });
    }
  }

  get etichettaOrdinamento(): string { return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || ''; }
  get nomeProvinciaSelezionata(): string {
    if (this.provinciaSelezionata === 'Tutte') return 'Tutte le province';
    const p = this.provinceDisponibili.find(v => v.codice === this.provinciaSelezionata);
    return p ? p.nome + (p.codice === 'ND' ? '' : ' (' + p.codice + ')') : 'Provincia non determinata';
  }

  cambiaRegione(value: string): void {
    this.regioneSelezionata = value === 'Tutte' || this.regioni.includes(value) ? value : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  cambiaProvincia(value: string): void {
    this.provinciaSelezionata = value;
    this.aggiornaFiltri();
  }
  isRecente(s: StazioneMeteoSticker): boolean {
    const t = Date.parse(s.rilevazione || '');
    const minuti = (Date.now() - t) / 60000;
    return Number.isFinite(minuti) && minuti >= -5 && minuti <= this.sogliaMinuti;
  }
  private confronta(a: StazioneGenerali, b: StazioneGenerali): number {
    const separatore = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, separatore);
    const segno = this.ordinamento.endsWith('-asc') ? 1 : -1;
    if (chiave === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
    const campo = (chiave === 'quota' ? 'quotaM' : chiave) as CampoNumerico;
    const av = this.misura(a, campo), bv = this.misura(b, campo);
    if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
    if (av === null) return 1;
    if (bv === null) return -1;
    return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.normalizza(this.ricercaStazione);
    // Base comune: tutti i filtri ad eccezione della rete.
    const stazioniPerConteggi = this.tutteLeStazioni.filter(s => {
      if (this.regioneSelezionata !== 'Tutte' && this.regioneStazione(s) !== this.regioneSelezionata) return false;
      if (this.provinciaSelezionata !== 'Tutte' &&
        (this.codiceProvincia(s) || 'ND') !== this.provinciaSelezionata) return false;
      if (this.soloRecenti && !this.isRecente(s)) return false;
      if (ricerca && ![s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte, this.regioneStazione(s)]
        .some(v => this.normalizza(v).includes(ricerca))) return false;
      return true;
    });
    this.stazioniFiltrate = stazioniPerConteggi
      .filter(s => this.reteSelezionata === 'Tutte' || this.gruppoRete(s) === this.reteSelezionata)
      .map(s => ({ ...s, recente: this.isRecente(s) }));
    this.stazioniFiltrate.sort((a, b) => this.confronta(a, b));
    this.recenti = this.stazioniFiltrate.filter(s => s.recente === true).length;
    const conteggi: Record<string, number> = {};
    for (const s of stazioniPerConteggi) {
      const gruppo = this.gruppoRete(s);
      conteggi[gruppo] = (conteggi[gruppo] || 0) + 1;
    }
    this.conteggiRete = this.retiDisponibili.map(r => ({ nome: r.valore, numero: conteggi[r.valore] || 0 }));
    this.aggiornaStazioniVisibili();
  }
  resetFiltri(): void {
    this.reteSelezionata = 'Tutte';
    this.regioneSelezionata = 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.ricercaStazione = '';
    this.soloRecenti = true;
    this.ordinamento = 'quota-desc';
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  private aggiornaStazioniVisibili(): void {
    this.stazioniVisibili = this.stazioniFiltrate.slice(0, this.limiteVisualizzazione);
  }
  mostraAltre(): void {
    this.limiteVisualizzazione += this.passoVisualizzazione;
    this.aggiornaStazioniVisibili();
  }
  alternaStickerStorici(): void {
    this.mostraStickerStorici = !this.mostraStickerStorici;
  }
  trackStazione(_i: number, s: StazioneMeteoSticker): string { return s.id; }
}
