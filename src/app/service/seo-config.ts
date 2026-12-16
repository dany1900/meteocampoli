function mcSeoPage(title: string, description: string, breadcrumb: string): SeoPageConfig { return {title, description, breadcrumb}; }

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
  '/mappa-meteo/interpolate': mcSeoPage('Mappe Meteo Interpolate Italia Live - Temperature, Pioggia e Vento', 'Mappe meteorologiche interpolate in Italia: temperature, minime, massime, pioggia, vento, raffiche, umidita e pressione da osservazioni recenti. Stime IDW, non previsioni.', 'Mappe meteo interpolate in Italia'),
  '/mappa-meteo/temperature': mcSeoPage("Mappa Temperature Italia Oggi – Dati in Tempo Reale", "Consulta le temperature osservate dalle stazioni meteo italiane, confronta le zone più fredde e calde e consulta gli ultimi dati disponibili.", "Temperature attuali in Italia"),
  '/mappa-meteo/minime': mcSeoPage("Temperature Minime Oggi in Italia – Mappa Live", "Scopri le temperature minime giornaliere in Italia, le località più fredde e le possibili gelate attraverso le osservazioni delle stazioni meteo.", "Temperature minime oggi in Italia"),
  '/mappa-meteo/massime': mcSeoPage("Temperature Massime Oggi in Italia – Mappa Live", "Consulta la mappa delle temperature massime giornaliere in Italia e confronta le località più calde con i dati delle stazioni meteorologiche.", "Temperature massime oggi in Italia"),
  '/mappa-meteo/pioggia': mcSeoPage("Mappa Pioggia Italia Oggi – Accumuli in Tempo Reale", "Mappa degli accumuli di pioggia giornalieri in Italia: confronta le precipitazioni in millimetri e le stazioni con i maggiori quantitativi.", "Accumuli di pioggia oggi in Italia"),
  '/mappa-meteo/vento': mcSeoPage("Mappa Vento Italia – Velocità in Tempo Reale", "Consulta la velocità del vento osservata dalle stazioni meteo italiane e confronta le località più ventose sulla mappa interattiva.", "Vento in tempo reale in Italia"),
  '/mappa-meteo/raffiche': mcSeoPage("Raffiche di Vento Oggi in Italia – Mappa Live", "Mappa delle raffiche massime giornaliere in Italia: osserva i picchi di vento in km/h e confronta le stazioni con le raffiche più intense.", "Raffiche di vento oggi in Italia"),
  '/mappa-meteo/umidita': mcSeoPage("Mappa Umidità Italia in Tempo Reale", "Confronta l’umidità relativa dell’aria in Italia con le osservazioni delle stazioni meteo e individua le aree più secche e più umide.", "Umidità relativa in Italia"),
  '/mappa-meteo/pressione': mcSeoPage("Mappa Pressione Atmosferica Italia in Tempo Reale", "Consulta la pressione atmosferica delle stazioni meteo italiane in hPa, con mappa interattiva e confronto degli ultimi valori disponibili.", "Pressione atmosferica in Italia"),
  '/geoexplorer': {
    title: "Rete Meteo Live 3D – Webcam e stazioni meteo | Meteo Campoli",
    description: "Esplora la rete meteorologica italiana con webcam e stazioni meteo sulla mappa interattiva 3D.",
    breadcrumb: "Rete Meteo Live 3D",
    index: false
  },

  // ==================================================
  // DATI ATTUALI
  // ==================================================

  '/dati-attuali': mcSeoPage("Meteo Campoli Appennino – Webcam, Meteo Live e Previsioni", "Meteo Campoli Appennino: temperature, pioggia, vento e webcam in tempo reale. Consulta previsioni, radar e radiosondaggi per il meteo locale e nazionale.", 'Meteo Campoli'),

  '/dati-attuali/stazione-prato': mcSeoPage("Stazione Meteo Campoli Prato 586 m – Dati Live", "Consulta i dati della stazione meteo di località Prato a 586 m: temperature, precipitazioni, vento e condizioni atmosferiche in tempo reale.", 'Stazione Prato'),

  '/dati-attuali/cicerone': mcSeoPage("Stazione Meteo Cicerone – Campoli Appennino Live", "Dati della stazione meteorologica Cicerone a Campoli Appennino: temperatura, umidità, vento, pioggia e grafici delle ultime 24 ore.", 'Stazione Cicerone'),

  '/dati-attuali/san-pancrazio': mcSeoPage("Stazione Meteo San Pancrazio – Campoli Appennino Live", "Dati della stazione meteo San Pancrazio a Campoli Appennino: temperatura, precipitazioni, umidità, vento e grafici delle ultime 24 ore.", 'Stazione San Pancrazio'),

  '/dati-attuali/radio-sondaggi': mcSeoPage("Radiosondaggi Italia – Zero Termico, 850 e 500 hPa", "Radiosondaggi italiani aggiornati: temperature a 850 e 500 hPa, quote geopotenziali e altezza dello zero termico per seguire l’atmosfera in quota.", 'Radiosondaggi'),

  '/dati-attuali/incendi': mcSeoPage("Mappa Incendi Live – Incendi e Hotspot da Satellite", "Segui gli incendi e i punti caldi rilevati dai satelliti con le mappe di monitoraggio e la distribuzione geografica degli hotspot.", 'Monitoraggio incendi'),

  '/dati-attuali/qualita-aria': mcSeoPage("Qualità dell’Aria – Mappe e Inquinamento Atmosferico", "Consulta le mappe della qualità dell’aria e i dati disponibili sui principali inquinanti per monitorare l’inquinamento atmosferico.", 'Qualità dell’aria'),

  // ==================================================
  // RIEPILOGHI E ARCHIVI
  // ==================================================

  '/riepilogo': mcSeoPage("Storico Meteo Campoli Appennino – Dati e Record", "Archivio storico di Campoli Appennino: temperature, precipitazioni, statistiche e record meteorologici delle osservazioni locali.", 'Archivio meteorologico'),

  '/riepilogo/stazione-prato': mcSeoPage("Storico Meteo Campoli Prato – Temperature e Pioggia", "Esplora l’archivio della stazione meteo di località Prato: temperature, precipitazioni e statistiche delle osservazioni nel tempo.", 'Archivio stazione Prato'),

  '/riepilogo/stazione-cicerone': mcSeoPage("Storico Meteo Cicerone – Campoli, Dati e Statistiche", "Consulta l’archivio delle osservazioni meteorologiche della stazione Cicerone di Campoli, con dati storici e statistiche locali.", 'Archivio stazione Cicerone'),

  '/riepilogo/stazione-san-pancrazio': mcSeoPage("Storico Meteo San Pancrazio – Campoli, Dati e Record", "Esplora lo storico della stazione San Pancrazio di Campoli: osservazioni meteorologiche, temperature e dati climatici locali.", 'Archivio San Pancrazio'),

  '/riepilogo/temperature-mare': mcSeoPage("Temperature del Mare Italia – Mappe e Anomalie", "Consulta le mappe delle temperature superficiali del mare e segui le anomalie marine e l’evoluzione termica dei mari italiani.", 'Temperature del mare'),

  '/riepilogo/anomalie': mcSeoPage('Anomalie Climatiche - Temperature e Precipitazioni', 'Confronta temperature e precipitazioni con le medie climatiche attraverso mappe delle anomalie e degli scostamenti dai valori normali.', 'Anomalie climatiche'),

  '/riepilogo/neve-montagna': mcSeoPage("Neve in Montagna – Mappe e Monitoraggio Innevamento", "Segui le condizioni di innevamento in montagna con mappe e informazioni disponibili per il monitoraggio della neve e del territorio.", 'Neve in montagna'),

  // ==================================================
  // STAZIONI METEOROLOGICHE
  // ==================================================

  '/stazioni-meteo/generale': mcSeoPage("Stazioni Meteo Italia – Temperature e Dati Live", "Consulta le stazioni meteo in Italia: temperature in tempo reale, precipitazioni, vento e umidità. Segui le osservazioni meteorologiche sul territorio.", 'Stazioni meteo Italia'),

  '/stazioni-meteo/rete-meteo': mcSeoPage("Reti Meteo Italia – Stazioni e Dati in Tempo Reale", "Esplora le reti meteorologiche italiane, le mappe e i dati delle stazioni meteo. Confronta le osservazioni disponibili per monitorare il tempo.", 'Reti meteorologiche'),

  '/stazioni-meteo/monitoraggio-mare': mcSeoPage("Meteo Mare Italia – Boe, Onde, Vento e Temperature", "Monitora i mari italiani con le osservazioni di boe e reti marine: altezza delle onde, vento, temperature e condizioni del mare.", 'Monitoraggio mare'),

  // ==================================================
  // WEBCAM
  // ==================================================

  '/webcam/immagini': mcSeoPage("Campoli Appennino – Foto, Neve e Panorami", "Galleria fotografica di Campoli Appennino: dolina, neve, panorami degli Appennini e immagini del canyon del Lacerno.", 'Immagini di Campoli'),

  '/webcam/limitrofe': mcSeoPage('Webcam Valle di Comino e Frosinone in Diretta', 'Guarda le webcam di Campoli, della Valle di Comino e delle località limitrofe per seguire meteo, neve e condizioni del territorio.', 'Webcam locali'),

  
  '/webcam/mappa': {
    title: "Mappa Webcam Italia Live 3D – Webcam in Diretta",
    description: "Esplora la mappa interattiva 3D delle webcam in diretta in Italia. Scopri le condizioni meteo live di montagne, città, località turistiche, coste e Appennini.",
    breadcrumb: "Mappa Webcam Live 3D",
    index: true
  },

  '/stazioni-meteo/mappa': {
    title: "Mappa Meteo Italia Live 3D – Stazioni in Tempo Reale",
    description: "Esplora la mappa meteo interattiva 3D dell’Italia. Migliaia di stazioni meteorologiche con temperature, precipitazioni, vento, umidità e pressione in tempo reale.",
    breadcrumb: "Mappa Meteo Live 3D",
    index: true
  },
  // ==================================================
  // SATELLITE E RADAR
  // ==================================================

  '/satellite/generale': mcSeoPage("Satellite Meteo Live – Radar Pioggia, Fulmini e Sinottica", "Satellite Meteosat, radar pioggia e fulmini in tempo reale. Mappe di temporali, accumuli di pioggia, temperature, vento, neve e carte sinottiche.", 'Radar e satellite'),

  '/satellite/italia': mcSeoPage("Satellite Meteo Italia Live – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia in tempo reale. Mappe di fulmini, temporali, accumuli di pioggia, temperature, vento, neve e carte sinottiche.", 'Radar Italia'),

  '/satellite/nord-italia': mcSeoPage("Satellite Meteo Nord Italia – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia del Nord Italia. Segui precipitazioni, temporali, fulmini e condizioni atmosferiche con immagini aggiornate.", 'Radar Nord Italia'),

  '/satellite/centro-italia': mcSeoPage("Satellite Meteo Centro Italia – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia del Centro Italia. Monitora precipitazioni, nuvolosità, fulmini e temporali in tempo reale.", 'Radar Centro Italia'),

  '/satellite/sud-italia': mcSeoPage("Satellite Meteo Sud Italia – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia del Sud Italia. Immagini aggiornate di nuvolosità, precipitazioni, fulmini e temporali.", 'Radar Sud Italia'),

  '/satellite/sardegna': mcSeoPage("Satellite Meteo Sardegna Live – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia della Sardegna. Segui nuvolosità, precipitazioni, fulmini e temporali con immagini aggiornate.", 'Radar Sardegna'),

  '/satellite/sicilia': mcSeoPage("Radar Meteo Sicilia Live – Pioggia e Temporali", "Segui piogge, temporali e nuvolosità in Sicilia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.", 'Radar Sicilia'),

  '/satellite/estero': mcSeoPage('Radar Meteo Estero - Satellite e Precipitazioni', 'Esplora le immagini satellitari e i radar meteorologici delle aree estere per seguire le precipitazioni e l’evoluzione atmosferica.', 'Radar estero'),

  '/satellite/europa': mcSeoPage("Radar Meteo Europa Live – Satellite e Temporali", "Consulta radar e immagini satellitari dell’Europa per seguire precipitazioni, temporali, nuvolosità e movimento delle perturbazioni.", 'Radar Europa'),

  '/satellite/mondo': mcSeoPage("Satellite Meteo Mondo Live – Immagini della Terra", "Osserva la situazione meteorologica globale con immagini satellitari della Terra e mappe atmosferiche delle principali aree geografiche.", 'Satellite mondo'),

  // ==================================================
  // PREVISIONI METEOROLOGICHE
  // ==================================================

  '/previsioni': mcSeoPage("Previsioni Meteo Italia – Modelli GFS, ECMWF e GEM", "Confronta le previsioni dei modelli GFS, ECMWF e GEM con mappe di geopotenziale a 500 hPa, temperature a 850 hPa e precipitazioni.", 'Previsioni meteo'),

  '/previsioni/bollettino-meteo': mcSeoPage("Bollettino Meteo – Previsioni e Situazione Atmosferica", "Consulta il bollettino meteo e le informazioni sull’evoluzione delle condizioni atmosferiche per seguire le previsioni meteorologiche.", 'Bollettino meteo'),

  '/previsioni/indici-climatici': mcSeoPage('Indici Climatici e Teleconnessioni - Monitoraggio Meteo', 'Segui gli indici climatici e le teleconnessioni atmosferiche per approfondire la circolazione generale e l’evoluzione del meteo.', 'Indici climatici'),

  // ==================================================
  // MONITORAGGIO SISMICO
  // ==================================================

  '/terremoti/italia': mcSeoPage("Terremoti Oggi in Italia – Ultime Scosse e Mappa", "Consulta gli ultimi terremoti in Italia: magnitudo, profondità, epicentri e mappa degli eventi sismici. Approfondisci la pericolosità sismica.", 'Terremoti Italia'),

  '/terremoti/mondo': mcSeoPage("Terremoti nel Mondo Oggi – Ultime Scosse e Mappa", "Consulta gli ultimi terremoti nel mondo con magnitudo, profondità, epicentri e distribuzione geografica degli eventi sismici rilevati.", 'Terremoti mondo'),

  '/terremoti/informazioni': mcSeoPage('Terremoti - Magnitudo, Intensità e Pericolosità', 'Scopri la differenza tra magnitudo e intensità, il significato della profondità e le mappe della pericolosità sismica.', 'Informazioni sismiche'),

  // ==================================================
  // INFORMAZIONI
  // ==================================================

  '/info/curiosita': mcSeoPage("Curiosità Meteo e Fenomeni Atmosferici", "Esplora curiosità meteorologiche, fenomeni atmosferici, eventi di caldo e approfondimenti sul clima nel sito Meteo Campoli.", 'Curiosità'),

  '/info/contatti': mcSeoPage('Contatti e Informazioni - Progetto Meteo Campoli', 'Scopri il progetto Meteo Campoli, dedicato al monitoraggio meteorologico locale e nazionale, e consulta le informazioni di contatto.', 'Contatti'),

  '/info/effemeridi': mcSeoPage('Orari Alba e Tramonto - Effemeridi e Dati Solari', 'Consulta gli orari di alba e tramonto, le effemeridi e i dati astronomici relativi al Sole per seguire il ciclo della luce diurna.', 'Alba e tramonto'),

  '/info/articoli': mcSeoPage('Articoli Meteo, Clima e Giardinaggio | Meteo Campoli', 'Esplora gli articoli di Meteo Campoli sulla meteorologia, il clima, i fenomeni atmosferici e la coltivazione delle piante da frutto.', 'Articoli'),

  '/info/articoli/meteo': mcSeoPage('Articoli di Meteorologia - Atmosfera, Clima e Meteo', 'Approfondisci atmosfera, venti, vortice polare, stratwarming e inquinamento con gli articoli di meteorologia di Meteo Campoli.', 'Articoli meteo'),

  '/info/articoli/giardinaggio': mcSeoPage('Giardinaggio e Frutteto - Coltivazione e Piante', 'Scopri gli articoli sul frutteto: coltivazione di ulivo, vite, pesco, nocciolo e albicocco e principali cure delle piante da frutto.', 'Giardinaggio'),

  '/info/curiosita/ondata-caldo-2017': mcSeoPage('Ondata di Caldo 2017 - Analisi dell’Estate', 'Ripercorri l’ondata di caldo dell’estate 2017 e le condizioni meteorologiche che hanno caratterizzato questo evento eccezionale.', 'Ondata di caldo 2017'),

  '/info/articoli/meteo/inquinamento-rimedi': mcSeoPage('Inquinamento Atmosferico - Cause, Effetti e Rimedi', 'Scopri le cause dell’inquinamento atmosferico, gli effetti sull’ambiente e le possibili misure per ridurre gli inquinanti dell’aria.', 'Inquinamento atmosferico'),

  '/info/articoli/meteo/rosa-venti': mcSeoPage('Rosa dei Venti - Nomi, Direzioni e Significato', 'Scopri come leggere la rosa dei venti, riconoscere le direzioni cardinali e conoscere i nomi e il significato dei venti in meteorologia.', 'Rosa dei venti'),

  '/info/articoli/meteo/stratwarming': mcSeoPage('Stratwarming - Cos’è il Riscaldamento Stratosferico', 'Scopri lo stratwarming, il riscaldamento della stratosfera e i suoi possibili effetti sulla circolazione atmosferica durante l’inverno.', 'Stratwarming'),

  '/info/articoli/meteo/atmosfera': mcSeoPage('Atmosfera Terrestre - Strati e Composizione', 'Scopri la struttura dell’atmosfera terrestre, la sua composizione e le caratteristiche dei diversi strati che circondano la Terra.', 'Atmosfera terrestre'),

  '/info/articoli/meteo/vortice-polare': mcSeoPage('Vortice Polare - Cos’è e Come Influenza il Meteo', 'Scopri il funzionamento del vortice polare e la sua relazione con la circolazione atmosferica e le condizioni meteorologiche invernali.', 'Vortice polare'),

  // ==================================================
  // CUMULUS
  // Da valutare come contenuto autonomo o duplicato
  // ==================================================

  '/cumulus-site': mcSeoPage('Stazione Meteo Campoli - Dashboard Cumulus', 'Consulta la dashboard Cumulus della stazione di Meteo Campoli e le osservazioni meteorologiche disponibili per il monitoraggio locale.', 'Dashboard Cumulus')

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

const stationSeoV63: {[key: string]: [string, string]} = {
    "abruzzo": ["Stazioni Meteo Abruzzo – Temperature e Dati Live", "Segui le stazioni meteorologiche dell’Abruzzo in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "basilicata": ["Stazioni Meteo Basilicata – Temperature e Dati Live", "Segui le stazioni meteorologiche della Basilicata in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "calabria": ["Stazioni Meteo Calabria – Temperature e Dati Live", "Segui le stazioni meteorologiche della Calabria in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "campania": ["Stazioni Meteo Campania – Temperature e Dati Live", "Segui le stazioni meteorologiche della Campania in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "emilia-romagna": ["Stazioni Meteo Emilia-Romagna – Temperature e Dati Live", "Stazioni meteorologiche dell’Emilia-Romagna in tempo reale: temperature, precipitazioni, umidità e vento. Consulta dati osservati e mappe regionali."],
    "lazio": ["Stazioni Meteo Lazio – Temperature e Dati Live", "Segui le stazioni meteorologiche del Lazio in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "marche": ["Stazioni Meteo Marche – Temperature e Dati Live", "Segui le stazioni meteorologiche delle Marche in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "molise": ["Stazioni Meteo Molise – Temperature e Dati Live", "Segui le stazioni meteorologiche del Molise in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "nord-est": ["Stazioni Meteo Nord-Est Italia – Temperature e Dati Live", "Stazioni meteorologiche del Nord-Est Italia: temperature, pioggia, vento e umidità in tempo reale. Consulta i dati osservati e le mappe."],
    "nord-ovest": ["Stazioni Meteo Nord-Ovest Italia – Temperature e Dati Live", "Stazioni meteorologiche del Nord-Ovest Italia: temperature, pioggia, vento e umidità in tempo reale. Consulta i dati osservati e le mappe."],
    "puglia": ["Stazioni Meteo Puglia – Temperature e Dati Live", "Segui le stazioni meteorologiche della Puglia in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "sardegna": ["Stazioni Meteo Sardegna – Temperature e Dati Live", "Segui le stazioni meteorologiche della Sardegna in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "sicilia": ["Stazioni Meteo Sicilia – Temperature e Dati Live", "Segui le stazioni meteorologiche della Sicilia in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "toscana": ["Stazioni Meteo Toscana – Temperature e Dati Live", "Segui le stazioni meteorologiche della Toscana in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
    "umbria": ["Stazioni Meteo Umbria – Temperature e Dati Live", "Segui le stazioni meteorologiche dell’Umbria in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali."],
};

Object.keys(SEO_REGIONS).forEach(key => {

  const region = SEO_REGIONS[key];
  const regionComplement = SEO_REGION_COMPLEMENTS[key];

  const stationSeo = stationSeoV63[key];
  if (stationSeo) {
    SEO_PAGES['/stazioni-meteo/' + key] = mcSeoPage(stationSeo[0], stationSeo[1], 'Stazioni meteo ' + region);
  } else {
    SEO_PAGES['/stazioni-meteo/' + key] = mcSeoPage('Stazioni Meteo ' + region + ' - ' +
        (key === 'nord-est' || key === 'nord-ovest'
          ? 'Dati in Tempo Reale'
          : key === 'emilia-romagna' || key === 'basilicata'
            ? 'Pioggia e Temperature'
            : 'Temperature, Pioggia e Vento'), 'Consulta le stazioni meteo ' + regionComplement +
        ' in tempo reale: temperature, precipitazioni, umidità, vento e mappe regionali.', 'Stazioni meteo ' + region);
  }

  SEO_PAGES['/webcam/montagna/' + key] = mcSeoPage('Webcam ' + region + ' Live - Montagna, Neve e Meteo', 'Osserva le webcam ' + regionComplement +
      ' in diretta. Monitora la neve, le condizioni meteo e i panorami delle località montane.', 'Webcam ' + region);

});

SEO_PAGES['/webcam/montagna/lazio'].description =
  'Osserva le webcam del Lazio in diretta. Monitora la neve, le condizioni meteorologiche e i panorami delle principali località montane.';

// ====================================================
// MODELLI METEOROLOGICI
// ====================================================

['GFS', 'ECMWF', 'GEM'].forEach(model => {

  const base = '/previsioni/' + model.toLowerCase();

  SEO_PAGES[base + '/500Hpa'] = mcSeoPage('Modello ' + model + ' 500 hPa – Mappe Meteo e Geopotenziali', 'Consulta le mappe ' + model +
      ' a 500 hPa per seguire geopotenziali, saccature, promontori e circolazione nella media troposfera.', model + ' 500 hPa');

  SEO_PAGES[base + '/850Hpa'] = mcSeoPage('Modello ' + model + ' 850 hPa – Temperature in Quota', 'Consulta le mappe ' + model +
      ' a 850 hPa per seguire le temperature in quota, le masse d’aria e l’evoluzione termica prevista.', model + ' 850 hPa');

  SEO_PAGES[base + '/precipitazioni'] = mcSeoPage('Modello ' + model + ' – Previsioni Pioggia e Mappe Meteo', 'Consulta le mappe delle precipitazioni del modello ' + model +
      ' per seguire la distribuzione e l’evoluzione delle piogge previste.', model + ' precipitazioni');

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

  SEO_PAGES['/info/articoli/giardinaggio/' + plant.slug] = mcSeoPage(plant.name + ' - Coltivazione e Cura della Pianta', 'Scopri la coltivazione ' + plant.complement +
      ', le caratteristiche della pianta e le principali cure per gestirla nel frutteto.', plant.name);

});

// MC_SEO_WEBCAM_V35_BEGIN
// Canonical, Open Graph e JSON-LD vengono gestiti dal SEOService esistente.
Object.assign(SEO_PAGES, {
  "/webcam/montagna/tutte": mcSeoPage("Webcam Italia Live – Webcam Meteo in Diretta", "Guarda le webcam in Italia: Alpi, Appennini, coste e isole. Consulta immagini meteo aggiornate e cerca le postazioni per località e quota.", "Webcam Italia"),
  "/webcam/montagna/tutte-nord": mcSeoPage("Webcam Nord Italia Live – Alpi, Dolomiti e Neve", "Webcam del Nord Italia in diretta: Alpi, Dolomiti e località montane. Controlla neve, visibilità e condizioni meteo nelle immagini disponibili.", "Webcam Nord Italia"),
  "/webcam/montagna/tutte-centro": mcSeoPage("Webcam Centro Italia Live – Appennino e Meteo", "Webcam del Centro Italia: Lazio, Abruzzo, Molise, Umbria, Marche e Toscana. Segui le condizioni meteo e la neve lungo l’Appennino centrale.", "Webcam Centro Italia"),
  "/webcam/montagna/tutte-sud": mcSeoPage("Webcam Sud Italia Live – Montagna e Meteo", "Webcam del Sud Italia in diretta: Campania, Calabria, Puglia e Basilicata. Esplora l’Appennino meridionale e le località disponibili.", "Webcam Sud Italia"),
  "/webcam/montagna/tutte-isole": mcSeoPage("Webcam Sicilia e Sardegna Live – Mare e Montagna", "Webcam di Sicilia e Sardegna: Etna, rilievi, coste e altre località delle isole. Consulta immagini aggiornate per osservare meteo e visibilità.", "Webcam Sicilia e Sardegna"),
  "/webcam/montagna/valle-daosta": mcSeoPage("Webcam Valle d’Aosta Live – Alpi, Montagna e Neve", "Webcam della Valle d’Aosta in diretta: Monte Bianco, Cervino e valli alpine. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Valle d’Aosta"),
  "/webcam/montagna/piemonte": mcSeoPage("Webcam Piemonte Live – Alpi, Montagna e Neve", "Webcam del Piemonte in diretta: Alpi piemontesi, vallate e località sciistiche. Osserva i panorami e segui le condizioni meteo con le immagini delle webcam.", "Webcam Piemonte"),
  "/webcam/montagna/lombardia": mcSeoPage("Webcam Lombardia Live – Alpi, Neve e Laghi", "Webcam della Lombardia in diretta: Valtellina, Alpi lombarde e laghi. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Lombardia"),
  "/webcam/montagna/trentino-alto-adige": mcSeoPage("Webcam Trentino-Alto Adige Live – Dolomiti e Neve", "Webcam del Trentino-Alto Adige in diretta: Dolomiti, valli alpine e comprensori sciistici. Controlla neve, visibilità e meteo dalle immagini.", "Webcam Trentino-Alto Adige"),
  "/webcam/montagna/veneto": mcSeoPage("Webcam Veneto Live – Dolomiti, Montagna e Neve", "Webcam del Veneto in diretta: Dolomiti venete, Prealpi e pianura. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Veneto"),
  "/webcam/montagna/friuli-venezia-giulia": mcSeoPage("Webcam Friuli-Venezia Giulia Live – Alpi e Neve", "Webcam del Friuli-Venezia Giulia in diretta: Alpi Carniche, Giulie e località regionali. Controlla neve, visibilità e condizioni meteo.", "Webcam Friuli-Venezia Giulia"),
  "/webcam/montagna/liguria": mcSeoPage("Webcam Liguria Live – Mare, Riviera e Montagna", "Webcam della Liguria in diretta: Alpi Liguri, Appennino e costa. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Liguria"),
  "/webcam/montagna/emilia-romagna": mcSeoPage("Webcam Emilia-Romagna Live – Appennino e Meteo", "Webcam dell’Emilia-Romagna in diretta: Appennino emiliano-romagnolo e pianura. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Emilia-Romagna"),
  "/webcam/montagna/lazio": mcSeoPage("Webcam Lazio Live – Appennino, Montagna e Neve", "Webcam del Lazio in diretta: Appennino laziale e località montane. Osserva i panorami e segui le condizioni meteo con le immagini delle webcam.", "Webcam Lazio"),
  "/webcam/montagna/abruzzo": mcSeoPage("Webcam Abruzzo Live – Gran Sasso, Montagna e Neve", "Webcam dell’Abruzzo in diretta: Gran Sasso, Majella e montagne abruzzesi. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Abruzzo"),
  "/webcam/montagna/molise": mcSeoPage("Webcam Molise Live – Matese, Montagna e Neve", "Webcam del Molise in diretta: Matese, Mainarde e Alto Molise. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Molise"),
  "/webcam/montagna/umbria": mcSeoPage("Webcam Umbria Live – Appennino, Montagna e Meteo", "Webcam dell’Umbria in diretta: Appennino umbro e località collinari. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Umbria"),
  "/webcam/montagna/marche": mcSeoPage("Webcam Marche Live – Sibillini, Montagna e Mare", "Webcam delle Marche in diretta: Sibillini, Appennino marchigiano e costa. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Marche"),
  "/webcam/montagna/toscana": mcSeoPage("Webcam Toscana Live – Appennino, Apuane e Montagna", "Webcam della Toscana in diretta: Appennino toscano, Apuane e località regionali. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Toscana"),
  "/webcam/montagna/campania": mcSeoPage("Webcam Campania Live – Montagna, Mare e Meteo", "Webcam della Campania in diretta: Appennino campano e località costiere. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Campania"),
  "/webcam/montagna/calabria": mcSeoPage("Webcam Calabria Live – Sila, Montagna e Mare", "Webcam della Calabria in diretta: Sila, Pollino, Aspromonte e coste. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Calabria"),
  "/webcam/montagna/puglia": mcSeoPage("Webcam Puglia Live – Gargano, Montagna e Meteo", "Webcam della Puglia in diretta: Gargano, Murge e località pugliesi. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Puglia"),
  "/webcam/montagna/basilicata": mcSeoPage("Webcam Basilicata Live – Pollino, Montagna e Meteo", "Webcam della Basilicata in diretta: Pollino, Appennino lucano e borghi. Osserva i panorami e segui le condizioni meteo con le immagini delle webcam.", "Webcam Basilicata"),
  "/webcam/montagna/sardegna": mcSeoPage("Webcam Sardegna Live – Montagna, Gennargentu e Meteo", "Webcam della Sardegna in diretta: Gennargentu, montagne e località sarde. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Sardegna"),
  "/webcam/montagna/sicilia": mcSeoPage("Webcam Sicilia Live – Etna, Montagna e Meteo", "Webcam della Sicilia in diretta: Etna, Madonie, Nebrodi e località siciliane. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Sicilia"),
  "/webcam/limitrofe": mcSeoPage("Webcam Ciociaria Live – Valle di Comino e Frosinone", "Guarda le webcam della Valle di Comino, di Campoli Appennino e delle località limitrofe di Frosinone. Segui meteo, neve e panorami.", "Webcam Valle di Comino e Frosinone")
});
delete SEO_PAGES["/webcam/montagna/nord-est"];
delete SEO_PAGES["/webcam/montagna/nord-ovest"];
// MC_SEO_WEBCAM_V35_END

// MC_SEO_CANONICAL_V351
const MC_LEGACY_SEO_V351 = new Set<string>(['/', '/info/articoli/giardinaggio/pesche', '/info/articoli/giardinaggio/ulivi', '/info/articoli/meteo/nocciolo', '/qualita-aria', '/webcam/montagna/nord-est', '/webcam/montagna/nord-italia', '/webcam/montagna/nord-ovest']);
export const SEO_PUBLIC_ROUTES = Object.keys(SEO_PAGES)
  .filter(path => !MC_LEGACY_SEO_V351.has(path.replace(/\/$/, '') || '/'))
  .filter(path =>
    SEO_PAGES[path].index !== false &&
    path !== '/cumulus-site' &&
    path !== '/info/articoli' &&
    path !== '/satellite/estero'
  );
