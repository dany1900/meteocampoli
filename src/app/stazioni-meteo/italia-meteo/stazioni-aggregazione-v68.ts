// MC_STATION_AGGREGATION_V68: stessa anagrafica, fonti e deduplicazione per archivio nazionale e mappa.
import { METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork, METEONETWORK_PROVINCE_PER_CODICE } from '../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import { unisciStazioniEcowitt } from '../../shared/sticker-meteo/ecowitt-stazioni.adapter';
import type { StazioneMeteoSticker } from '../../shared/sticker-meteo/sticker-meteo.model';
import { geografiaDpcnLiguria } from './liguria-dpcn.mapping';
import { provinciaDpcnPiemonte } from './piemonte-dpcn.mapping';
import { provinciaDpcnLombardia } from './lombardia-dpcn.mapping';
import { geografiaDpcnVeneto } from './veneto-dpcn.mapping';
import { provinciaDpcnBasilicata } from './basilicata-dpcn.mapping';
import {provinciaComuneMNW} from './meteonetwork-province.mapping';
import { anagraficaDpcnSardegna } from './sardegna-dpcn.mapping';
import { provinciaDpcnPuglia } from './puglia-dpcn.mapping';
import { provinciaDpcnSicilia } from './sicilia-dpcn.mapping';
import { codiceProvinciaItalia, normalizzaRegione, PROVINCE_PER_REGIONE } from './province-italia.mapping';

import type { FonteGenerali } from './stazioni-fonti-v68';
export type { FonteGenerali } from './stazioni-fonti-v68';
export { FONTI_STAZIONI_V68 } from './stazioni-fonti-v68';

export interface StazioneGenerali extends StazioneMeteoSticker { codiceStazione?: string; }
type CampoNumerico = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';

export function misuraStazioneV68(s: StazioneMeteoSticker, campo: string): number | null {
  const raw: unknown = s[campo as keyof StazioneMeteoSticker];
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== 'string') return null;
  let testo = raw.trim().replace(/−/g,'-');
  const suffissi: Record<string, RegExp> = {
    quotaM: /\s*m\s*$/i,
    temperaturaC: /\s*(?:°(?:C)?|C)\s*$/i, minimaC: /\s*(?:°(?:C)?|C)\s*$/i, massimaC: /\s*(?:°(?:C)?|C)\s*$/i,
    pioggiaOggiMm: /\s*mm\s*$/i, rainRateMmH: /\s*mm\s*\/\s*h\s*$/i,
    ventoKmh: /\s*km\s*\/\s*h\s*$/i, rafficaMassimaOggiKmh: /\s*km\s*\/\s*h\s*$/i,
    umiditaPct: /\s*%\s*$/i, pressioneHpa: /\s*hPa\s*$/i
  };
  if (suffissi[campo]) testo = testo.replace(suffissi[campo], '').trim();
  if (campo === 'quotaM') testo = testo.replace(/\.(?=\d{3}(?:\D|$))/g, '');
  if (!/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(testo)) return null;
  const valore = Number(testo.replace(',', '.'));
  return Number.isFinite(valore) ? valore : null;
}
export function recenteStazioneV68(s: Pick<StazioneMeteoSticker,'rilevazione'>, sogliaMinuti=180, adesso=Date.now()): boolean {
  const t = Date.parse(s.rilevazione || '');
  const diff = (adesso-t)/60000;
  return Number.isFinite(diff) && diff >= -5 && diff <= sogliaMinuti;
}

export class AggregazioneStazioniV68 {
  readonly prefissiRegione: Record<string, string> = {
    abr: 'Abruzzo', bsl: 'Basilicata', clb: 'Calabria', cmp: 'Campania',
    ero: 'Emilia-Romagna', fvg: 'Friuli-Venezia Giulia', laz: 'Lazio',
    lig: 'Liguria', lmb: 'Lombardia', mrc: 'Marche', mls: 'Molise',
    mbr: 'Umbria', pgl: 'Puglia', pmn: 'Piemonte', scl: 'Sicilia',
    srd: 'Sardegna', trn: 'Trentino-Alto Adige', tsc: 'Toscana',
    vda: 'Valle d’Aosta', vnt: 'Veneto'
  };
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
  private readonly fontiEmilia: Record<string, string> = { locali: 'Reti locali', simnpr: 'SIMN Parma', simnbo: 'SIMN Bologna', agrmet: 'AGRMET', spdsra: 'SPDSRA', urbane: 'Urbane' };
  gruppoRete(s: StazioneGenerali): string {
    return Object.values(this.fontiEmilia).includes(s.fonte) ? 'Rete regionale Emilia-Romagna' : s.fonte;
  }
  normalizza(value: string | null | undefined): string {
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

  private readonly mcRegioniV43 = new WeakMap<StazioneGenerali, string>();
  private readonly mcProvinceV43 = new WeakMap<StazioneGenerali, string | null>();

  regioneStazione(s: StazioneGenerali): string {
    const cached = this.mcRegioniV43.get(s);
    if (cached !== undefined) return cached;
    const value = this.mcRegioneOriginaleV43(s);
    this.mcRegioniV43.set(s, value);
    return value;
  }

  private mcRegioneOriginaleV43(s: StazioneGenerali): string {
    const daApi = normalizzaRegione(s.regione);
    if (daApi && PROVINCE_PER_REGIONE[daApi]) return daApi;
    const codice = this.codiceMeteoNetwork(s);
    return this.prefissiRegione[codice.slice(0, 3)] || 'ND';
  }

  codiceProvincia(s: StazioneGenerali): string | null {
    if (this.mcProvinceV43.has(s)) return this.mcProvinceV43.get(s) ?? null;
    const value = this.mcProvinciaOriginaleV43(s);
    this.mcProvinceV43.set(s, value);
    return value;
  }

  private mcProvinciaOriginaleV43(s: StazioneGenerali): string | null {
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
      ...s, id: String(s.id || ('mnw-' + codice)), codiceStazione: codice,
      nome, comune: comune || s.comune, fonte: 'MeteoNetwork',
      regione: normalizzaRegione(s.regione) || this.prefissiRegione[codice.slice(0, 3)] || undefined,
      paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
      testoLink: codice ? 'Scheda stazione' : s.testoLink
    };
    return { ...arricchita, provincia: this.codiceProvincia(arricchita) };
  }

  misura(s: StazioneMeteoSticker, campo: string): number | null {
    return misuraStazioneV68(s, campo);
  }

  private timestamp(s: StazioneGenerali): number {
    const t = Date.parse(s.rilevazione || '');
    return Number.isFinite(t) && t >= Date.UTC(2000, 0, 1) && t <= Date.now()+300000 ? t : -Infinity;
  }

  private misurePresenti(s: StazioneGenerali): number {
    const campi: CampoNumerico[] = ['temperaturaC', 'minimaC', 'massimaC', 'pioggiaOggiMm'];
    return campi.filter(c => this.misura(s, c) !== null).length;
  }

  chiaveGeografica(s: StazioneGenerali): string | null {
    const nome = this.normalizza(s.nome);
    const quota = this.misura(s, 'quotaM');
    const coordinateEmilia = this.gruppoRete(s) === 'Rete regionale Emilia-Romagna'
      ? String(s.id || '').match(/-(\d{7})-(\d{6,7})$/) : null;
    const regione = this.regioneStazione(s);
    return coordinateEmilia
      ? 'emilia|' + coordinateEmilia[1] + '|' + coordinateEmilia[2] + '|' + String(quota ?? 'ND')
      : regione !== 'ND' && nome && quota !== null ? regione + '|' + nome + '|' + quota : null;
  }

  private preferisciV68(a:StazioneGenerali,b:StazioneGenerali):boolean {
    const ta=this.timestamp(a),tb=this.timestamp(b);
    if(ta!==tb)return ta>tb;
    const ma=this.misurePresenti(a),mb=this.misurePresenti(b);
    if(ma!==mb)return ma>mb;
    return a.id.localeCompare(b.id)<0;
  }
  rimuoviDoppioni<T extends StazioneGenerali>(stazioni: T[]): T[] {
    const uniche = new Map<string, T>();
    let singola = 0;
    for (const s of stazioni) {
      const chiave = this.chiaveGeografica(s) ?? ('singola:' + singola++);
      const precedente = uniche.get(chiave);
      if (!precedente || this.preferisciV68(s,precedente)) uniche.set(chiave,s);
    }
    const perId = new Map<string,T>();
    for (const s of uniche.values()) {
      const precedente = perId.get(s.id);
      if (!precedente || this.preferisciV68(s,precedente)) perId.set(s.id,s);
    }
    return Array.from(perId.values());
  }

  adattaFonte(s: StazioneGenerali, f: FonteGenerali): StazioneGenerali | null {
    if (!s || (s.tipo && s.tipo !== 'meteo') || typeof s.nome !== 'string' || !s.nome.trim()) return null;
    if (f.id === 'torino' && ['bessansromma', 'prayon', 'leysin',
      'gapbrianconhopital', 'gap', 'brianconhopital', 'lausanne'].includes(this.normalizza(s.nome))) return null;
    if (f.id !== 'mnw' && (s.id == null || !String(s.id).trim())) return null;
    if (f.id === 'mnw' && !s.id && !this.codiceMeteoNetwork(s)) return null;
    if (f.id === 'mnw') return { ...this.adattaStazione(s), tipo: 'meteo' };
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
  }

  aggrega<T extends StazioneGenerali>(esterne: T[], ecowitt: T[], sogliaMinuti=180): T[] {
    return unisciStazioniEcowitt(this.rimuoviDoppioni(esterne), ecowitt, sogliaMinuti);
  }
}

export const CAMPI_METEO_V68 = ['temperaturaC','minimaC','massimaC','pioggiaOggiMm','ventoKmh',
  'rafficaMassimaOggiKmh','umiditaPct','pressioneHpa','rainRateMmH'] as const;

export function haMisureMeteoV69(s: StazioneMeteoSticker): boolean {
  return CAMPI_METEO_V68.some(k => misuraStazioneV68(s,k) !== null);
}
export function recenteConMisureV69(s: StazioneMeteoSticker,sogliaMinuti=180,adesso=Date.now()): boolean {
  return recenteStazioneV68(s,sogliaMinuti,adesso) && haMisureMeteoV69(s);
}

export function auditStazioniV68(stazioni: StazioneGenerali[], agg: AggregazioneStazioniV68, adesso=Date.now()) {
  const reti = new Map<string,{rete:string;totali:number;recenti:number;perParametro:Record<string,number>}>();
  const records = stazioni.map(s => {
    const rete = agg.gruppoRete(s);
    const timestampRecente = recenteStazioneV68(s,180,adesso);
    const recente = timestampRecente && haMisureMeteoV69(s);
    const valori = Object.fromEntries(CAMPI_METEO_V68.map(k=>[k,misuraStazioneV68(s,k)]));
    const g: {rete:string;totali:number;recenti:number;perParametro:Record<string,number>} =
      reti.get(rete) || {rete,totali:0, recenti:0, perParametro:{}};
    g.totali++;
    if(recente) {
      g.recenti++;
      for(const k of CAMPI_METEO_V68) if(valori[k]!==null) g.perParametro[k]=(g.perParametro[k]||0)+1;
    }
    reti.set(rete,g);
    return {id:s.id,nome:s.nome,regione:agg.regioneStazione(s),rete,fonte:s.fonte,
      rilevazione:s.rilevazione??null,timestampRecente,recente,valori};
  });
  return {generatoAlle:new Date(adesso).toISOString(),sogliaMinuti:180,
    totali:records.length,recenti:records.filter(r=>r.recente).length,
    senzaMisureRecenti:records.filter(r=>r.timestampRecente&&!r.recente).length,
    perRete:[...reti.values()],records};
}
