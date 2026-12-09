export interface SeoPageConfig {
  title: string;
  description: string;
  breadcrumb: string;
  image?: string;
  index?: boolean;
}

export const SEO_SITE_URL =
  'https://meteocampoli.altervista.org';

export const SEO_SITE_NAME = 'Meteo Campoli';

export const SEO_DEFAULT_IMAGE =
  SEO_SITE_URL + '/images/meteocampoli.jpg';

export const SEO_DEFAULT_TITLE =
  'Meteo Campoli - Webcam, Dati Live e Previsioni';

export const SEO_DEFAULT_DESCRIPTION =
  'Meteo in tempo reale con temperature, pioggia, vento, webcam, radar, radiosondaggi e previsioni. Monitora il meteo locale e nazionale.';

export const SEO_REGIONS: {[key: string]: string} = {
  'lazio': 'Lazio',
  'abruzzo': 'Abruzzo',
  'molise': 'Molise',
  'umbria': 'Umbria',
  'marche': 'Marche',
  'toscana': 'Toscana',
  'nord-est': 'Nord Est Italia',
  'nord-ovest': 'Nord Ovest Italia',
  'emilia-romagna': 'Emilia-Romagna',
  'campania': 'Campania',
  'calabria': 'Calabria',
  'puglia': 'Puglia',
  'basilicata': 'Basilicata',
  'sardegna': 'Sardegna',
  'sicilia': 'Sicilia'
};

export const SEO_PAGES: {[path: string]: SeoPageConfig} = {

  // ==================================================
  // DATI ATTUALI
  // ==================================================

  '/dati-attuali': {
    title: 'Meteo Campoli - Webcam, Dati Live e Previsioni',
    description:
      'Meteo in tempo reale con temperature, pioggia, vento, webcam, radar, radiosondaggi e previsioni. Monitora il meteo locale e nazionale.',
    breadcrumb: 'Meteo Campoli'
  },

  '/dati-attuali/stazione-prato': {
    title: 'Meteo Campoli - Stazione Prato 586 m Live',
    description:
      'Consulta i dati della stazione meteo di località Prato a 586 m: temperature, precipitazioni, vento e condizioni atmosferiche in tempo reale.',
    breadcrumb: 'Stazione Prato'
  },

  '/dati-attuali/cicerone': {
    title: 'Stazione Meteo Cicerone - Dati Attuali | Meteo Campoli',
    description: 'Consulta le osservazioni della stazione meteorologica Cicerone: temperatura, umidità, vento, precipitazioni e grafici delle ultime 24 ore.',
    breadcrumb: 'Stazione Cicerone'
  },

  '/dati-attuali/san-pancrazio': {
    title: 'Stazione Meteo San Pancrazio - Dati Attuali | Meteo Campoli',
    description: 'Consulta le osservazioni della stazione meteorologica San Pancrazio: temperatura, umidità, vento, precipitazioni e grafici delle ultime 24 ore.',
    breadcrumb: 'Stazione San Pancrazio'
  },

  '/dati-attuali/radio-sondaggi': {
    title: 'Radiosondaggi Italia - 850, 500 hPa e Zero Termico',
    description:
      'Consulta i radiosondaggi italiani aggiornati, con temperature a 850 e 500 hPa, quote geopotenziali e altezza dello zero termico.',
    breadcrumb: 'Radiosondaggi'
  },

  '/dati-attuali/incendi': {
    title: 'Mappa Incendi Live - Monitoraggio Incendi e Hotspot',
    description:
      'Segui gli incendi e i punti caldi rilevati dai satelliti con le mappe di monitoraggio e la distribuzione geografica degli hotspot.',
    breadcrumb: 'Monitoraggio incendi'
  },

  '/dati-attuali/qualita-aria': {
    title: 'Qualità dell’Aria - Mappe Inquinamento Atmosferico',
    description:
      'Consulta le mappe della qualità dell’aria e i dati disponibili sui principali inquinanti per monitorare l’inquinamento atmosferico.',
    breadcrumb: 'Qualità dell’aria'
  },

  // ==================================================
  // RIEPILOGHI E ARCHIVI
  // ==================================================

  '/riepilogo': {
    title: 'Archivio Meteo Campoli - Dati Storici e Record',
    description:
      'Consulta lo storico meteo di Campoli: temperature, precipitazioni, record e statistiche delle osservazioni meteorologiche locali.',
    breadcrumb: 'Archivio meteorologico'
  },

  '/riepilogo/stazione-prato': {
    title: 'Storico Meteo Campoli Prato - Dati e Statistiche',
    description:
      'Esplora l’archivio della stazione meteo di località Prato: temperature, precipitazioni e statistiche delle osservazioni nel tempo.',
    breadcrumb: 'Archivio stazione Prato'
  },

  '/riepilogo/stazione-cicerone': {
    title: 'Storico Meteo Cicerone - Dati e Statistiche',
    description:
      'Consulta l’archivio delle osservazioni meteorologiche della stazione Cicerone di Campoli, con dati storici e statistiche locali.',
    breadcrumb: 'Archivio stazione Cicerone'
  },

  '/riepilogo/stazione-san-pancrazio': {
    title: 'Storico Meteo San Pancrazio - Dati e Statistiche',
    description:
      'Esplora lo storico della stazione San Pancrazio di Campoli: osservazioni meteorologiche, temperature e dati climatici locali.',
    breadcrumb: 'Archivio San Pancrazio'
  },

  '/riepilogo/temperature-mare': {
    title: 'Temperature del Mare - Mappe e Anomalie Marine',
    description:
      'Consulta le mappe delle temperature superficiali del mare e segui le anomalie marine e l’evoluzione termica dei mari italiani.',
    breadcrumb: 'Temperature del mare'
  },

  '/riepilogo/anomalie': {
    title: 'Anomalie Climatiche - Temperature e Precipitazioni',
    description:
      'Confronta temperature e precipitazioni con le medie climatiche attraverso mappe delle anomalie e degli scostamenti dai valori normali.',
    breadcrumb: 'Anomalie climatiche'
  },

  '/riepilogo/neve-montagna': {
    title: 'Neve in Montagna - Mappe e Monitoraggio Nevoso',
    description:
      'Segui le condizioni di innevamento in montagna con mappe e informazioni disponibili per il monitoraggio della neve e del territorio.',
    breadcrumb: 'Neve in montagna'
  },

  // ==================================================
  // STAZIONI METEOROLOGICHE
  // ==================================================

  '/stazioni-meteo/generale': {
    title: 'Stazioni Meteo Italia - Temperature, Pioggia e Vento',
    description:
      'Consulta le stazioni meteo italiane in tempo reale: temperature, pioggia, vento, umidità e osservazioni meteorologiche sul territorio.',
    breadcrumb: 'Stazioni meteo Italia'
  },

  '/stazioni-meteo/rete-meteo': {
    title: 'Stazioni Meteo Italia - Reti e Mappe in Tempo Reale',
    description:
      'Esplora le reti di stazioni meteorologiche italiane, le mappe e le osservazioni disponibili per seguire le condizioni atmosferiche.',
    breadcrumb: 'Reti meteorologiche'
  },

  '/stazioni-meteo/monitoraggio-mare': {
    title: 'Meteo Mare Italia - Boe, Onde, Vento e Temperature',
    description:
      'Monitora i mari italiani con le osservazioni di boe e reti marine: altezza delle onde, vento, temperature e condizioni del mare.',
    breadcrumb: 'Monitoraggio mare'
  },

  // ==================================================
  // WEBCAM
  // ==================================================

  '/webcam/immagini': {
    title: 'Immagini di Campoli - Foto e Panorami',
    description:
      'Esplora la galleria fotografica di Campoli: dolina, neve, panorami degli Appennini e immagini del canyon del Lacerno.',
    breadcrumb: 'Immagini di Campoli'
  },

  '/webcam/limitrofe': {
    title: 'Webcam Valle di Comino e Frosinone in Diretta',
    description:
      'Guarda le webcam di Campoli, della Valle di Comino e delle località limitrofe per seguire meteo, neve e condizioni del territorio.',
    breadcrumb: 'Webcam locali'
  },

  // ==================================================
  // SATELLITE E RADAR
  // ==================================================

  '/satellite/generale': {
    title: 'Radar Meteo e Satellite - Piogge e Temporali',
    description:
      'Segui in tempo reale precipitazioni, temporali, fulmini e nuvolosità attraverso radar meteorologici e immagini satellitari.',
    breadcrumb: 'Radar e satellite'
  },

  '/satellite/italia': {
    title: 'Radar Meteo Italia - Satellite e Precipitazioni',
    description:
      'Segui piogge, temporali e nuvolosità in Italia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Italia'
  },

  '/satellite/nord-italia': {
    title: 'Radar Meteo Nord Italia - Piogge e Temporali',
    description:
      'Segui piogge, temporali e nuvolosità nel Nord Italia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Nord Italia'
  },

  '/satellite/centro-italia': {
    title: 'Radar Meteo Centro Italia - Piogge e Temporali',
    description:
      'Segui piogge, temporali e nuvolosità nel Centro Italia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Centro Italia'
  },

  '/satellite/sud-italia': {
    title: 'Radar Meteo Sud Italia - Piogge e Temporali',
    description:
      'Segui piogge, temporali e nuvolosità nel Sud Italia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Sud Italia'
  },

  '/satellite/sardegna': {
    title: 'Radar Meteo Sardegna - Piogge e Temporali',
    description:
      'Segui piogge, temporali e nuvolosità in Sardegna con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Sardegna'
  },

  '/satellite/sicilia': {
    title: 'Radar Meteo Sicilia - Piogge e Temporali',
    description:
      'Segui piogge, temporali e nuvolosità in Sicilia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.',
    breadcrumb: 'Radar Sicilia'
  },

  '/satellite/estero': {
    title: 'Radar Meteo Estero - Satellite e Precipitazioni',
    description:
      'Esplora le immagini satellitari e i radar meteorologici delle aree estere per seguire le precipitazioni e l’evoluzione atmosferica.',
    breadcrumb: 'Radar estero'
  },

  '/satellite/europa': {
    title: 'Radar Meteo Europa Live - Satellite e Temporali',
    description:
      'Consulta radar e immagini satellitari dell’Europa per seguire precipitazioni, temporali, nuvolosità e movimento delle perturbazioni.',
    breadcrumb: 'Radar Europa'
  },

  '/satellite/mondo': {
    title: 'Satellite Meteo Mondo Live - Immagini della Terra',
    description:
      'Osserva la situazione meteorologica globale con immagini satellitari della Terra e mappe atmosferiche delle principali aree geografiche.',
    breadcrumb: 'Satellite mondo'
  },

  // ==================================================
  // PREVISIONI METEOROLOGICHE
  // ==================================================

  '/previsioni': {
    title: 'Previsioni Meteo - Modelli GFS, ECMWF e GEM',
    description:
      'Confronta le previsioni dei modelli GFS, ECMWF e GEM con mappe di geopotenziale a 500 hPa, temperature a 850 hPa e precipitazioni.',
    breadcrumb: 'Previsioni meteo'
  },

  '/previsioni/bollettino-meteo': {
    title: 'Bollettino Meteo - Previsioni e Situazione Atmosferica',
    description:
      'Consulta il bollettino meteo e le informazioni sull’evoluzione delle condizioni atmosferiche per seguire le previsioni meteorologiche.',
    breadcrumb: 'Bollettino meteo'
  },

  '/previsioni/indici-climatici': {
    title: 'Indici Climatici e Teleconnessioni - Monitoraggio Meteo',
    description:
      'Segui gli indici climatici e le teleconnessioni atmosferiche per approfondire la circolazione generale e l’evoluzione del meteo.',
    breadcrumb: 'Indici climatici'
  },

  // ==================================================
  // MONITORAGGIO SISMICO
  // ==================================================

  '/terremoti/italia': {
    title: 'Terremoti Oggi in Italia - Ultime Scosse e Mappa',
    description:
      'Monitora gli ultimi terremoti in Italia con magnitudo, profondità, localizzazione degli epicentri e mappe della pericolosità sismica.',
    breadcrumb: 'Terremoti Italia'
  },

  '/terremoti/mondo': {
    title: 'Terremoti nel Mondo - Ultime Scosse e Mappa Sismica',
    description:
      'Consulta gli ultimi terremoti nel mondo con magnitudo, profondità, epicentri e distribuzione geografica degli eventi sismici rilevati.',
    breadcrumb: 'Terremoti mondo'
  },

  '/terremoti/informazioni': {
    title: 'Terremoti - Magnitudo, Intensità e Pericolosità',
    description:
      'Scopri la differenza tra magnitudo e intensità, il significato della profondità e le mappe della pericolosità sismica.',
    breadcrumb: 'Informazioni sismiche'
  },

  // ==================================================
  // INFORMAZIONI
  // ==================================================

  '/info/curiosita': {
    title: 'Curiosità Meteo e Fenomeni Atmosferici | Meteo Campoli',
    description:
      'Esplora curiosità meteorologiche, fenomeni atmosferici, eventi di caldo e approfondimenti sul clima nel sito Meteo Campoli.',
    breadcrumb: 'Curiosità'
  },

  '/info/contatti': {
    title: 'Contatti e Informazioni - Progetto Meteo Campoli',
    description:
      'Scopri il progetto Meteo Campoli, dedicato al monitoraggio meteorologico locale e nazionale, e consulta le informazioni di contatto.',
    breadcrumb: 'Contatti'
  },

  '/info/effemeridi': {
    title: 'Orari Alba e Tramonto - Effemeridi e Dati Solari',
    description:
      'Consulta gli orari di alba e tramonto, le effemeridi e i dati astronomici relativi al Sole per seguire il ciclo della luce diurna.',
    breadcrumb: 'Alba e tramonto'
  },

  '/info/articoli': {
    title: 'Articoli Meteo, Clima e Giardinaggio | Meteo Campoli',
    description:
      'Esplora gli articoli di Meteo Campoli sulla meteorologia, il clima, i fenomeni atmosferici e la coltivazione delle piante da frutto.',
    breadcrumb: 'Articoli'
  },

  '/info/articoli/meteo': {
    title: 'Articoli di Meteorologia - Atmosfera, Clima e Meteo',
    description:
      'Approfondisci atmosfera, venti, vortice polare, stratwarming e inquinamento con gli articoli di meteorologia di Meteo Campoli.',
    breadcrumb: 'Articoli meteo'
  },

  '/info/articoli/giardinaggio': {
    title: 'Giardinaggio e Frutteto - Coltivazione e Piante',
    description:
      'Scopri gli articoli sul frutteto: coltivazione di ulivo, vite, pesco, nocciolo e albicocco e principali cure delle piante da frutto.',
    breadcrumb: 'Giardinaggio'
  },

  '/info/curiosita/ondata-caldo-2017': {
    title: 'Ondata di Caldo 2017 - Analisi dell’Estate',
    description:
      'Ripercorri l’ondata di caldo dell’estate 2017 e le condizioni meteorologiche che hanno caratterizzato questo evento eccezionale.',
    breadcrumb: 'Ondata di caldo 2017'
  },

  '/info/articoli/meteo/inquinamento-rimedi': {
    title: 'Inquinamento Atmosferico - Cause, Effetti e Rimedi',
    description:
      'Scopri le cause dell’inquinamento atmosferico, gli effetti sull’ambiente e le possibili misure per ridurre gli inquinanti dell’aria.',
    breadcrumb: 'Inquinamento atmosferico'
  },

  '/info/articoli/meteo/rosa-venti': {
    title: 'Rosa dei Venti - Nomi, Direzioni e Significato',
    description:
      'Scopri come leggere la rosa dei venti, riconoscere le direzioni cardinali e conoscere i nomi e il significato dei venti in meteorologia.',
    breadcrumb: 'Rosa dei venti'
  },

  '/info/articoli/meteo/stratwarming': {
    title: 'Stratwarming - Cos’è il Riscaldamento Stratosferico',
    description:
      'Scopri lo stratwarming, il riscaldamento della stratosfera e i suoi possibili effetti sulla circolazione atmosferica durante l’inverno.',
    breadcrumb: 'Stratwarming'
  },

  '/info/articoli/meteo/atmosfera': {
    title: 'Atmosfera Terrestre - Strati e Composizione',
    description:
      'Scopri la struttura dell’atmosfera terrestre, la sua composizione e le caratteristiche dei diversi strati che circondano la Terra.',
    breadcrumb: 'Atmosfera terrestre'
  },

  '/info/articoli/meteo/vortice-polare': {
    title: 'Vortice Polare - Cos’è e Come Influenza il Meteo',
    description:
      'Scopri il funzionamento del vortice polare e la sua relazione con la circolazione atmosferica e le condizioni meteorologiche invernali.',
    breadcrumb: 'Vortice polare'
  },

  // ==================================================
  // CUMULUS
  // Da valutare come contenuto autonomo o duplicato
  // ==================================================

  '/cumulus-site': {
    title: 'Stazione Meteo Campoli - Dashboard Cumulus',
    description:
      'Consulta la dashboard Cumulus della stazione di Meteo Campoli e le osservazioni meteorologiche disponibili per il monitoraggio locale.',
    breadcrumb: 'Dashboard Cumulus'
  }

};

// ====================================================
// GENERAZIONE SEO DELLE REGIONI
// ====================================================

const SEO_REGION_COMPLEMENTS: {[key: string]: string} = {
  'lazio': 'del Lazio',
  'abruzzo': 'dell’Abruzzo',
  'molise': 'del Molise',
  'umbria': 'dell’Umbria',
  'marche': 'delle Marche',
  'toscana': 'della Toscana',
  'nord-est': 'del Nord Est Italia',
  'nord-ovest': 'del Nord Ovest Italia',
  'emilia-romagna': 'dell’Emilia-Romagna',
  'campania': 'della Campania',
  'calabria': 'della Calabria',
  'puglia': 'della Puglia',
  'basilicata': 'della Basilicata',
  'sardegna': 'della Sardegna',
  'sicilia': 'della Sicilia'
};

Object.keys(SEO_REGIONS).forEach(key => {

  const region = SEO_REGIONS[key];
  const regionComplement = SEO_REGION_COMPLEMENTS[key];

  SEO_PAGES['/stazioni-meteo/' + key] = {
    title:
      'Stazioni Meteo ' + region + ' - ' +
      (key === 'nord-est' || key === 'nord-ovest'
        ? 'Dati in Tempo Reale'
        : key === 'emilia-romagna' || key === 'basilicata'
          ? 'Pioggia e Temperature'
          : 'Temperature, Pioggia e Vento'),
    description:
      'Consulta le stazioni meteo ' + regionComplement +
      ' in tempo reale: temperature, precipitazioni, umidità, vento e mappe regionali.',
    breadcrumb: 'Stazioni meteo ' + region
  };

  SEO_PAGES['/webcam/montagna/' + key] = {
    title:
      'Webcam ' + region + ' Live - Montagna, Neve e Meteo',
    description:
      'Osserva le webcam ' + regionComplement +
      ' in diretta. Monitora la neve, le condizioni meteo e i panorami delle località montane.',
    breadcrumb: 'Webcam ' + region
  };

});

SEO_PAGES['/stazioni-meteo/lazio'].description =
  'Consulta le stazioni meteorologiche del Lazio in tempo reale: temperature, precipitazioni, umidità, vento e mappe regionali.';

SEO_PAGES['/webcam/montagna/lazio'].description =
  'Osserva le webcam del Lazio in diretta. Monitora la neve, le condizioni meteorologiche e i panorami delle principali località montane.';

// ====================================================
// MODELLI METEOROLOGICI
// ====================================================

['GFS', 'ECMWF', 'GEM'].forEach(model => {

  const base = '/previsioni/' + model.toLowerCase();

  SEO_PAGES[base + '/500Hpa'] = {
    title:
      'Modello ' + model + ' 500 hPa - Mappe Geopotenziali',
    description:
      'Consulta le mappe ' + model +
      ' a 500 hPa per seguire geopotenziali, saccature, promontori e circolazione nella media troposfera.',
    breadcrumb: model + ' 500 hPa'
  };

  SEO_PAGES[base + '/850Hpa'] = {
    title:
      'Modello ' + model + ' 850 hPa - Temperature in Quota',
    description:
      'Consulta le mappe ' + model +
      ' a 850 hPa per seguire le temperature in quota, le masse d’aria e l’evoluzione termica prevista.',
    breadcrumb: model + ' 850 hPa'
  };

  SEO_PAGES[base + '/precipitazioni'] = {
    title:
      'Modello ' + model + ' - Previsioni e Mappe Pioggia',
    description:
      'Consulta le mappe delle precipitazioni del modello ' + model +
      ' per seguire la distribuzione e l’evoluzione delle piogge previste.',
    breadcrumb: model + ' precipitazioni'
  };

});

// ====================================================
// ARTICOLI GIARDINAGGIO
// ====================================================

const plants = [
  {slug: 'ulivo', name: 'Ulivo', complement: 'dell’ulivo'},
  {slug: 'vite', name: 'Vite', complement: 'della vite'},
  {slug: 'pesco', name: 'Pesco', complement: 'del pesco'},
  {slug: 'nocciolo', name: 'Nocciolo', complement: 'del nocciolo'},
  {slug: 'albicocco', name: 'Albicocco', complement: 'dell’albicocco'}
];

plants.forEach(plant => {

  SEO_PAGES['/info/articoli/giardinaggio/' + plant.slug] = {
    title:
      plant.name + ' - Coltivazione e Cura della Pianta',
    description:
      'Scopri la coltivazione ' + plant.complement +
      ', le caratteristiche della pianta e le principali cure per gestirla nel frutteto.',
    breadcrumb: plant.name
  };

});

export const SEO_PUBLIC_ROUTES = Object.keys(SEO_PAGES)
  .filter(path =>
    SEO_PAGES[path].index !== false &&
    path !== '/cumulus-site' &&
    path !== '/info/articoli' &&
    path !== '/satellite/estero'
  );
