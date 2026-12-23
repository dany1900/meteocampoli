import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, merge, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { SEOService } from '../../../service/seoservice.service';
import { UtiliyService } from '../../../service/utiliy.service';
import { StazioneMeteoSticker, StazioniMeteoRisposta } from '../../../shared/sticker-meteo/sticker-meteo.model';
import { conMappaturaMeteoNetwork, METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork } from '../../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import { provinciaComuneMNW } from '../../italia-meteo/meteonetwork-province.mapping';
import { codiceProvinciaItalia, provinceDellaRegione } from '../../italia-meteo/province-italia.mapping';

type ReteFiltro = 'Tutte' | 'MeteoNetwork' | 'SIR Toscana';
type Ordinamento = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' |
  'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' |
  'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type CampoMisura = 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm' | 'quotaM';
interface Stazione extends StazioneMeteoSticker { codiceStazione?: string; }
interface Risposta extends StazioniMeteoRisposta { errore?: string; messaggio?: string | null; }
interface Esito { stazioni: Stazione[]; errore: string; messaggio: string; }

@Component({
    imports: [SharedModule],
    selector: 'stazioni-toscana',
    templateUrl: './stazioni-toscana.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-toscana.component.css']
})
export class StazioniToscanaComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = false;
  preventCache = Math.random();
  readonly locale = (this.mcIsBrowser ? window.location.hostname : '') === 'localhost' || (this.mcIsBrowser ? window.location.hostname : '') === '127.0.0.1';
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly province = provinceDellaRegione('Toscana');
  readonly stickerStorici: string[] = [
    'tsc238', 'tsc109', 'tsc195', 'tsc200'
  ];
  get stickerStoriciRighe(): string[][] {
    const righe: string[][] = [];
    for (let i = 0; i < this.stickerStorici.length; i += 2) righe.push(this.stickerStorici.slice(i, i + 2));
    return righe;
  }
  readonly ordinamenti: Array<{ valore: Ordinamento; etichetta: string }> = [
    { valore: 'quota-desc', etichetta: 'Altitudine: più alte prima' },
    { valore: 'quota-asc', etichetta: 'Altitudine: più basse prima' },
    { valore: 'temperaturaC-desc', etichetta: 'Temperatura: più calde prima' },
    { valore: 'temperaturaC-asc', etichetta: 'Temperatura: più fredde prima' },
    { valore: 'minimaC-desc', etichetta: 'Minima: più alta prima' },
    { valore: 'minimaC-asc', etichetta: 'Minima: più bassa prima' },
    { valore: 'massimaC-desc', etichetta: 'Massima: più alta prima' },
    { valore: 'massimaC-asc', etichetta: 'Massima: più bassa prima' },
    { valore: 'pioggiaOggiMm-desc', etichetta: 'Pioggia: più piovose prima' },
    { valore: 'pioggiaOggiMm-asc', etichetta: 'Pioggia: meno piovose prima' },
    { valore: 'nome-asc', etichetta: 'Nome: A–Z' },
    { valore: 'nome-desc', etichetta: 'Nome: Z–A' }
  ];
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteFiltro = 'Tutte';
  ricercaStazione = '';
  soloRecenti = true;
  ordinamento: Ordinamento = 'quota-desc';
  limiteVisualizzazione = this.passoVisualizzazione;
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  tutteLeStazioni: Stazione[] = [];
  stazioniFiltrate: Stazione[] = [];
  private richiesta?: Subscription;

  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService, private http: HttpClient) {
    this.seo.updateMetaInfo(
      'Stazioni Meteo Toscana - Meteo Campoli',
      'Stazioni meteo Toscana: temperatura, minime, massime, pioggia e altitudine di MeteoNetwork e SIR Toscana.',
      'stazioni meteo toscana, temperature toscana, meteonetwork toscana, sir toscana',
      'https://meteocampoli.altervista.org/stazioni-meteo/toscana', ''
    );
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }
  ngOnInit(): void { this.utilityService.scrollToSpecifyPosition(); this.caricaStazioni(); }
  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }
  private normalizza(v: unknown): string {
    return String(v ?? '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]/g, '');
  }
  private readonly provinceStazioniSir: Record<string, string> = {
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

  private provinciaStazione(s: Stazione): string | null {
    const diretta = codiceProvinciaItalia(s.provincia, 'Toscana');
    if (diretta) return diretta;
    const comune = String(s.comune || '').trim();
    const daComune = codiceProvinciaItalia(provinciaComuneMNW(comune, 'Toscana'), 'Toscana');
    if (daComune) return daComune;
    const nome = String(s.nome || '').trim();
    const daNomeComune = codiceProvinciaItalia(provinciaComuneMNW(nome, 'Toscana'), 'Toscana');
    if (daNomeComune) return daNomeComune;
    return codiceProvinciaItalia(this.provinceStazioniSir[this.normalizza(nome)] || null, 'Toscana');
  }

  private codiceMnw(s: Stazione): string {
    const valori = [s.codiceStazione, s.nome, s.id];
    for (const valore of valori) {
      const m = String(valore || '').toLowerCase().match(/tsc\d+/);
      if (m) return m[0];
    }
    return '';
  }
  private adatta(s: Stazione, rete: 'mnw' | 'dpcn'): Stazione | null {
    if (s.regione && this.normalizza(s.regione) !== 'toscana' &&
      !(rete === 'mnw' && this.codiceMnw(s))) return null;
    if (rete === 'mnw') {
      const codice = this.codiceMnw(s);
      if (!codice && this.normalizza(s.regione) !== 'toscana') return null;
      const info = METEONETWORK_STAZIONI[codice];
      const comune = String(info?.[1] || s.comune || '').trim();
      const provincia = codiceProvinciaItalia(s.provincia, 'Toscana') ||
        codiceProvinciaItalia(provinciaComuneMNW(comune, 'Toscana'), 'Toscana') ||
        (codice === 'tsc119' ? 'PI' : codice === 'tsc147' ? 'FI' : null) ||
        this.provinciaStazione(s) || null;
      return { ...s, id: 'mnw-' + (codice || s.id), codiceStazione: codice,
        nome: nomeStazioneMeteoNetwork(codice) || s.nome, comune: comune || s.comune,
        provincia, regione: 'Toscana', fonte: 'MeteoNetwork',
        paginaFonte: codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte,
        testoLink: codice ? 'Scheda stazione' : s.testoLink };
    }
    return { ...s, id: 'sir-toscana-' + s.id,
      regione: 'Toscana', fonte: 'SIR Toscana',
      provincia: this.provinciaStazione(s) };
  }
  private caricaFonte(rete: 'mnw' | 'dpcn') {
    const retePhp = rete === 'mnw' ? 'mnw' : 'sir-toscana';
    const url = this.locale
      ? (rete === 'mnw' ? '/assets/data/italiameteo-mnw-snapshot.json' : '/assets/data/italiameteo-toscana-snapshot.json')
      : '/assets/php/italiameteo.php';
    let params = new HttpParams().set('_', String(Date.now()));
    if (!this.locale) params = params.set('rete', retePhp).set('regione', 'Toscana');
    const richiesta = () => this.http.get<Risposta>(url, { params });
    const risposta$ = rete === 'mnw' && !this.locale
      ? richiesta().pipe(switchMap(r => {
        if (Array.isArray(r.stazioni) && r.stazioni.some(s => this.codiceMnw(s as Stazione) ||
          this.normalizza(s.regione) === 'toscana')) return of(r);
        return this.http.get<Risposta>('/assets/php/italiameteo.php', {
          params: new HttpParams().set('rete', 'mnw').set('_', String(Date.now()))
        });
      }))
      : richiesta();
    return conMappaturaMeteoNetwork(risposta$, rete === 'mnw').pipe(map(r => {
      if (!r || !Array.isArray(r.stazioni)) throw new Error('Risposta non valida');
      if (r.errore && !r.stazioni.length) throw new Error(r.errore);
      const stazioni = r.stazioni.filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
        .map(s => this.adatta(s as Stazione, rete))
        .filter((s): s is Stazione => s !== null);
      return { stazioni, errore: '', messaggio: r.messaggio || '' } as Esito;
    }), catchError(err => {
      console.error('[Stazioni Toscana]', rete, err);
      return of({ stazioni: [], errore: (rete === 'mnw' ? 'MeteoNetwork' : 'SIR Toscana') +
          ' non disponibile', messaggio: '' } as Esito);
    }));
  }
  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.rispostaRicevuta = false;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.tutteLeStazioni = [];
    this.stazioniFiltrate = [];
    const risultati: { mnw?: Esito; dpcn?: Esito } = {};
    let completate = 0;
    this.richiesta = merge(
      this.caricaFonte('mnw').pipe(map(esito => ({ rete: 'mnw' as const, esito }))),
      this.caricaFonte('dpcn').pipe(map(esito => ({ rete: 'dpcn' as const, esito })))
    ).subscribe(({ rete, esito }) => {
        this.mcZonelessCdr.markForCheck();
      risultati[rete] = esito;
      completate++;
      this.rispostaRicevuta = true;
      this.caricamentoStazioni = completate < 2;
      const tutte = [...(risultati.mnw?.stazioni || []), ...(risultati.dpcn?.stazioni || [])];
      const uniche = new Map<string, Stazione>();
      tutte.forEach(s => {
        const key = s.fonte + '|' + (s.codiceStazione || this.normalizza(s.nome) + '|' + String(s.quotaM ?? 'ND'));
        const precedente = uniche.get(key);
        if (!precedente || ((Date.parse(s.rilevazione || '') || 0) > (Date.parse(precedente.rilevazione || '') || 0)))
          uniche.set(key, s);
      });
      this.tutteLeStazioni = Array.from(uniche.values());
      const esiti = [risultati.mnw, risultati.dpcn].filter((x): x is Esito => !!x);
      const errori = esiti.map(x => x.errore).filter(Boolean);
      const messaggi = esiti.map(x => x.messaggio).filter(Boolean);
      this.erroreStazioni = completate === 2 && errori.length === 2
        ? 'Entrambe le reti sono temporaneamente non disponibili.' : '';
      this.avvisoStazioni = [...errori, ...messaggi].join(' · ');
      this.aggiornaFiltri();
    });
  }
  get provinceDisponibili(): Array<{ valore: string; nome: string; numero: number }> {
    const conteggi: Record<string, number> = {};
    let nd = 0;
    this.tutteLeStazioni.filter(s => this.reteSelezionata === 'Tutte' ||
      s.fonte === this.reteSelezionata).forEach(s => {
      const p = codiceProvinciaItalia(s.provincia, 'Toscana');
      if (p) conteggi[p] = (conteggi[p] || 0) + 1;
      else nd++;
    });
    const lista = this.province.map(p => ({ valore: p.codice,
      nome: p.nome + ' (' + p.codice + ')', numero: conteggi[p.codice] || 0 }));
    if (nd) lista.push({ valore: 'ND', nome: 'Provincia non determinata', numero: nd });
    return lista;
  }
  get nomeProvinciaSelezionata(): string {
    return this.provinciaSelezionata === 'Tutte' ? 'Tutte le province' :
      this.provinceDisponibili.find(p => p.valore === this.provinciaSelezionata)?.nome || 'Tutte le province';
  }
  get conteggioMeteoNetwork(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'MeteoNetwork').length; }
  get conteggioSecondaRete(): number { return this.stazioniFiltrate.filter(s => s.fonte === 'SIR Toscana').length; }
  get numeroRecenti(): number { return this.stazioniFiltrate.filter(s => this.isRecente(s)).length; }
  isRecente(s: StazioneMeteoSticker): boolean {
    const ts = Date.parse(s.rilevazione || '');
    return Number.isFinite(ts) && ts >= Date.UTC(2000, 0, 1) &&
      (Date.now() - ts) / 60000 >= -5 && (Date.now() - ts) / 60000 <= this.sogliaMinuti;
  }
  private misura(s: StazioneMeteoSticker, campo: CampoMisura): number | null {
    const v: unknown = s[campo];
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    if (typeof v !== 'string') return null;
    let t = v.trim().replace(/\s*(mm|m|°C|%)\s*$/i, '');
    if (campo === 'quotaM') t = t.replace(/\.(?=\d{3}(?:\D|$))/g, '');
    t = t.replace(',', '.');
    const n = Number(t);
    return t !== '' && Number.isFinite(n) ? n : null;
  }
  cambiaProvincia(v: string): void {
    this.provinciaSelezionata = v === 'Tutte' || this.provinceDisponibili.some(p => p.valore === v) ? v : 'Tutte';
    this.aggiornaFiltri();
  }
  cambiaRete(v: string): void {
    this.reteSelezionata = v === 'MeteoNetwork' || v === 'SIR Toscana' ? v : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaFiltri();
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.normalizza(this.ricercaStazione);
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      const p = codiceProvinciaItalia(s.provincia, 'Toscana');
      return (this.reteSelezionata === 'Tutte' || s.fonte === this.reteSelezionata) &&
        (this.provinciaSelezionata === 'Tutte' || (this.provinciaSelezionata === 'ND'
          ? !p : p === this.provinciaSelezionata)) &&
        (!this.soloRecenti || this.isRecente(s)) &&
        (!ricerca || [s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte]
          .some(v => this.normalizza(v).includes(ricerca)));
    }).map(s => ({ ...s, recente: this.isRecente(s) }));
    const separator = this.ordinamento.lastIndexOf('-');
    const campo = this.ordinamento.slice(0, separator);
    const dir = this.ordinamento.endsWith('-asc') ? 1 : -1;
    this.stazioniFiltrate.sort((a, b) => {
      if (campo === 'nome') return dir * a.nome.localeCompare(b.nome, 'it');
      const k = (campo === 'quota' ? 'quotaM' : campo) as CampoMisura;
      const na = this.misura(a, k), nb = this.misura(b, k);
      if (na === null) return nb === null ? a.nome.localeCompare(b.nome, 'it') : 1;
      if (nb === null) return -1;
      return (na - nb) * dir || a.nome.localeCompare(b.nome, 'it');
    });
  }
  resetFiltri(): void {
    this.provinciaSelezionata = 'Tutte';
    this.reteSelezionata = 'Tutte';
    this.ricercaStazione = '';
    this.soloRecenti = true;
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }
  get stazioniVisibili(): Stazione[] { return this.stazioniFiltrate.slice(0, this.limiteVisualizzazione); }
  get etichettaOrdinamento(): string {
    return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || 'Altitudine: più alte prima';
  }
  mostraAltre(): void { this.limiteVisualizzazione += this.passoVisualizzazione; }
  trackStazione(_i: number, s: StazioneMeteoSticker): string { return String(s.id || s.nome); }
}
