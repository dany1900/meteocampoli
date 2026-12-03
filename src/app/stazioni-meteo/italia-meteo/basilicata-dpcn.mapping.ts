const PROVINCE_STAZIONI_BASILICATA: Readonly<Record<string, string>> = {
  // Associazioni geografiche delle stazioni Protezione Civile Basilicata.
  // Nomi normalizzati: rimangono validi anche con punti, trattini o spazi diversi.
  // Provincia di Potenza (PZ)
  'abriolaasellatapierfaone': 'PZ',
  'terranovadipollino': 'PZ',
  'castelsaraceno': 'PZ',
  'anzi': 'PZ',
  'vagliodibasilicata': 'PZ',
  'pescopagano': 'PZ',
  'tramutola': 'PZ',
  'sanfele': 'PZ',
  'albanodilucania': 'PZ',
  'snicola': 'PZ',
  'brienza': 'PZ',
  'lagonegro': 'PZ',
  'guardiaperticara': 'PZ',
  'laurenzana': 'PZ',
  'avigliano': 'PZ',
  'lagopesole': 'PZ',
  'forenza': 'PZ',
  'tito': 'PZ',
  'murolucano': 'PZ',
  'bellasantoniocasalini': 'PZ',
  'picerno': 'PZ',
  'potenzaqa': 'PZ',
  'marsiconuovo': 'PZ',
  'monticchiobagni': 'PZ',
  'rotonda': 'PZ',
  'potenza': 'PZ',
  'vietri': 'PZ',
  'roccanova': 'PZ',
  'noepoli': 'PZ',
  'ripacandida': 'PZ',
  'grumentopontelamarmora': 'PZ',
  'mtevulture': 'PZ',
  'melfi': 'PZ',
  'oppidolucano': 'PZ',
  'palazzosgervasio': 'PZ',
  'tatella': 'PZ',
  'tatellaptess381': 'PZ',
  'atellaptess381': 'PZ',
  'atellass381': 'PZ',
  'ptess381': 'PZ',
  'episcopiapizzutello': 'PZ',
  'fmelandrosangelolefratte': 'PZ',
  'venosa': 'PZ',
  'venosaetg': 'PZ',
  'montemilone': 'PZ',
  'lavello': 'PZ',
  'castrocucco': 'PZ',
  'maratea': 'PZ',
  // Provincia di Matera (MT)
  'gorgoglione': 'MT',
  'tricarico': 'MT',
  'salandra': 'MT',
  'grassano': 'MT',
  'irsina': 'MT',
  'ferrandina': 'MT',
  'matera': 'MT',
  'tursi': 'MT',
  'smauroforte': 'MT',
  'sinniavalsinni': 'MT',
  'cracopeschiera': 'MT',
  'montescaglioso': 'MT',
  'bradanopontecolonna': 'MT',
  'sgiuliano': 'MT',
  'torreaccio': 'MT',
  'cavoness106': 'MT',
  'sinniss106': 'MT',
  'pontebradano': 'MT',
  'bradanofreatimetro': 'MT',
  'terramontonata': 'MT',
};

export function provinciaDpcnBasilicata(nome: unknown, comune?: unknown): string | null {
  for (const valore of [nome, comune]) {
    const chiave = String(valore ?? '').trim().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (Object.prototype.hasOwnProperty.call(PROVINCE_STAZIONI_BASILICATA, chiave)) {
      return PROVINCE_STAZIONI_BASILICATA[chiave];
    }
  }
  return null;
}
