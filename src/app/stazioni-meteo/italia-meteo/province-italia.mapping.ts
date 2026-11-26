
/** Catalogo delle province per i filtri di Meteo Campoli. */

export interface ProvinciaItalia {
  codice: string;
  nome: string;
}

export const PROVINCE_PER_REGIONE: Readonly<
  Record<string, readonly ProvinciaItalia[]>
> = {
  "Abruzzo": [
    { codice: "AQ", nome: "L’Aquila" },
    { codice: "CH", nome: "Chieti" },
    { codice: "PE", nome: "Pescara" },
    { codice: "TE", nome: "Teramo" }
  ],
  "Basilicata": [
    { codice: "MT", nome: "Matera" },
    { codice: "PZ", nome: "Potenza" }
  ],
  "Calabria": [
    { codice: "CZ", nome: "Catanzaro" },
    { codice: "CS", nome: "Cosenza" },
    { codice: "KR", nome: "Crotone" },
    { codice: "RC", nome: "Reggio Calabria" },
    { codice: "VV", nome: "Vibo Valentia" }
  ],
  "Campania": [
    { codice: "AV", nome: "Avellino" },
    { codice: "BN", nome: "Benevento" },
    { codice: "CE", nome: "Caserta" },
    { codice: "NA", nome: "Napoli" },
    { codice: "SA", nome: "Salerno" }
  ],
  "Emilia-Romagna": [
    { codice: "BO", nome: "Bologna" },
    { codice: "FE", nome: "Ferrara" },
    { codice: "FC", nome: "Forlì-Cesena" },
    { codice: "MO", nome: "Modena" },
    { codice: "PR", nome: "Parma" },
    { codice: "PC", nome: "Piacenza" },
    { codice: "RA", nome: "Ravenna" },
    { codice: "RE", nome: "Reggio Emilia" },
    { codice: "RN", nome: "Rimini" }
  ],
  "Friuli-Venezia Giulia": [
    { codice: "GO", nome: "Gorizia" },
    { codice: "PN", nome: "Pordenone" },
    { codice: "TS", nome: "Trieste" },
    { codice: "UD", nome: "Udine" }
  ],
  "Lazio": [
    { codice: "FR", nome: "Frosinone" },
    { codice: "LT", nome: "Latina" },
    { codice: "RI", nome: "Rieti" },
    { codice: "RM", nome: "Roma" },
    { codice: "VT", nome: "Viterbo" }
  ],
  "Liguria": [
    { codice: "GE", nome: "Genova" },
    { codice: "IM", nome: "Imperia" },
    { codice: "SP", nome: "La Spezia" },
    { codice: "SV", nome: "Savona" }
  ],
  "Lombardia": [
    { codice: "BG", nome: "Bergamo" },
    { codice: "BS", nome: "Brescia" },
    { codice: "CO", nome: "Como" },
    { codice: "CR", nome: "Cremona" },
    { codice: "LC", nome: "Lecco" },
    { codice: "LO", nome: "Lodi" },
    { codice: "MN", nome: "Mantova" },
    { codice: "MI", nome: "Milano" },
    { codice: "MB", nome: "Monza e Brianza" },
    { codice: "PV", nome: "Pavia" },
    { codice: "SO", nome: "Sondrio" },
    { codice: "VA", nome: "Varese" }
  ],
  "Marche": [
    { codice: "AN", nome: "Ancona" },
    { codice: "AP", nome: "Ascoli Piceno" },
    { codice: "FM", nome: "Fermo" },
    { codice: "MC", nome: "Macerata" },
    { codice: "PU", nome: "Pesaro e Urbino" }
  ],
  "Molise": [
    { codice: "CB", nome: "Campobasso" },
    { codice: "IS", nome: "Isernia" }
  ],
  "Piemonte": [
    { codice: "AL", nome: "Alessandria" },
    { codice: "AT", nome: "Asti" },
    { codice: "BI", nome: "Biella" },
    { codice: "CN", nome: "Cuneo" },
    { codice: "NO", nome: "Novara" },
    { codice: "TO", nome: "Torino" },
    { codice: "VB", nome: "Verbano-Cusio-Ossola" },
    { codice: "VC", nome: "Vercelli" }
  ],
  "Puglia": [
    { codice: "BA", nome: "Bari" },
    { codice: "BT", nome: "Barletta-Andria-Trani" },
    { codice: "BR", nome: "Brindisi" },
    { codice: "FG", nome: "Foggia" },
    { codice: "LE", nome: "Lecce" },
    { codice: "TA", nome: "Taranto" }
  ],
  "Sardegna": [
    { codice: "CA", nome: "Cagliari" },
    { codice: "SS", nome: "Sassari" },
    { codice: "NU", nome: "Nuoro" },
    { codice: "OR", nome: "Oristano" },
    { codice: "OT", nome: "Gallura Nord-Est Sardegna" },
    { codice: "OG", nome: "Ogliastra" },
    { codice: "VS", nome: "Medio Campidano" },
    { codice: "CI", nome: "Sulcis Iglesiente" },
    { codice: "SU", nome: "Sud Sardegna (storico)" }
  ],
  "Sicilia": [
    { codice: "AG", nome: "Agrigento" },
    { codice: "CL", nome: "Caltanissetta" },
    { codice: "CT", nome: "Catania" },
    { codice: "EN", nome: "Enna" },
    { codice: "ME", nome: "Messina" },
    { codice: "PA", nome: "Palermo" },
    { codice: "RG", nome: "Ragusa" },
    { codice: "SR", nome: "Siracusa" },
    { codice: "TP", nome: "Trapani" }
  ],
  "Toscana": [
    { codice: "AR", nome: "Arezzo" },
    { codice: "FI", nome: "Firenze" },
    { codice: "GR", nome: "Grosseto" },
    { codice: "LI", nome: "Livorno" },
    { codice: "LU", nome: "Lucca" },
    { codice: "MS", nome: "Massa-Carrara" },
    { codice: "PI", nome: "Pisa" },
    { codice: "PT", nome: "Pistoia" },
    { codice: "PO", nome: "Prato" },
    { codice: "SI", nome: "Siena" }
  ],
  "Trentino-Alto Adige": [
    { codice: "BZ", nome: "Bolzano" },
    { codice: "TN", nome: "Trento" }
  ],
  "Umbria": [
    { codice: "PG", nome: "Perugia" },
    { codice: "TR", nome: "Terni" }
  ],
  "Valle d’Aosta": [
    { codice: "AO", nome: "Aosta" }
  ],
  "Veneto": [
    { codice: "BL", nome: "Belluno" },
    { codice: "PD", nome: "Padova" },
    { codice: "RO", nome: "Rovigo" },
    { codice: "TV", nome: "Treviso" },
    { codice: "VE", nome: "Venezia" },
    { codice: "VR", nome: "Verona" },
    { codice: "VI", nome: "Vicenza" }
  ]
};

export function normalizzaRegione(
  regione: string | null | undefined
): string {
  const r = (regione || "").trim();

  return r === "Valle d'Aosta"
    ? "Valle d’Aosta"
    : r;
}

export function provinceDellaRegione(
  regione: string | null | undefined
): ProvinciaItalia[] {
  const r = normalizzaRegione(regione);

  if (r === "NordEst") {
    return [
      "Veneto",
      "Trentino-Alto Adige",
      "Friuli-Venezia Giulia"
    ].reduce(
      (tot, nome) =>
        tot.concat(PROVINCE_PER_REGIONE[nome] || []),
      [] as ProvinciaItalia[]
    );
  }

  if (r === "NordOvest") {
    return [
      "Piemonte",
      "Lombardia",
      "Liguria",
      "Valle d’Aosta"
    ].reduce(
      (tot, nome) =>
        tot.concat(PROVINCE_PER_REGIONE[nome] || []),
      [] as ProvinciaItalia[]
    );
  }

  if (!r || r === "Tutte") {
    return Object.keys(PROVINCE_PER_REGIONE).reduce(
      (tot, nome) =>
        tot.concat(PROVINCE_PER_REGIONE[nome] || []),
      [] as ProvinciaItalia[]
    );
  }

  return [...(PROVINCE_PER_REGIONE[r] || [])];
}

export function codiceProvinciaItalia(
  value: string | null | undefined,
  regione?: string
): string | null {
  const p = (value || "")
    .trim()
    .toLocaleLowerCase("it-IT");

  if (!p) return null;

  const regioni = regione
    ? provinceDellaRegione(regione)
    : provinceDellaRegione("Tutte");

  const match = regioni.find(
    x =>
      x.codice.toLowerCase() === p ||
      x.nome.toLocaleLowerCase("it-IT") === p
  );

  return match?.codice || null;
}
