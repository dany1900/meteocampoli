import { codiceProvinciaItalia, provinceDellaRegione } from './province-italia.mapping';

// Rete fiduciaria ARPAS / ENAS: nome normalizzato, comune, sigla precedente,
// sigla dopo il riassetto 2026. Non si modifica il catalogo province globale.
const STAZIONI_DPCN_SARDEGNA: Readonly<Record<string, readonly [string, string, string]>> = {
  "monterasu": ["Bono", "SS", "SS"],
  "montesantavittoria": ["Esterzili", "SU", "CA"],
  "montenovo": ["Orgosolo", "NU", "NU"],
  "puntatricoli": ["Gairo", "NU", "OG"],
  "montesascova": ["Aritzo", "NU", "NU"],
  "fonni": ["Fonni", "NU", "NU"],
  "baddeurbara": ["Santu Lussurgiu", "OR", "OR"],
  "gennasilana": ["Urzulei", "NU", "OG"],
  "puntasebera": ["Santadi", "SU", "SU"],
  "montetului": ["Dorgali", "NU", "NU"],
  "sanmichele": ["Iglesias", "SU", "SU"],
  "serpeddimeteo": ["Sinnai", "CA", "CA"],
  "orune": ["Orune", "NU", "NU"],
  "mamone": ["Onanì", "NU", "NU"],
  "baumandara": ["Villagrande Strisaili", "NU", "OG"],
  "sapianedda": ["Padru", "SS", "OT"],
  "sadali": ["Sadali", "SU", "CA"],
  "farcana": ["Nuoro", "NU", "NU"],
  "iscannoneris": ["Pula", "CA", "CA"],
  "mamoiada": ["Mamoiada", "NU", "NU"],
  "minniminni": ["Castiadas", "SU", "CA"],
  "aladeisardi": ["Alà dei Sardi", "SS", "OT"],
  "orani": ["Orani", "NU", "NU"],
  "osidda": ["Osidda", "NU", "NU"],
  "osilo": ["Osilo", "SS", "SS"],
  "villanovamonteleone": ["Villanova Monteleone", "SS", "SS"],
  "lula": ["Lula", "NU", "NU"],
  "jerzu": ["Jerzu", "NU", "OG"],
  "macomer": ["Macomer", "NU", "NU"],
  "tempio": ["Tempio Pausania", "SS", "OT"],
  "pianu": ["Bessude", "SS", "SS"],
  "mandas": ["Mandas", "SU", "CA"],
  "laconi": ["Laconi", "OR", "OR"],
  "montresta": ["Montresta", "OR", "OR"],
  "campuomu": ["Sinnai", "CA", "CA"],
  "torralba": ["Torralba", "SS", "SS"],
  "pozzomaggiore": ["Pozzomaggiore", "SS", "SS"],
  "aglientu": ["Aglientu", "SS", "OT"],
  "lanusei": ["Lanusei", "NU", "OG"],
  "baunei": ["Baunei", "NU", "OG"],
  "samugheo": ["Samugheo", "OR", "OR"],
  "sassari": ["Sassari", "SS", "SS"],
  "martis": ["Martis", "SS", "SS"],
  "abbasanta": ["Abbasanta", "OR", "OR"],
  "ossoni": ["Castelsardo", "SS", "SS"],
  "monti": ["Monti", "SS", "OT"],
  "escalaplano": ["Escalaplano", "SU", "CA"],
  "campanasissa": ["Siliqua", "SU", "CA"],
  "sedilo": ["Sedilo", "OR", "OR"],
  "villaverde": ["Villa Verde", "OR", "OR"],
  "ardara": ["Ardara", "SS", "SS"],
  "oschiri": ["Oschiri", "SS", "OT"],
  "senorbi": ["Senorbì", "SU", "CA"],
  "paduledda": ["Trinità d'Agultu e Vignola", "SS", "OT"],
  "sardara": ["Sardara", "SU", "VS"],
  "fraigas": ["Ozieri", "SS", "SS"],
  "tirsoarifornitoretirso": ["Illorai", "SS", "SS"],
  "iglesias": ["Iglesias", "SU", "SU"],
  "nuraminis": ["Nuraminis", "SU", "CA"],
  "lamaddalena": ["La Maddalena", "SS", "OT"],
  "coghinas": ["Perfugas", "SS", "SS"],
  "santadi": ["Santadi", "SU", "SU"],
  "capoterra": ["Capoterra", "CA", "CA"],
  "cagliari": ["Cagliari", "CA", "CA"],
  "tertenia": ["Tertenia", "NU", "OG"],
  "mannudiportotorres": ["Ittiri", "SS", "SS"],
  "ballao": ["Ballao", "SU", "CA"],
  "vallermosa": ["Vallermosa", "SU", "CA"],
  "flumentepido": ["Carbonia", "SU", "SU"],
  "orosei": ["Orosei", "NU", "NU"],
  "stintino": ["Stintino", "SS", "SS"],
  "santaluciadicapoterra": ["Uta", "CA", "CA"],
  "sanlurionc": ["Sanluri", "SU", "VS"],
  "fluminedduadallai": ["Allai", "OR", "OR"],
  "santantioco": ["Sant'Antioco", "SU", "SU"],
  "montepetrosu": ["Loiri Porto San Paolo", "SS", "OT"],
  "golfoaranci": ["Golfo Aranci", "SS", "OT"],
  "bauladu": ["Bauladu", "OR", "OR"],
  "portotorres": ["Porto Torres", "SS", "SS"],
  "pula": ["Pula", "CA", "CA"],
  "siniscola": ["Siniscola", "NU", "NU"],
  "villasor": ["Villasor", "SU", "CA"],
  "fluminiuriasvito": ["San Vito", "SU", "CA"],
  "santamariadineapolis": ["Guspini", "SU", "VS"],
  "fluminimannuadecimomannu": ["Decimomannu", "CA", "CA"],
  "sanpriamo": ["San Vito", "SU", "CA"],
  "putzuidu": ["San Vero Milis", "OR", "OR"],
  "alghero": ["Alghero", "SS", "SS"],
  "portopino": ["Sant'Anna Arresi", "SU", "SU"],
  "bosamarina": ["Bosa", "OR", "OR"],
  "gairo": ["Gairo", "NU", "OG"],
  "osini": ["Osini", "NU", "OG"],
  "snicologerrei": ["San Nicolò Gerrei", "SU", "CA"],
  "gairogennatuvara": ["Gairo", "NU", "OG"],
  "gennatuvara": ["Gairo", "NU", "OG"],
  "osinipuntasuscrau": ["Osini", "NU", "OG"],
  "puntasuscrau": ["Osini", "NU", "OG"],
  "sannicologerrei": ["San Nicolò Gerrei", "SU", "CA"],
  "pranusangun": ["San Nicolò Gerrei", "SU", "CA"],
  "pranusanguni": ["San Nicolò Gerrei", "SU", "CA"],
  "snicologerreipranusangun": ["San Nicolò Gerrei", "SU", "CA"],
  "sannicologerreipranusanguni": ["San Nicolò Gerrei", "SU", "CA"],
};

function normalizza(value: unknown): string {
  return String(value ?? '').trim().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function anagraficaDpcnSardegna(nome: string, comune?: string | null):
  { comune: string; provincia: string | null } | null {
  const chiave = normalizza(nome);
  // Badu Crabolu: ENAS indica Suni, CEDOC indica Pozzomaggiore per il ponte.
  // Evitiamo una classificazione arbitraria senza comune o coordinate.
  if (chiave === 'baducrabolu') {
    const c = normalizza(comune);
    if (c === 'suni') return { comune: 'Suni', provincia: codiceProvinciaItalia('OR', 'Sardegna') || null };
    if (c === 'pozzomaggiore') return { comune: 'Pozzomaggiore', provincia: codiceProvinciaItalia('SS', 'Sardegna') || null };
    return null;
  }
  const info = STAZIONI_DPCN_SARDEGNA[chiave];
  if (!info) return null;
  const codici = provinceDellaRegione('Sardegna').map(p => p.codice);
  const nuovoAssetto = ['OG', 'OT', 'VS'].every(c => codici.includes(c));
  const sigla = nuovoAssetto ? info[2] : info[1];
  const provincia = codici.includes(sigla) ? codiceProvinciaItalia(sigla, 'Sardegna') : null;
  return { comune: info[0], provincia: provincia || null };
}
