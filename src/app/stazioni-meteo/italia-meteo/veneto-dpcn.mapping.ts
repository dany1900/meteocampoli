// Mappatura dpcn-veneto: anagrafica ARPAV e nomi dello snapshot MeteoHub.
// Fonte: https://meteo.arpa.veneto.it/?page=xml
// Eccezioni geografiche: Sappada (UD) e Sermide e Felonica (MN).
export const VENETO_DPCN_PROVINCE: Readonly<Record<string, string>> = {
  'sappadacmt': 'UD',
  'sermideefelonicasp91': 'MN',
  // BL
  '1inadefrudansentierocai': 'BL', // 1-INADEF (Rudan sentiero CAI)
  '2inadefrudandxbriglia': 'BL', // 2-INADEF (Rudan dx briglia)
  'agordocmt': 'BL', // Agordo CMT
  'arabbacmt': 'BL', // Arabba CMT
  'auronzocmt': 'BL', // Auronzo CMT
  'bellunoaeropcmt': 'BL', // Belluno Aerop. CMT
  'bioisacencenighe': 'BL', // Biois a Cencenighe
  'campodizoldocmt': 'BL', // Campo di Zoldo CMT
  'canciastazione1': 'BL', // Cancia Stazione 1
  'canciastazione2': 'BL', // Cancia Stazione 2
  'cansigliotramederecmt': 'BL', // Cansiglio - Tramedere CMT
  'caprilecmt': 'BL', // Caprile CMT
  'caseracoltrondo': 'BL', // Casera Coltrondo
  'caseradoanarazzo': 'BL', // Casera Doana-Razzo
  'caserapalantina': 'BL', // Casera Palantina
  'coldeibaldi': 'BL', // Col dei Baldi
  'coldipra': 'BL', // Col di Prà
  'cortinacmt': 'BL', // Cortina CMT
  'domeggecmt': 'BL', // Domegge CMT
  'falcadecmt': 'BL', // Falcade CMT
  'faverghera': 'BL', // Faverghera
  'feltrecmt': 'BL', // Feltre CMT
  'fenercmt': 'BL', // Fener CMT
  'fiamespomagagnon': 'BL', // Fiames Pomagagnon
  'fortognacmt': 'BL', // Fortogna CMT
  'laguardacmt': 'BL', // La Guarda CMT
  'lasecca': 'BL', // La Secca
  'montecherz': 'BL', // MONTE CHERZ
  'malgaciapelacmt': 'BL', // Malga Ciapela CMT
  'malgacolindescmt': 'BL', // Malga Col Indes CMT
  'malgalosch': 'BL', // Malga Losch
  'misurinacmt': 'BL', // Misurina CMT
  'montefaloriacmt': 'BL', // Monte Faloria CMT
  'montepiana': 'BL', // Monte Piana
  'ornella': 'BL', // Ornella
  'passofalzarego': 'BL', // Passo Falzarego
  'passomontecrocecmt': 'BL', // Passo Monte Croce CMT
  'perarolocmt': 'BL', // Perarolo CMT
  'pradazzo': 'BL', // Pradazzo
  'ravalles': 'BL', // Ra Valles
  'rifugiosonforcariogere': 'BL', // Rifugio Son Forca (rio Gere)
  'riorudanantelao': 'BL', // Rio Rudan (Antelao)
  'roncadin': 'BL', // Roncadin
  'rovinabassadicanciacmt': 'BL', // Rovina Bassa di Cancia CMT
  'sstefanodicadorecmt': 'BL', // S.Stefano di Cadore CMT
  'valledicadorecmt': 'BL', // Valle di Cadore CMT
  'villanovacmt': 'BL', // Villanova CMT
  // PD
  'bovolentacmt': 'PD', // Bovolenta CMT
  'campodarsegocmt': 'PD', // Campodarsego CMT
  'legnarocmt': 'PD', // Legnaro CMT
  'mtegrandecmt': 'PD', // M.te Grande CMT
  'ospedalettoeuganeocmt': 'PD', // Ospedaletto Euganeo CMT
  'stracmt': 'PD', // Strà CMT
  'teolocmt': 'PD', // Teolo CMT
  'tribanopontezatacmt': 'PD', // Tribano Ponte Zata CMT
  // RO
  'castelnovobarianocmt': 'RO', // Castelnovo Bariano CMT
  'pettorazzabottibarbarighecm': 'RO', // Pettorazza - Botti Barbarighe CM
  'pradoncmt': 'RO', // Pradon CMT
  'santapollinarecmt': 'RO', // Sant'Apollinare CMT
  // TV
  'asolo': 'TV', // Asolo
  'castelfrancoveneto': 'TV', // Castelfranco Veneto
  'castelfrancovenetocmt': 'TV', // Castelfranco Veneto CMT
  'coneglianovenetocmt': 'TV', // Conegliano Veneto CMT
  'crespanodelgrappacmt': 'TV', // Crespano del Grappa CMT
  'follinacmt': 'TV', // Follina CMT
  'fontanelle': 'TV', // Fontanelle
  'gaiarinecmt': 'TV', // Gaiarine CMT
  'gorgomonticano': 'TV', // Gorgo Monticano
  'mtecesencmt': 'TV', // M.te Cesen CMT
  'moglianovenetocmt': 'TV', // Mogliano Veneto CMT
  'montebellunaloccontea': 'TV', // Montebelluna - loc. Contea
  'nervesadellabattagliacmt': 'TV', // Nervesa della Battaglia CMT
  'nogaroloditarzo': 'TV', // Nogarolo di Tarzo
  'pontedipiavecmt': 'TV', // Ponte di Piave CMT
  'trevisocittacmt': 'TV', // Treviso Citta' CMT
  'vazzolacmt': 'TV', // Vazzola CMT
  'vittoriovenetocmt': 'TV', // Vittorio Veneto CMT
  'volpagocmt': 'TV', // Volpago CMT
  // VE
  'bibionecmt': 'VE', // Bibione CMT
  'chioggiacmt': 'VE', // Chioggia CMT
  'chioggiasannacmt': 'VE', // Chioggia S.Anna CMT
  'cortellazzocmt': 'VE', // Cortellazzo CMT
  'eracleacmt': 'VE', // Eraclea CMT
  'fossaltadiportogruarocmt': 'VE', // Fossalta di Portogruaro CMT
  'gesiacavarzerecmt': 'VE', // Gesia-Cavarzere CMT
  'lugugnanadiportogruarocmt': 'VE', // Lugugnana di Portogruaro CMT
  'miracmt': 'VE', // Mira CMT
  'noventadipiavecmt': 'VE', // Noventa di Piave CMT
  'portogruarocmt': 'VE', // Portogruaro CMT
  'veneziatreporticmt': 'VE', // Venezia-Treporti CMT
  'zuccarellocmt': 'VE', // Zuccarello CMT
  // VR
  'bardolinocmt': 'VR', // Bardolino CMT
  'boscochiesanuovacmt': 'VR', // Boscochiesanuova CMT
  'colognaveneta': 'VR', // Cologna Veneta
  'dolcicmt': 'VR', // Dolci CMT
  'illasicmt': 'VR', // Illasi CMT
  'maranodivalpolicellacmt': 'VR', // Marano di Valpolicella CMT
  'montebaldo': 'VR', // Monte Baldo
  'montetomba': 'VR', // Monte Tomba
  'roverchiaracmt': 'VR', // Roverchiara CMT
  'sanbortolocmt': 'VR', // San Bortolo CMT
  'sorgacmt': 'VR', // Sorga' CMT
  'villafrancaveronesecmt': 'VR', // Villafranca Veronese CMT
  // VI
  'asiagoaeroportocmt': 'VI', // Asiago Aeroporto CMT
  'asticoapedescala': 'VI', // Astico a Pedescala
  'bassanodelgrappacmt': 'VI', // Bassano del Grappa CMT
  'brendolacmt': 'VI', // Brendola CMT
  'brustolecmt': 'VI', // Brustolè CMT
  'campogrosso': 'VI', // Campogrosso
  'campomolon': 'VI', // Campomolon
  'castanacmt': 'VI', // Castana CMT
  'contradoppiocmt': 'VI', // Contra Doppio CMT
  'crespadorocmt': 'VI', // Crespadoro CMT
  'crosaracmt': 'VI', // Crosara CMT
  'gallio': 'VI', // Gallio
  'isolavicentinacmt': 'VI', // Isola Vicentina CMT
  'lisser': 'VI', // Lisser
  'lonigocmt': 'VI', // Lonigo CMT
  'lugodivicenza': 'VI', // Lugo di Vicenza
  'lusianacmt': 'VI', // Lusiana CMT
  'malgalarici': 'VI', // Malga Larici
  'malocmt': 'VI', // Malo CMT
  'molinicmt': 'VI', // Molini CMT
  'montegrappa': 'VI', // Monte Grappa
  'montesummanocmt': 'VI', // Monte Summano  CMT
  'montecchioprecalcinocmt': 'VI', // Montecchio Precalcino CMT
  'montegaldacmt': 'VI', // Montegalda CMT
  'passosantacaterinacmt': 'VI', // Passo Santa Caterina CMT
  'passoxomocmt': 'VI', // Passo Xomo CMT
  'pianadimarcesinacmt': 'VI', // Piana di Marcesina CMT
  'pontebrogliano': 'VI', // Ponte Brogliano
  'pontegua': 'VI', // Ponte Gua'
  'recoaromillecmt': 'VI', // Recoaro Mille  CMT
  'recoaroterme': 'VI', // Recoaro Terme
  'rifugiolaguardiacmt': 'VI', // Rifugio la Guardia CMT
  'rosacmt': 'VI', // Rosa' CMT
  'sagostino': 'VI', // S.Agostino
  'starocmt': 'VI', // Staro CMT
  'tonezzadelcimonecmt': 'VI', // Tonezza del Cimone CMT
  'turcaticmt': 'VI', // Turcati CMT
  'vallidelpasubiocmt': 'VI', // Valli del Pasubio CMT
  'valstagna': 'VI', // Valstagna
  'villaggiodelsole': 'VI', // Villaggio del Sole
};

export function provinciaDpcnVeneto(nome: string | null | undefined): string | null {
  const chiave = String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
  return VENETO_DPCN_PROVINCE[chiave] || null;
}

export function geografiaDpcnVeneto(nome: string | null | undefined): { regione: string; provincia: string } | null {
  const provincia = provinciaDpcnVeneto(nome);
  if (provincia === 'UD') return { regione: 'Friuli-Venezia Giulia', provincia };
  if (provincia === 'MN') return { regione: 'Lombardia', provincia };
  return provincia ? { regione: 'Veneto', provincia } : null;
}
