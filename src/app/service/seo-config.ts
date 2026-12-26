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

// MC_SEO_CONFIG_V655: final metadata catalog; no obsolete intermediate entries.
// Route key order and exported values are identical to the previous configuration.
function mcRegionalStation(region: string, complement: string): SeoPageConfig {
  return mcSeoPage('Stazioni Meteo ' + region + ' – Temperature e Dati Live',
    'Segui le stazioni meteorologiche ' + complement + ' in tempo reale: temperature, precipitazioni, umidità e vento. Consulta le osservazioni e le mappe regionali.',
    'Stazioni meteo ' + region);
}

export const SEO_PAGES: {[path: string]: SeoPageConfig} = {
  "/mappa-meteo/radar": {"title":"Radar Meteo Italia Live 3D – Precipitazioni in Tempo Reale","description":"Radar precipitazioni Italia in tempo reale: intensità della pioggia, cumulate, riflettività e animazioni. Esplora la mappa 3D con webcam e stazioni meteo.","breadcrumb":"Radar precipitazioni Italia","index":true},
  "/mappa-meteo/interpolate": mcSeoPage("Mappe Meteo Interpolate Italia – Temperature, Pioggia e Vento", "Mappe interpolate in Italia: temperature, minime, massime, pioggia, vento, raffiche, umidità e pressione. Stime IDW da osservazioni, non previsioni.", "Mappe meteo interpolate in Italia"),
  "/mappa-meteo/temperature": mcSeoPage("Mappa Temperature Italia Oggi – Dati in Tempo Reale", "Consulta le temperature osservate dalle stazioni meteo italiane, confronta le zone più fredde e calde e consulta gli ultimi dati disponibili.", "Temperature attuali in Italia"),
  "/mappa-meteo/minime": mcSeoPage("Temperature Minime Oggi in Italia – Mappa Live", "Scopri le temperature minime giornaliere in Italia, le località più fredde e le possibili gelate attraverso le osservazioni delle stazioni meteo.", "Temperature minime oggi in Italia"),
  "/mappa-meteo/massime": mcSeoPage("Temperature Massime Oggi in Italia – Mappa Live", "Consulta la mappa delle temperature massime giornaliere in Italia e confronta le località più calde con i dati delle stazioni meteorologiche.", "Temperature massime oggi in Italia"),
  "/mappa-meteo/pioggia": mcSeoPage("Mappa Pioggia Italia Oggi – Accumuli in Tempo Reale", "Mappa degli accumuli di pioggia giornalieri in Italia: confronta le precipitazioni in millimetri e le stazioni con i maggiori quantitativi.", "Accumuli di pioggia oggi in Italia"),
  "/mappa-meteo/vento": mcSeoPage("Mappa Vento Italia – Velocità in Tempo Reale", "Consulta la velocità del vento osservata dalle stazioni meteo italiane e confronta le località più ventose sulla mappa interattiva.", "Vento in tempo reale in Italia"),
  "/mappa-meteo/raffiche": mcSeoPage("Raffiche di Vento Oggi in Italia – Mappa Live", "Mappa delle raffiche massime giornaliere in Italia: osserva i picchi di vento in km/h e confronta le stazioni con le raffiche più intense.", "Raffiche di vento oggi in Italia"),
  "/mappa-meteo/umidita": mcSeoPage("Mappa Umidità Italia in Tempo Reale", "Confronta l’umidità relativa dell’aria in Italia con le osservazioni delle stazioni meteo e individua le aree più secche e più umide.", "Umidità relativa in Italia"),
  "/mappa-meteo/pressione": mcSeoPage("Mappa Pressione Atmosferica Italia in Tempo Reale", "Consulta la pressione atmosferica delle stazioni meteo italiane in hPa, con mappa interattiva e confronto degli ultimi valori disponibili.", "Pressione atmosferica in Italia"),
  "/geoexplorer": {"title":"Rete Meteo Live 3D – Webcam e stazioni meteo | Meteo Campoli","description":"Esplora la rete meteorologica italiana con webcam e stazioni meteo sulla mappa interattiva 3D.","breadcrumb":"Rete Meteo Live 3D","index":false},
  "/dati-attuali": mcSeoPage("Meteo Campoli Appennino – Webcam, Meteo Live e Previsioni", "Meteo Campoli Appennino: temperature, pioggia, vento e webcam in tempo reale. Consulta previsioni, radar e radiosondaggi per il meteo locale e nazionale.", "Meteo Campoli"),
  "/dati-attuali/stazione-prato": mcSeoPage("Stazione Meteo Campoli Prato 586 m – Dati Live", "Consulta i dati della stazione meteo di località Prato a 586 m: temperature, precipitazioni, vento e condizioni atmosferiche in tempo reale.", "Stazione Prato"),
  "/dati-attuali/cicerone": mcSeoPage("Stazione Meteo Cicerone – Campoli Appennino Live", "Dati della stazione meteorologica Cicerone a Campoli Appennino: temperatura, umidità, vento, pioggia e grafici delle ultime 24 ore.", "Stazione Cicerone"),
  "/dati-attuali/san-pancrazio": mcSeoPage("Stazione Meteo San Pancrazio – Campoli Appennino Live", "Dati della stazione meteo San Pancrazio a Campoli Appennino: temperatura, precipitazioni, umidità, vento e grafici delle ultime 24 ore.", "Stazione San Pancrazio"),
  "/dati-attuali/radio-sondaggi": mcSeoPage("Radiosondaggi Italia – Zero Termico, 850 e 500 hPa", "Radiosondaggi italiani aggiornati: temperature a 850 e 500 hPa, quote geopotenziali e altezza dello zero termico per seguire l’atmosfera in quota.", "Radiosondaggi"),
  "/dati-attuali/incendi": mcSeoPage("Mappa Incendi Live – Incendi e Hotspot da Satellite", "Segui gli incendi e i punti caldi rilevati dai satelliti con le mappe di monitoraggio e la distribuzione geografica degli hotspot.", "Monitoraggio incendi"),
  "/dati-attuali/qualita-aria": mcSeoPage("Qualità dell’Aria – Mappe e Inquinamento Atmosferico", "Consulta le mappe della qualità dell’aria e i dati disponibili sui principali inquinanti per monitorare l’inquinamento atmosferico.", "Qualità dell’aria"),
  "/riepilogo": mcSeoPage("Storico Meteo Campoli Appennino – Via Treo, Temperature e Pioggia", "Consulta l’archivio della stazione Via Treo: riepiloghi giornalieri e annuali, temperature e precipitazioni. Confronta le altre stazioni di Campoli.", "Archivio meteorologico"),
  "/riepilogo/stazione-prato": mcSeoPage("Storico Meteo Campoli Prato – Temperature e Pioggia", "Esplora l’archivio della stazione meteo di località Prato: temperature, precipitazioni e statistiche delle osservazioni nel tempo.", "Archivio stazione Prato"),
  "/riepilogo/stazione-cicerone": mcSeoPage("Storico Meteo Cicerone – Campoli, Dati e Statistiche", "Consulta l’archivio delle osservazioni meteorologiche della stazione Cicerone di Campoli, con dati storici e statistiche locali.", "Archivio stazione Cicerone"),
  "/riepilogo/stazione-san-pancrazio": mcSeoPage("Storico Meteo San Pancrazio – Campoli, Dati e Record", "Esplora lo storico della stazione San Pancrazio di Campoli: osservazioni meteorologiche, temperature e dati climatici locali.", "Archivio San Pancrazio"),
  "/riepilogo/temperature-mare": mcSeoPage("Temperature del Mare Italia – Mappe e Anomalie", "Consulta le mappe delle temperature superficiali del mare e segui le anomalie marine e l’evoluzione termica dei mari italiani.", "Temperature del mare"),
  "/riepilogo/anomalie": mcSeoPage("Anomalie Climatiche - Temperature e Precipitazioni", "Confronta temperature e precipitazioni con le medie climatiche attraverso mappe delle anomalie e degli scostamenti dai valori normali.", "Anomalie climatiche"),
  "/riepilogo/neve-montagna": mcSeoPage("Neve in Montagna – Mappe e Monitoraggio Innevamento", "Segui le condizioni di innevamento in montagna con mappe e informazioni disponibili per il monitoraggio della neve e del territorio.", "Neve in montagna"),
  "/stazioni-meteo/generale": mcSeoPage("Stazioni Meteo Italia – Temperature e Dati Live", "Consulta le stazioni meteo in Italia: temperature in tempo reale, precipitazioni, vento e umidità. Segui le osservazioni meteorologiche sul territorio.", "Stazioni meteo Italia"),
  "/stazioni-meteo/rete-meteo": mcSeoPage("Reti Meteo Italia – Stazioni e Dati in Tempo Reale", "Esplora le reti meteorologiche italiane, le mappe e i dati delle stazioni meteo. Confronta le osservazioni disponibili per monitorare il tempo.", "Reti meteorologiche"),
  "/stazioni-meteo/monitoraggio-mare": mcSeoPage("Meteo Mare Adriatico – Boe, Onde, Maree e Vento", "Consulta boe marine, mareografi e stazioni costiere dell’Adriatico: onde, livello del mare, vento, temperatura dell’acqua e grafici storici disponibili.", "Monitoraggio mare"),
  "/webcam/immagini": mcSeoPage("Campoli Appennino – Foto, Neve e Panorami", "Galleria fotografica di Campoli Appennino: dolina, neve, panorami degli Appennini e immagini del canyon del Lacerno.", "Immagini di Campoli"),
  "/webcam/limitrofe": mcSeoPage("Webcam Ciociaria Live – Valle di Comino e Frosinone", "Guarda le webcam della Valle di Comino, di Campoli Appennino e delle località limitrofe di Frosinone. Segui meteo, neve e panorami.", "Webcam Valle di Comino e Frosinone"),
  "/mappa-meteo/webcam": {"title":"Mappa Webcam Italia Live 3D – Webcam in Diretta","description":"Esplora la mappa interattiva 3D delle webcam in diretta in Italia. Scopri le condizioni meteo live di montagne, città, località turistiche, coste e Appennini.","breadcrumb":"Mappa Webcam Live 3D","index":true},
  "/mappa-meteo/stazioni": {"title":"Mappa Meteo Italia Live 3D – Stazioni in Tempo Reale","description":"Esplora la mappa meteo interattiva 3D dell’Italia. Migliaia di stazioni meteorologiche con temperature, precipitazioni, vento, umidità e pressione in tempo reale.","breadcrumb":"Mappa Meteo Live 3D","index":true},
  "/satellite/generale": mcSeoPage("Satellite Meteo Live – Meteosat, Radar e Mappe Meteo", "Panoramica di immagini Meteosat, satellite infrarosso, fulminazioni, radar e carte sinottiche. Consulta le sezioni dedicate a Italia, Europa e mondo.", "Radar e satellite"),
  "/satellite/italia": mcSeoPage("Satellite Meteo Italia Live – Immagini e Animazioni Meteosat", "Segui la nuvolosità in Italia con immagini e animazioni Meteosat. Confronta radar delle piogge, fulmini, accumuli giornalieri e temperature osservate.", "Radar Italia"),
  "/satellite/nord-italia": mcSeoPage("Satellite Meteo Nord Italia – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia del Nord Italia. Segui precipitazioni, temporali, fulmini e condizioni atmosferiche con immagini aggiornate.", "Radar Nord Italia"),
  "/satellite/centro-italia": mcSeoPage("Satellite Meteo Centro Italia – Nuvole, Radar e Fulmini", "Immagini Meteosat e animazioni del Centro Italia: osserva nuvolosità, radar, fulmini e piogge cumulate su Lazio, Toscana, Umbria, Marche e Abruzzo.", "Radar Centro Italia"),
  "/satellite/sud-italia": mcSeoPage("Satellite Meteo Sud Italia – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia del Sud Italia. Immagini aggiornate di nuvolosità, precipitazioni, fulmini e temporali.", "Radar Sud Italia"),
  "/satellite/sardegna": mcSeoPage("Satellite Meteo Sardegna Live – Radar Pioggia e Fulmini", "Satellite meteo e radar pioggia della Sardegna. Segui nuvolosità, precipitazioni, fulmini e temporali con immagini aggiornate.", "Radar Sardegna"),
  "/satellite/sicilia": mcSeoPage("Radar Meteo Sicilia Live – Pioggia e Temporali", "Segui piogge, temporali e nuvolosità in Sicilia con radar delle precipitazioni e immagini satellitari per monitorare il meteo.", "Radar Sicilia"),
  "/satellite/estero": mcSeoPage("Radar Meteo Estero - Satellite e Precipitazioni", "Esplora le immagini satellitari e i radar meteorologici delle aree estere per seguire le precipitazioni e l’evoluzione atmosferica.", "Radar estero"),
  "/satellite/europa": mcSeoPage("Radar Meteo Europa Live – Satellite e Temporali", "Consulta radar e immagini satellitari dell’Europa per seguire precipitazioni, temporali, nuvolosità e movimento delle perturbazioni.", "Radar Europa"),
  "/satellite/mondo": mcSeoPage("Satellite Meteo Mondo Live – Immagini della Terra", "Osserva la situazione meteorologica globale con immagini satellitari della Terra e mappe atmosferiche delle principali aree geografiche.", "Satellite mondo"),
  "/previsioni": mcSeoPage("Previsioni Meteo Italia – Modelli GFS, ECMWF e GEM", "Confronta le previsioni dei modelli GFS, ECMWF e GEM con mappe di geopotenziale a 500 hPa, temperature a 850 hPa e precipitazioni.", "Previsioni meteo"),
  "/previsioni/bollettino-meteo": mcSeoPage("Bollettino Meteo – Previsioni e Situazione Atmosferica", "Consulta il bollettino meteo e le informazioni sull’evoluzione delle condizioni atmosferiche per seguire le previsioni meteorologiche.", "Bollettino meteo"),
  "/previsioni/indici-climatici": mcSeoPage("Indici Climatici e Teleconnessioni - Monitoraggio Meteo", "Segui gli indici climatici e le teleconnessioni atmosferiche per approfondire la circolazione generale e l’evoluzione del meteo.", "Indici climatici"),
  "/terremoti/italia": mcSeoPage("Terremoti Italia Oggi – Mappa e Catalogo INGV", "Consulta il catalogo sismico INGV per l’Italia e le aree limitrofe: cerca gli eventi per periodo e magnitudo e osserva epicentri e profondità.", "Terremoti Italia"),
  "/terremoti/mondo": mcSeoPage("Terremoti nel Mondo Oggi – Ultime Scosse e Mappa", "Consulta gli ultimi terremoti nel mondo con magnitudo, profondità, epicentri e distribuzione geografica degli eventi sismici rilevati.", "Terremoti mondo"),
  "/terremoti/informazioni": mcSeoPage("Terremoti: Ipocentro, Epicentro, Magnitudo e Intensità", "Guida ai terremoti: origine e onde sismiche, differenza tra ipocentro ed epicentro, magnitudo, intensità e pericolosità sismica.", "Informazioni sismiche"),
  "/info/curiosita": mcSeoPage("Curiosità Meteo e Fenomeni Atmosferici", "Esplora curiosità meteorologiche, fenomeni atmosferici, eventi di caldo e approfondimenti sul clima nel sito Meteo Campoli.", "Curiosità"),
  "/info/contatti": mcSeoPage("Contatti Meteo Campoli – Domande e Segnalazioni", "Contatta Meteo Campoli attraverso il modulo per domande, suggerimenti, segnalazioni di dati meteo, webcam o problemi del sito.", "Contatti"),
  "/info/effemeridi": mcSeoPage("Alba e Tramonto Campoli Appennino – Effemeridi Solari", "Consulta gli orari locali di alba e tramonto a Campoli Appennino, la durata del giorno, il crepuscolo civile e il calendario solare.", "Alba e tramonto"),
  "/info/articoli": mcSeoPage("Articoli Meteo, Clima e Giardinaggio | Meteo Campoli", "Esplora gli articoli di Meteo Campoli sulla meteorologia, il clima, i fenomeni atmosferici e la coltivazione delle piante da frutto.", "Articoli"),
  "/info/articoli/meteo": mcSeoPage("Articoli di Meteorologia - Atmosfera, Clima e Meteo", "Approfondisci atmosfera, venti, vortice polare, stratwarming e inquinamento con gli articoli di meteorologia di Meteo Campoli.", "Articoli meteo"),
  "/info/articoli/giardinaggio": mcSeoPage("Giardinaggio e Frutteto - Coltivazione e Piante", "Scopri gli articoli sul frutteto: coltivazione di ulivo, vite, pesco, nocciolo e albicocco e principali cure delle piante da frutto.", "Giardinaggio"),
  "/info/curiosita/ondata-caldo-2017": mcSeoPage("Ondata di Caldo Agosto 2017 – Temperature Massime Centro Italia", "Raccolta delle temperature massime dell’ondata di caldo 2017 in Abruzzo, Lazio, Umbria, Marche, Molise e Toscana, con località, date e quote.", "Ondata di caldo 2017"),
  "/info/articoli/meteo/inquinamento-rimedi": mcSeoPage("Inquinamento Atmosferico - Cause, Effetti e Rimedi", "Scopri le cause dell’inquinamento atmosferico, gli effetti sull’ambiente e le possibili misure per ridurre gli inquinanti dell’aria.", "Inquinamento atmosferico"),
  "/info/articoli/meteo/rosa-venti": mcSeoPage("Rosa dei Venti - Nomi, Direzioni e Significato", "Scopri come leggere la rosa dei venti, riconoscere le direzioni cardinali e conoscere i nomi e il significato dei venti in meteorologia.", "Rosa dei venti"),
  "/info/articoli/meteo/stratwarming": mcSeoPage("Stratwarming (SSW) – Vortice Polare e Meteo in Italia", "Che cos’è il riscaldamento stratosferico improvviso, come si modifica il vortice polare e perché gli effetti sul meteo in Italia non sono automatici.", "Stratwarming"),
  "/info/articoli/meteo/atmosfera": mcSeoPage("Atmosfera Terrestre – Strati, Composizione e Meteo", "Scopri troposfera, stratosfera e gli altri strati atmosferici. Come pressione, radiosondaggi e carte in quota aiutano a interpretare il meteo.", "Atmosfera terrestre"),
  "/info/articoli/meteo/vortice-polare": mcSeoPage("Vortice Polare – Corrente a Getto, AO e NAO", "Scopri il vortice polare stratosferico, la corrente a getto e come interpretare AO, NAO e carte in quota per il meteo invernale in Italia.", "Vortice polare"),
  "/cumulus-site": mcSeoPage("Stazione Meteo Campoli - Dashboard Cumulus", "Consulta la dashboard Cumulus della stazione di Meteo Campoli e le osservazioni meteorologiche disponibili per il monitoraggio locale.", "Dashboard Cumulus"),
  "/stazioni-meteo/lazio": mcRegionalStation("Lazio", "del Lazio"),
  "/webcam/montagna/lazio": mcSeoPage("Webcam Lazio Live – Appennino, Montagna e Neve", "Webcam del Lazio in diretta: Appennino laziale e località montane. Osserva i panorami e segui le condizioni meteo con le immagini delle webcam.", "Webcam Lazio"),
  "/stazioni-meteo/abruzzo": mcRegionalStation("Abruzzo", "dell’Abruzzo"),
  "/webcam/montagna/abruzzo": mcSeoPage("Webcam Abruzzo Live – Gran Sasso, Montagna e Neve", "Webcam dell’Abruzzo in diretta: Gran Sasso, Majella e montagne abruzzesi. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Abruzzo"),
  "/stazioni-meteo/molise": mcRegionalStation("Molise", "del Molise"),
  "/webcam/montagna/molise": mcSeoPage("Webcam Molise Live – Matese, Montagna e Neve", "Webcam del Molise in diretta: Matese, Mainarde e Alto Molise. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Molise"),
  "/stazioni-meteo/umbria": mcRegionalStation("Umbria", "dell’Umbria"),
  "/webcam/montagna/umbria": mcSeoPage("Webcam Umbria Live – Appennino, Montagna e Meteo", "Webcam dell’Umbria in diretta: Appennino umbro e località collinari. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Umbria"),
  "/stazioni-meteo/marche": mcRegionalStation("Marche", "delle Marche"),
  "/webcam/montagna/marche": mcSeoPage("Webcam Marche Live – Sibillini, Appennino e Costa", "Esplora le webcam delle Marche per località e provincia: immagini di montagne, borghi e costa. Confronta visibilità e neve, con timelapse dove disponibili.", "Webcam Marche"),
  "/stazioni-meteo/toscana": mcRegionalStation("Toscana", "della Toscana"),
  "/webcam/montagna/toscana": mcSeoPage("Webcam Toscana Live – Appennino, Apuane e Montagna", "Webcam della Toscana in diretta: Appennino toscano, Apuane e località regionali. Controlla neve, visibilità e condizioni meteo dalle immagini aggiornate.", "Webcam Toscana"),
  "/stazioni-meteo/nord-est": mcSeoPage("Stazioni Meteo Nord-Est – Veneto, Trentino e Friuli", "Dati delle stazioni meteo di Veneto, Trentino-Alto Adige e Friuli-Venezia Giulia. Cerca per località e filtra per regione, provincia, rete e aggiornamento.", "Stazioni meteo Nord Est Italia"),
  "/stazioni-meteo/nord-ovest": mcSeoPage("Stazioni Meteo Nord-Ovest Italia – Temperature e Dati Live", "Stazioni meteorologiche del Nord-Ovest Italia: temperature, pioggia, vento e umidità in tempo reale. Consulta i dati osservati e le mappe.", "Stazioni meteo Nord Ovest Italia"),
  "/stazioni-meteo/emilia-romagna": mcSeoPage("Stazioni Meteo Emilia-Romagna – Dati Live per Provincia", "Consulta le osservazioni delle stazioni meteo in Emilia-Romagna: temperature, pioggia e vento. Filtra per provincia, località e rete meteorologica.", "Stazioni meteo Emilia-Romagna"),
  "/webcam/montagna/emilia-romagna": mcSeoPage("Webcam Emilia-Romagna Live – Appennino e Meteo", "Webcam dell’Emilia-Romagna in diretta: Appennino emiliano-romagnolo e pianura. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Emilia-Romagna"),
  "/stazioni-meteo/campania": mcRegionalStation("Campania", "della Campania"),
  "/webcam/montagna/campania": mcSeoPage("Webcam Campania Live – Montagna, Mare e Meteo", "Webcam della Campania in diretta: Appennino campano e località costiere. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Campania"),
  "/stazioni-meteo/calabria": mcRegionalStation("Calabria", "della Calabria"),
  "/webcam/montagna/calabria": mcSeoPage("Webcam Calabria Live – Sila, Montagna e Mare", "Webcam della Calabria in diretta: Sila, Pollino, Aspromonte e coste. Consulta le immagini aggiornate e cerca le webcam per località e quota.", "Webcam Calabria"),
  "/stazioni-meteo/puglia": mcRegionalStation("Puglia", "della Puglia"),
  "/webcam/montagna/puglia": mcSeoPage("Webcam Puglia Live – Gargano, Murge, Salento e Mare", "Consulta le webcam della Puglia per osservare meteo e visibilità nelle località disponibili. Cerca per provincia, località o quota e guarda i timelapse disponibili.", "Webcam Puglia"),
  "/stazioni-meteo/basilicata": mcSeoPage("Stazioni Meteo Basilicata – Potenza e Matera", "Consulta temperature, pioggia e altre osservazioni in Basilicata. Cerca le stazioni di Potenza e Matera per comune, provincia e rete meteorologica.", "Stazioni meteo Basilicata"),
  "/webcam/montagna/basilicata": mcSeoPage("Webcam Basilicata Live – Potenza, Matera e Montagna", "Consulta le webcam della Basilicata e osserva le condizioni meteo nelle località disponibili del Pollino e dell’Appennino lucano. Cerca per provincia e quota.", "Webcam Basilicata"),
  "/stazioni-meteo/sardegna": mcRegionalStation("Sardegna", "della Sardegna"),
  "/webcam/montagna/sardegna": mcSeoPage("Webcam Sardegna Live – Montagna, Gennargentu e Meteo", "Webcam della Sardegna in diretta: Gennargentu, montagne e località sarde. Segui il meteo e la visibilità nelle località disponibili, con filtri per quota.", "Webcam Sardegna"),
  "/stazioni-meteo/sicilia": mcSeoPage("Stazioni Meteo Sicilia – Temperature, Pioggia e Dati Live", "Consulta le osservazioni delle stazioni meteo siciliane, dalle coste alle zone interne. Filtra per provincia, località, rete e aggiornamento.", "Stazioni meteo Sicilia"),
  "/webcam/montagna/sicilia": mcSeoPage("Webcam Sicilia Live – Etna, Montagna e Meteo", "Webcam della Sicilia in diretta: Etna, Madonie, Nebrodi e località siciliane. Controlla le condizioni atmosferiche attraverso le immagini delle webcam.", "Webcam Sicilia"),
  "/previsioni/lamma": mcSeoPage("LAMMA – Modelli meteo ad alta risoluzione", "Confronta le previsioni WRF IFS, MOLOCH GFS e MOLOCH IFS: precipitazioni a tre ore, temperatura a 850 hPa e raffiche di vento.", "LAMMA"),
  "/previsioni/lamma/wrf-ifs": mcSeoPage("LAMMA WRF IFS – Mappe e previsioni meteo", "Consulta le carte del modello LAMMA WRF IFS: animazioni delle precipitazioni a tre ore e confronto con temperatura a 850 hPa e raffiche di vento.", "WRF IFS"),
  "/previsioni/lamma/moloch-gfs": mcSeoPage("LAMMA MOLOCH GFS – Mappe e previsioni meteo", "Consulta le carte del modello LAMMA MOLOCH GFS: animazioni delle precipitazioni a tre ore e confronto con temperatura a 850 hPa e raffiche di vento.", "MOLOCH GFS"),
  "/previsioni/lamma/moloch-ifs": mcSeoPage("LAMMA MOLOCH IFS – Mappe e previsioni meteo", "Consulta le carte del modello LAMMA MOLOCH IFS: animazioni delle precipitazioni a tre ore e confronto con temperatura a 850 hPa e raffiche di vento.", "MOLOCH IFS"),
  "/previsioni/gfs/500Hpa": mcSeoPage("GFS 500 hPa – Geopotenziali e carte sinottiche", "Carte GFS a 500 hPa per seguire onde atmosferiche, saccature e promontori nelle diverse scadenze previsionali.", "GFS 500 hPa"),
  "/previsioni/gfs/850Hpa": mcSeoPage("GFS 850 hPa – Temperature in quota e isoterme", "Mappe GFS delle temperature a 850 hPa: segui ingressi freddi, rimonte calde e variazioni termiche previste.", "GFS 850 hPa"),
  "/previsioni/gfs/precipitazioni": mcSeoPage("GFS – Previsioni pioggia e mappe degli accumuli", "Carte GFS delle precipitazioni previste: segui l’evoluzione delle aree piovose e confronta gli accumuli tra scadenze.", "GFS precipitazioni"),
  "/previsioni/ecmwf/500Hpa": mcSeoPage("ECMWF 500 hPa – Geopotenziale e circolazione europea", "Mappe ECMWF a 500 hPa: segui saccature, dorsali e configurazioni della circolazione atmosferica sull’Europa.", "ECMWF 500 hPa"),
  "/previsioni/ecmwf/850Hpa": mcSeoPage("ECMWF 850 hPa – Temperature e masse d’aria", "Carte termiche ECMWF a 850 hPa per valutare avvezioni fredde e calde e l’evoluzione delle masse d’aria.", "ECMWF 850 hPa"),
  "/previsioni/ecmwf/precipitazioni": mcSeoPage("ECMWF – Previsioni precipitazioni e accumuli di pioggia", "Mappe delle precipitazioni ECMWF: confronta distribuzione delle piogge, intervalli di accumulo e scenari sul Mediterraneo.", "ECMWF precipitazioni"),
  "/previsioni/gem/500Hpa": mcSeoPage("GEM 500 hPa – Carte geopotenziali del modello canadese", "Confronta le carte GEM a 500 hPa con GFS ed ECMWF per valutare la posizione di saccature e promontori.", "GEM 500 hPa"),
  "/previsioni/gem/850Hpa": mcSeoPage("GEM 850 hPa – Carte termiche del modello canadese", "Temperature GEM a 850 hPa: confronta le isoterme e l’estensione delle masse d’aria con gli altri modelli globali.", "GEM 850 hPa"),
  "/previsioni/gem/precipitazioni": mcSeoPage("GEM – Mappe di pioggia e precipitazioni previste", "Precipitazioni del modello canadese GEM: confronta le aree piovose e gli accumuli previsti con GFS ed ECMWF.", "GEM precipitazioni"),
  "/info/articoli/giardinaggio/ulivo": mcSeoPage("Ulivo - Coltivazione e Cura della Pianta", "Scopri la coltivazione dell’ulivo, le caratteristiche della pianta e le principali cure per gestirla nel frutteto.", "Ulivo"),
  "/info/articoli/giardinaggio/vite": mcSeoPage("Vite - Coltivazione e Cura della Pianta", "Scopri la coltivazione della vite, le caratteristiche della pianta e le principali cure per gestirla nel frutteto.", "Vite"),
  "/info/articoli/giardinaggio/pesco": mcSeoPage("Pesco - Coltivazione e Cura della Pianta", "Scopri la coltivazione del pesco, le caratteristiche della pianta e le principali cure per gestirla nel frutteto.", "Pesco"),
  "/info/articoli/giardinaggio/nocciolo": mcSeoPage("Nocciolo - Coltivazione e Cura della Pianta", "Scopri la coltivazione del nocciolo, le caratteristiche della pianta e le principali cure per gestirla nel frutteto.", "Nocciolo"),
  "/info/articoli/giardinaggio/albicocco": mcSeoPage("Albicocco – Coltivazione, Potatura e Gelate", "Come coltivare l’albicocco: posizione, irrigazione, potatura e gelate primaverili. Usa i dati meteo locali per seguire fioritura e periodi asciutti.", "Albicocco"),
  "/webcam/montagna/tutte": mcSeoPage("Webcam Italia Live – Webcam Meteo in Diretta", "Guarda le webcam in Italia: Alpi, Appennini, coste e isole. Consulta immagini meteo aggiornate e cerca le postazioni per località e quota.", "Webcam Italia"),
  "/webcam/montagna/tutte-nord": mcSeoPage("Webcam Nord Italia Live – Alpi, Dolomiti e Pianura", "Consulta le webcam del Nord Italia dalle Alpi alla pianura padana. Filtra le immagini per regione e provincia, ordina per altitudine e scegli i timelapse disponibili.", "Webcam Nord Italia"),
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
};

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
