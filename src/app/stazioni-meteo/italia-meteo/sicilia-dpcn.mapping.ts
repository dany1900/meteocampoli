// Mapping nominale delle stazioni della rete regionale siciliana.
// Le località ambigue non vengono assegnate automaticamente.
const PROVINCE_DPCN_SICILIA: Readonly<Record<string, string>> = {
  "acate": "RG", // Acate
  "acatesias": "RG", // Acate SIAS
  "acicastello": "CT", // Aci Castello
  "acireale": "CT", // Acireale
  "acisanfilippo": "CT", // Aci San Filippo
  "adranoconsorzio": "CT", // Adrano Consorzio
  "agira": "EN", // Agira
  "agrigento": "AG", // Agrigento
  "agrigentomandrascavasias": "AG", // Agrigento Mandrascava SIAS
  "agrigentoscibicasias": "AG", // Agrigento Scibica SIAS
  "agrigentosr24": "AG", // Agrigento SR24
  "aidonesias": "EN", // Aidone SIAS
  "aidonesp14": "EN", // Aidone SP14
  "alcantaraamoior2": "CT", // Alcantara a Moio R2
  "alcaralifusi": "ME", // Alcara Li Fusi
  "alessandriadellarocca": "AG", // Alessandria della Rocca
  "alia": "PA", // Alia
  "aliasp53": "PA", // Alia SP53
  "alimenaanfiteatro": "PA", // Alimena Anfiteatro
  "allume": "ME", // Allume
  "altavillamilicia": "PA", // Altavilla Milicia
  "ancipadigar2": "EN", // Ancipa Diga R2
  "antillosias": "ME", // Antillo SIAS
  "aragona": "AG", // Aragona
  "aragonasias": "AG", // Aragona SIAS
  "assoro": "EN", // Assoro
  "augustasias": "SR", // Augusta SIAS
  "avola": "SR", // Avola
  "bagheria": "PA", // Bagheria
  "barcellona": "ME", // Barcellona
  "barrafranca": "EN", // Barrafranca
  "belmontemezzagno": "PA", // Belmonte Mezzagno
  "bisacquino": "PA", // Bisacquino
  "bisconte": "ME", // Bisconte
  "bivieredicesaro": "ME", // Biviere di Cesaro'
  "bivonasias": "AG", // Bivona SIAS
  "borgopietrolupo": "CT", // Borgo Pietro Lupo
  "borgoschiro": "PA", // Borgo Schiro'
  "borgoschisina": "ME", // Borgo Schisina
  "brontesias": "CT", // Bronte SIAS
  "buterasias": "CL", // Butera SIAS
  "caccamosp117": "PA", // Caccamo SP117
  "cacchiamo": "EN", // Cacchiamo
  "calatafimisias": "TP", // Calatafimi SIAS
  "calderari": "EN", // Calderari
  "caltagirone": "CT", // Caltagirone
  "caltagironedrpc": "CT", // Caltagirone_DRPC
  "caltagironesias": "CT", // Caltagirone SIAS
  "caltagironesp227": "CT", // Caltagirone SP227
  "caltanissettasias": "CL", // Caltanissetta SIAS
  "caltanissettasp42": "CL", // Caltanissetta SP42
  "calvaruso": "ME", // Calvaruso
  "camastra": "AG", // Camastra
  "cammaratasias": "AG", // Cammarata SIAS
  "cammaratastazione": "AG", // Cammarata Stazione
  "campobellodimazara": "TP", // Campobello di Mazara
  "campofioritoss188c": "PA", // Campofiorito SS188c
  "camporealesias": "PA", // Camporeale SIAS
  "canicatti": "AG", // Canicatti'
  "canicattisias": "AG", // Canicattì SIAS
  "canicattispc73": "AG", // Canicatti' SPC73
  "cannizzara": "RG", // Cannizzara
  "capodorlandoovest": "ME", // Capo d'Orlando Ovest
  "carcarazza": "PA", // Carcarazza
  "carlentininord": "SR", // Carlentini Nord
  "carlentinisp9": "SR", // Carlentini SP9
  "caronia": "ME", // Caronia
  "caroniabosco": "ME", // Caronia Bosco
  "caroniabuzzasias": "ME", // Caronia Buzza SIAS
  "caroniapomieresias": "ME", // Caronia Pomiere SIAS
  "casacantoniera": "CT", // Casa Cantoniera
  "casalvecchiosiculo": "ME", // Casalvecchio Siculo
  "casemangalaviti": "ME", // Case Mangalaviti
  "casemigliardo": "ME", // Case Migliardo
  "casespinasanta": "PA", // Case Spinasanta
  "cassibile": "SR", // Cassibile
  "castaneadellefurie": "ME", // Castanea delle Furie
  "castelbuonosias": "PA", // Castelbuono SIAS
  "casteldiiudica": "CT", // Castel di Iudica
  "castellammaredelg": "TP", // Castellammare del G.
  "castellammaredelgolfosias": "TP", // Castellammare del Golfo SIAS
  "castellumberto": "ME", // Castell'Umberto
  "castelmola": "ME", // Castelmola
  "casteltermini": "AG", // Casteltermini
  "castelvetranosias": "TP", // Castelvetrano SIAS
  "castiglionedisicilia": "CT", // Castiglione di Sicilia
  "casuto": "EN", // Casuto
  "cataniabarriera": "CT", // Catania Barriera
  "cataniasangiorgio": "CT", // Catania San Giorgio
  "cataniasias": "CT", // Catania SIAS
  "cefalu": "PA", // Cefalu'
  "centuripe": "EN", // Centuripe
  "cesaro": "ME", // Cesaro'
  "cesaromontesorosias": "ME", // Cesarò Monte Soro SIAS
  "cesarovignazzasias": "ME", // Cesarò Vignazza SIAS
  "chiusasclafani": "PA", // Chiusa Sclafani
  "cianciana": "AG", // Cianciana
  "cimiadigar2": "CL", // Cimia Diga R2
  "ciminna": "PA", // Ciminna
  "cinquearchi": "CL", // Cinque Archi
  "citelli": "CT", // Citelli
  "collesano": "PA", // Collesano
  "comiso": "RG", // Comiso
  "comisosias": "RG", // Comiso SIAS
  "comunellidigar2": "CL", // Comunelli Diga R2
  "contessaentellina": "PA", // Contessa Entellina
  "contessaentellinasias": "PA", // Contessa Entellina SIAS
  "contessaentellinasp44": "PA", // Contessa Entellina SP44
  "contradaparadiso": "CL", // Contrada Paradiso
  "corleonesias": "PA", // Corleone SIAS
  "custonaci": "TP", // Custonaci
  "deliasias": "CL", // Delia SIAS
  "donnafugata": "RG", // Donnafugata
  "donsturzodigaoa": "EN", // Don Sturzo Diga OA
  "donsturzoogliastrodigar2": "EN", // Don Sturzo-Ogliastro Diga R2
  "enna": "EN", // Enna
  "ennasias": "EN", // Enna SIAS
  "ennasp125": "EN", // Enna SP125
  "ericesias": "TP", // Erice SIAS
  "favignana": "TP", // Favignana
  "ferla": "SR", // Ferla
  "fermatabruca": "TP", // Fermata Bruca
  "ficarrasp144": "ME", // Ficarra SP144
  "fiumedinisisias": "ME", // Fiumedinisi SIAS
  "floripotemaapassocattafi": "ME", // Floripotema a Passo Cattafi
  "fondachelli": "ME", // Fondachelli
  "fondachelloacaltavuturo": "PA", // Fondachello a Caltavuturo
  "forzadagro": "ME", // Forza d'Agro'
  "francavilladisicilia": "ME", // Francavilla di Sicilia
  "francofontesias": "SR", // Francofonte SIAS
  "frigintini": "RG", // Frigintini
  "furnari": "ME", // Furnari
  "galatimamertino": "ME", // Galati Mamertino
  "gangi": "PA", // Gangi
  "gangisias": "PA", // Gangi SIAS
  "gangisp14": "PA", // Gangi SP14
  "ganzariasp37i": "CT", // Ganzaria SP37I
  "ganzirri": "ME", // Ganzirri
  "gelacipollina": "CL", // Gela Cipollina
  "gelapriolo": "CL", // Gela Priolo
  "gelasias": "CL", // Gela SIAS
  "giampilieri": "ME", // Giampilieri
  "giarre": "CT", // Giarre
  "gibellina": "TP", // Gibellina
  "gibilmanna": "PA", // Gibilmanna
  "gioiosamarea": "ME", // Gioiosa Marea
  "giulianasias": "PA", // Giuliana SIAS
  "grammichele": "CT", // Grammichele
  "granieri": "CT", // Granieri
  "graniti": "ME", // Graniti
  "gratteri": "PA", // Gratteri
  "gravinadicatania": "CT", // Gravina di Catania
  "grisi": "PA", // Grisi'
  "gualtierisicamino": "ME", // Gualtieri Sicamino'
  "intraleo": "CT", // Intraleo
  "isnello": "PA", // Isnello
  "isnellosp54": "PA", // Isnello SP54
  "ispicasias": "RG", // Ispica SIAS
  "itala": "ME", // Itala
  "lacallura": "CT", // La Callura
  "laroccella": "EN", // La Roccella
  "lascarisias": "PA", // Lascari SIAS
  "lavinaio": "CT", // Lavinaio
  "lenisias": "ME", // Leni SIAS
  "lentinisias": "SR", // Lentini SIAS
  "leonforte": "EN", // Leonforte
  "lercarafriddi": "PA", // Lercara Friddi
  "letojanni": "ME", // Letojanni
  "licata": "AG", // Licata
  "licatasias": "AG", // Licata SIAS
  "licatasp7": "AG", // Licata SP7
  "linera": "CT", // Linera
  "linguaglossaetnanord": "CT", // Linguaglossa Etna Nord
  "linguaglossasias": "CT", // Linguaglossa SIAS
  "maletto": "CT", // Maletto
  "malvagna": "ME", // Malvagna
  "mandanici": "ME", // Mandanici
  "maniace": "CT", // Maniace
  "maniacealta": "CT", // Maniace Alta
  "marineo": "PA", // Marineo
  "marsala": "TP", // Marsala
  "marsalasias": "TP", // Marsala SIAS
  "marsalastrasatti": "TP", // Marsala Strasatti
  "mascalucia": "CT", // Mascalucia
  "mastrostefano": "ME", // Mastrostefano
  "mazaradelvallosias": "TP", // Mazara del Vallo SIAS
  "mazarasp62": "TP", // Mazara SP62
  "mazzarinosias": "CL", // Mazzarino SIAS
  "mazzarinosp13": "CL", // Mazzarino SP13
  "mazzarronesias": "CT", // Mazzarrone SIAS
  "melia": "ME", // Melia
  "melilli": "SR", // Melilli
  "menfi": "AG", // Menfi
  "messinaguidari": "ME", // Messina Guidari
  "messinaistitutogeofisico": "ME", // Messina Istituto Geofisico
  "messinasanmichele": "ME", // Messina San Michele
  "messinasias": "ME", // Messina SIAS
  "messinasp44": "ME", // Messina SP44
  "messinasp50bis": "ME", // Messina SP50Bis
  "messinass113": "ME", // Messina SS113
  "milena": "CL", // Milena
  "miliciasp16": "PA", // Milicia SP16
  "milingianasottana": "CL", // Milingiana Sottana
  "militellorosmarino": "ME", // Militello Rosmarino
  "mineosias": "CT", // Mineo SIAS
  "mineosp48": "CT", // Mineo SP48
  "miraglia": "ME", // Miraglia
  "mirto": "ME", // Mirto
  "misilmeri": "PA", // Misilmeri
  "misilmerisias": "PA", // Misilmeri SIAS
  "misterbianco": "CT", // Misterbianco
  "mistretta": "ME", // Mistretta
  "modica": "RG", // Modica
  "modicasias": "RG", // Modica SIAS
  "monfortesangiorgio": "ME", // Monforte San Giorgio
  "monfortesangiorgiosias": "ME", // Monforte San Giorgio SIAS
  "monrealecasale": "PA", // Monreale Casale
  "monrealesp47bis": "PA", // Monreale SP47bis
  "monrealevignadapisias": "PA", // Monreale Vigna d'Api SIAS
  "montagnagrande": "ME", // Montagna Grande
  "montagnareale": "ME", // Montagnareale
  "montalbanoelicona": "ME", // Montalbano Elicona
  "montallegro": "AG", // Montallegro
  "montemaggiorebelsito": "PA", // Montemaggiore Belsito
  "monterossoalmosp11": "RG", // Monterosso Almo SP11
  "mottadaffermo": "ME", // Motta D'Affermo
  "mottasantanastasia": "CT", // Motta Sant'Anastasia
  "mussomelisias": "CL", // Mussomeli SIAS
  "mussomelisp16": "CL", // Mussomeli SP16
  "muxaross118": "AG", // Muxaro SS118
  "napola": "TP", // Napola
  "naro": "AG", // Naro
  "nasosias": "ME", // Naso SIAS
  "nicolettidigar2": "EN", // Nicoletti Diga R2
  "nicosiasias": "EN", // Nicosia SIAS
  "niscemi": "CL", // Niscemi
  "nissoria": "EN", // Nissoria
  "notodrpc": "SR", // Noto_DRPC
  "notosias": "SR", // Noto SIAS
  "notosp56": "SR", // Noto SP56
  "notosp80": "SR", // Noto SP80
  "notosp90": "SR", // Noto SP90
  "novaradisiciliasias": "ME", // Novara di Sicilia SIAS
  "novarass185": "ME", // Novara SS185
  "olivodigar2": "EN", // Olivo Diga R2
  "pacecodigar2": "TP", // Paceco Diga R2
  "pachinosias": "SR", // Pachino SIAS
  "pagliara": "ME", // Pagliara
  "palagonia": "CT", // Palagonia
  "palazzoloacreidesias": "SR", // Palazzolo Acreide SIAS
  "palermoabela": "PA", // Palermo Abela
  "palermochiavelli": "PA", // Palermo Chiavelli
  "palermopartanna": "PA", // Palermo Partanna
  "palermosias": "PA", // Palermo SIAS
  "palermouir": "PA", // Palermo UIR
  "palermozootecnico": "PA", // Palermo Zootecnico
  "palmaallafoce": "AG", // Palma alla Foce
  "palmadimontechiaro": "AG", // Palma di Montechiaro
  "pantelleria": "TP", // Pantelleria
  "partinico": "PA", // Partinico
  "partinicodrpc": "PA", // Partinico_DRPC
  "partinicosias": "PA", // Partinico SIAS
  "paterno": "CT", // Paterno'
  "paternosias": "CT", // Paternò SIAS
  "pattisias": "ME", // Patti SIAS
  "pedagaggi": "SR", // Pedagaggi
  "pedarasias": "CT", // Pedara SIAS
  "petraliasottanasias": "PA", // Petralia Sottana SIAS
  "pettineosias": "ME", // Pettineo SIAS
  "pettineosp176": "ME", // Pettineo SP176
  "pezzolo": "ME", // Pezzolo
  "pianodileonedigar2": "PA", // Piano di Leone Diga R2
  "piazzaarmerina": "EN", // Piazza Armerina
  "piazzaarmerinasias": "EN", // Piazza Armerina SIAS
  "piedimonteetneo": "CT", // Piedimonte Etneo
  "piraino": "ME", // Piraino
  "pizzorosarello": "ME", // Pizzo Rosarello
  "polizzigenerosasias": "PA", // Polizzi Generosa SIAS
  "pollina": "PA", // Pollina
  "pontebarcatraversar2": "CT", // Ponte Barca Traversa R2
  "portellacaterina": "AG", // Portella Caterina
  "porticella": "ME", // Porticella
  "pozzallo": "RG", // Pozzallo
  "pozzillodigar2": "EN", // Pozzillo Diga R2
  "prizzidigar2": "PA", // Prizzi Diga R2
  "prizzisias": "PA", // Prizzi SIAS
  "racalmuto": "AG", // Racalmuto
  "raffadali": "AG", // Raffadali
  "ragusa": "RG", // Ragusa
  "ragusasias": "RG", // Ragusa SIAS
  "ragusasp25": "RG", // Ragusa SP25
  "ramaccagiumarra": "CT", // Ramacca Giumarra
  "ramilia": "CL", // Ramilia
  "randazzosias": "CT", // Randazzo SIAS
  "realmonte": "AG", // Realmonte
  "reitano": "ME", // Reitano
  "resuttano": "CL", // Resuttano
  "riberasias": "AG", // Ribera SIAS
  "riesidrpc": "CL", // Riesi_DRPC
  "riesisias": "CL", // Riesi SIAS
  "rimiti": "ME", // Rimiti
  "ripostosias": "CT", // Riposto SIAS
  "roccadicaprileone": "ME", // Rocca di Caprileone
  "roccatimogna": "ME", // Rocca Timogna
  "rodi": "ME", // Rodi'
  "rometta": "ME", // Rometta
  "rosolini": "SR", // Rosolini
  "salemi": "TP", // Salemi
  "salitoaraffesutera": "CL", // Salito a Raffe Sutera
  "sambucass188": "AG", // Sambuca SS188
  "sambughettisanmartino": "EN", // Sambughetti San Martino
  "sancorrado": "SR", // San Corrado
  "sanfratello": "ME", // San Fratello
  "sanfratelloforestale": "ME", // San Fratello Forestale
  "sanmarcodalunzio": "ME", // San Marco d'Alunzio
  "sanmaurocastelverde": "PA", // San Mauro Castelverde
  "sanpiernicetosias": "ME", // San Pier Niceto SIAS
  "sanpieropatti": "ME", // San Piero Patti
  "santacrocecamerinasias": "RG", // Santa Croce Camerina SIAS
  "santadomenicavittoria": "ME", // Santa Domenica Vittoria
  "santaluciadelmela": "ME", // Santa Lucia del Mela
  "santangelodibrolo": "ME", // Sant'Angelo di Brolo
  "santarosaliadigar2": "RG", // Santa Rosalia Diga R2
  "santostefanodicamastra": "ME", // Santo Stefano di Camastra
  "santostefanoquisquinadrpc": "AG", // Santo Stefano Quisquina_DRPC
  "sanvitolocapo": "TP", // San Vito Lo Capo
  "saponara": "ME", // Saponara
  "scalettasuperiore": "ME", // Scaletta Superiore
  "sciaccadrpc": "AG", // Sciacca_DRPC
  "sciaccasias": "AG", // Sciacca SIAS
  "sciaccasp37": "AG", // Sciacca SP37
  "sciaguanadigar2": "EN", // Sciaguana Diga R2
  "sciara": "PA", // Sciara
  "sciclisias": "RG", // Scicli SIAS
  "sclafanibagnisias": "PA", // Sclafani Bagni SIAS
  "scopello": "TP", // Scopello
  "scordia": "CT", // Scordia
  "serracanale": "AG", // Serracanale
  "serradifalco": "CL", // Serradifalco
  "serradivito": "EN", // Serra di Vito
  "sferro": "CT", // Sferro
  "simetoabarcadibiancavilla": "CT", // Simeto a Barca di Biancavilla
  "simetoapontegiarretta": "CT", // Simeto a Ponte Giarretta
  "sinagra": "ME", // Sinagra
  "siracusa": "SR", // Siracusa
  "siracusasias": "SR", // Siracusa SIAS
  "solarino": "SR", // Solarino
  "sparacollo": "EN", // Sparacollo
  "sperlingasp19": "EN", // Sperlinga SP19
  "sutera": "CL", // Sutera
  "terminiimeresesias": "PA", // Termini Imerese SIAS
  "torretta": "PA", // Torretta
  "tortoricipagliara": "ME", // Tortorici Pagliara
  "trapanifontanasalsa": "TP", // Trapani Fontanasalsa
  "trapanifulgatore": "TP", // Trapani Fulgatore
  "trapanisp35": "TP", // Trapani SP35
  "trearie": "CT", // Trearie
  "trepoggi": "CT", // Tre Poggi
  "tripi": "ME", // Tripi
  "troina": "EN", // Troina
  "troinamaccarrone": "EN", // Troina Maccarrone
  "troinass575": "EN", // Troina SS575
  "turolifi": "CL", // Turolifi
  "valguarneracaropepe": "EN", // Valguarnera Caropepe
  "valledolmo": "PA", // Valledolmo
  "vanasco": "CL", // Vanasco
  "venetico": "ME", // Venetico
  "ventimigliadisicilia": "PA", // Ventimiglia di Sicilia
  "viagrande": "CT", // Viagrande
  "vicari": "PA", // Vicari
  "villafrati": "PA", // Villafrati
  "villarosadigar2": "EN", // Villarosa Diga R2
  "villasmundo": "SR", // Villasmundo
  "vita": "TP", // Vita
};

export function provinciaDpcnSicilia(nome: string | null | undefined): string | null {
  const chiave = String(nome || "").trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
  return Object.prototype.hasOwnProperty.call(PROVINCE_DPCN_SICILIA, chiave)
    ? PROVINCE_DPCN_SICILIA[chiave] : null;
}
