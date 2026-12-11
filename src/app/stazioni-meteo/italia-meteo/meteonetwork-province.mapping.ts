
import {
  COMUNI_PER_REGIONE
} from './comuni-italia.generated';

/**
 * Meteo Campoli - Provincia delle stazioni MeteoNetwork
 *
 * Ricerca il comune nell'anagrafica nazionale.
 * Gestisce anche denominazioni storiche, varianti
 * linguistiche e comuni accorpati.
 */

function normalizza(
  valore: string | null | undefined
): string {
  return String(valore || '')
    .trim()
    .toLocaleLowerCase('it-IT')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[^a-z0-9]/g, '');
}

const REGIONI_EQUIVALENTI:
  Readonly<Record<string, readonly string[]>> = {
  trentinoaltoadige: [
    'Trentino-Alto Adige',
    'Trentino-Alto Adige/Südtirol',
    'Trentino Alto Adige',
    'Trentino-Südtirol',
    'Trentino Alto Adige/Sudtirol'
  ],
  friuliveneziagiulia: [
    'Friuli-Venezia Giulia',
    'Friuli Venezia Giulia'
  ],
  valledaosta: [
    "Valle d'Aosta",
    'Valle d’Aosta',
    'Vallée d’Aoste',
    "Valle d'Aosta/Vallée d'Aoste"
  ],
  emiliaromagna: [
    'Emilia-Romagna',
    'Emilia Romagna'
  ]
};

/**
 * Province accertate per comuni storici o varianti
 * dei comuni MeteoNetwork.
 */
const ECCEZIONI_PER_REGIONE:
  Readonly<Record<string, Readonly<Record<string, string>>>> = {

  // NORD-OVEST

  valledaosta: {
    ollomont: 'AO',
    rhemesstgeorges: 'AO',
    rhemessaintgeorges: 'AO',
    jovencan: 'AO'
  },


  lombardia: {
    // Solbiate, oggi Solbiate con Cagno
    solbiate: 'CO',

    // Palazzolo sull'Oglio e variante errata MeteoNetwork
    palazzolosulloglio: 'BS',
    pallazzolosulloglio: 'BS'
  },


  piemonte: {
    // Alluvioni Cambiò (oggi Alluvioni Piovera)
    alluvionicambio: 'AL'
  },

  // EMILIA-ROMAGNA

  emiliaromagna: {
    montescudo: 'RN',
    santagostino: 'FE',
    massafiscaglia: 'FE',
    tresigallo: 'FE'
  },

  // VENETO

  veneto: {
    pievedalpago: 'BL',
    farradalpago: 'BL',
    puosdalpago: 'BL',
    sannazario: 'VI',
    conco: 'VI',
    lusiana: 'VI',
    crespanodelgrappa: 'TV',
    negrar: 'VR',
    campolongosulbrenta: 'VI',
    cismondelgrappa: 'VI',
    valstagna: 'VI',
    padernodelgrappa: 'TV',
    cornuda: 'TV',
    jesolo: 'VE',
    stra: 'VE',
  },

  // TRENTINO-ALTO ADIGE

  trentinoaltoadige: {
    bressanone: 'BZ',
    laives: 'BZ',

    ala: 'TN',
    arco: 'TN',
    avio: 'TN',
    fiave: 'TN',
    borgovalsugana: 'TN',
    calliano: 'TN',
    giovo: 'TN',
    vallarsa: 'TN',
    folgaria: 'TN',
    moena: 'TN',
    trento: 'TN',
    lavis: 'TN',
    vezzano: 'TN',
    brentonico: 'TN',
    pozzadifassa: 'TN',
    padergnone: 'TN',
    isera: 'TN',
    rivadelgarda: 'TN',
    rovereto: 'TN',
    siror: 'TN',
    ospedaletto: 'TN',
    bleggioinferiore: 'TN',
    trambileno: 'TN',
    cavedine: 'TN',
    perginevalsugana: 'TN'
  }
};

// Costruisce l'indice solo per le regioni effettivamente consultate.
const INDICI_REGIONE = new Map<string, ReadonlyMap<string, string>>();
const INDICE_VUOTO: ReadonlyMap<string, string> = new Map();

function indiceRegione(regione: string): ReadonlyMap<string, string> {
  const esistente = INDICI_REGIONE.get(regione);
  if (esistente) return esistente;
  if (!Object.prototype.hasOwnProperty.call(COMUNI_PER_REGIONE, regione)) {
    return INDICE_VUOTO;
  }
  const indice = new Map<string, string>();
  for (const [provincia, comuni] of Object.entries(COMUNI_PER_REGIONE[regione])) {
    for (const comune of comuni.split(',')) indice.set(comune, provincia);
  }
  INDICI_REGIONE.set(regione, indice);
  return indice;
}

/**
 * Cerca il comune nel mapping nazionale, provando
 * tutte le denominazioni equivalenti della regione.
 */
function cercaAnagraficaNazionale(
  comuneNormalizzato: string,
  regioneNormalizzata: string
): string | null {
  const regioniDaProvare = [
    regioneNormalizzata,
    ...(
      REGIONI_EQUIVALENTI[regioneNormalizzata] || []
    ).map(nome => normalizza(nome))
  ];

  for (const regione of new Set(regioniDaProvare)) {
    const provincia = indiceRegione(regione).get(comuneNormalizzato);

    if (provincia) {
      return provincia;
    }
  }

  return null;
}

/**
 * Determina la provincia MeteoNetwork a partire
 * dal comune e dalla regione.
 *
 * Restituisce la sigla (AO, CO, BS, AL...)
 * oppure null se il comune non è identificato.
 */
export function provinciaComuneMNW(
  comune: string,
  regione: string
): string | null {
  if (!comune || !regione) {
    return null;
  }

  const comuneNormalizzato =
    normalizza(comune);

  const regioneNormalizzata =
    normalizza(regione);

  if (!comuneNormalizzato || !regioneNormalizzata) {
    return null;
  }

  // Prima controlla le denominazioni storiche.
  const eccezione =
    ECCEZIONI_PER_REGIONE[regioneNormalizzata]?.[
      comuneNormalizzato
      ];

  if (eccezione) {
    return eccezione;
  }

  // Poi utilizza l'anagrafica nazionale.
  return cercaAnagraficaNazionale(
    comuneNormalizzato,
    regioneNormalizzata
  );
}
