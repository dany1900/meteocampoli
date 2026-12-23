import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';

import { SharedModule } from '../../shared/shared.module';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, from, of } from 'rxjs';
import { catchError, timeout, map, mergeMap, bufferTime, filter } from 'rxjs/operators';
import { conMappaturaMeteoNetwork } from '../../shared/sticker-meteo/meteonetwork-stazioni.loader';
import {
  PROVINCE_PER_REGIONE,
  provinceDellaRegione
} from '../italia-meteo/province-italia.mapping';
import {StazioneMeteoSticker, StazioniMeteoRisposta} from '../../shared/sticker-meteo/sticker-meteo.model';
import {caricaStazioniEcowitt} from '../../shared/sticker-meteo/ecowitt-stazioni.adapter';
import {SEOService} from '../../service/seoservice.service';
import {UtiliyService} from '../../service/utiliy.service';


type OrdineGenerali = 'quota-desc' | 'quota-asc' | 'temperaturaC-desc' | 'temperaturaC-asc' | 'minimaC-desc' | 'minimaC-asc' | 'massimaC-desc' | 'massimaC-asc' | 'pioggiaOggiMm-desc' | 'pioggiaOggiMm-asc' | 'nome-asc' | 'nome-desc';
type CampoNumerico = 'quotaM' | 'temperaturaC' | 'minimaC' | 'massimaC' | 'pioggiaOggiMm';
import { AggregazioneStazioniV68, FONTI_STAZIONI_V68, recenteConMisureV69, auditStazioniV68 } from '../italia-meteo/stazioni-aggregazione-v68';
import type { StazioneGenerali, FonteGenerali } from '../italia-meteo/stazioni-aggregazione-v68';
interface EsitoGenerali { stazioni: StazioneGenerali[]; errore: string; cacheObsoleta: boolean; messaggio?: string | null; }
interface RispostaMeteoNetwork extends StazioniMeteoRisposta { cacheObsoleta?: boolean; messaggio?: string | null; ultimoFile?: string | null; }

@Component({
    imports: [SharedModule],
    selector: 'stazioni-generali',
    templateUrl: './stazioni-generali.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./stazioni-generali.component.css']
})
export class StazioniGeneraliComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  imageLoader = true;
  preventCache = Math.random();
  mostraStickerStorici = false;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  readonly locale = ['localhost', '127.0.0.1'].includes((this.mcIsBrowser ? window.location.hostname : ''));
  readonly sogliaMinuti = 180;
  readonly passoVisualizzazione = 100;
  readonly regioni = Object.keys(PROVINCE_PER_REGIONE);

  readonly ordinamenti: Array<{ valore: OrdineGenerali; etichetta: string }> = [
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

  reteSelezionata = 'Tutte';
  regioneSelezionata = 'Tutte';
  provinciaSelezionata = 'Tutte';
  ricercaStazione = '';
  soloRecenti = true;
  ordinamento: OrdineGenerali = 'quota-desc';
  limiteVisualizzazione = 100;
  stazioniVisibili: StazioneGenerali[] = [];
  regioniDisponibili: Array<{ nome: string; numero: number }> = [];
  provinceDisponibili: Array<{ codice: string; nome: string; numero: number }> = [];
  totaleRegione = 0;
  recenti = 0;
  tutteLeStazioni: StazioneGenerali[] = [];
  stazioniFiltrate: StazioneGenerali[] = [];
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  usaCacheObsoleta = false;
  duplicatiRimossi = 0;


  private richiesta?: Subscription;
  // In locale si usano snapshot se presenti, altrimenti il PHP pubblico.
  private readonly baseProduzione = 'https://meteocampoli.altervista.org';
  private readonly aggregazioneV68 = new AggregazioneStazioniV68();
  readonly fontiConfigurate = FONTI_STAZIONI_V68;
  readonly retiDisponibili = Array.from(new Set([...this.fontiConfigurate.map(f => f.nome), 'Ecowitt']))
    .map(nome => ({ valore: nome, etichetta: nome === 'Ecowitt' ? 'Ecowitt · Meteo Campoli' : nome }));

  conteggiRete: Array<{ nome: string; numero: number }> = [];
  fontiCompletate = 0;
  get totaleFonti(): number { return this.fontiConfigurate.length + 1; }


  constructor(private seo: SEOService, protected router: Router,
              public utilityService: UtiliyService, private http: HttpClient) {
    this.title = 'Stazioni Meteo Italia - Tutte le reti - Dati - Meteo Campoli';
    this.description = 'Stazioni meteorologiche delle reti italiane e stazioni Ecowitt di Meteo Campoli, con filtri per regione e provincia, temperature, piogge e ordinamento per altitudine.';
    this.keywords = 'stazioni meteo Italia, MeteoNetwork, stazioni meteo per regione e provincia, temperature, altitudine, Meteo Campoli';
    // Mantieni qui l'URL canonico effettivo della rotta Generali se diverso.
    this.ogUrl = 'https://meteocampoli.altervista.org/stazioni-meteo/generale';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();

    if (this.mcIsBrowser) {
      setTimeout(() => {
        this.caricaStazioni();
      }, 0);
    }
  }

  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }

  private caricaFonte(f: FonteGenerali) {
    let params = new HttpParams().set('_', String(Date.now())).set('ngsw-bypass', '1');
    if (f.rete) params = params.set('rete', f.rete);
    if (f.rete && f.regione) params = params.set('regione', f.regione);
    const remoto = () => this.http.get<RispostaMeteoNetwork>(
      (this.locale ? this.baseProduzione : '') + f.url, { params }).pipe(timeout(f.id==='torino'?35000:20000));
    const richiesta = this.locale && f.snapshot
      ? this.http.get<RispostaMeteoNetwork>('/assets/data/' + f.snapshot).pipe(
        timeout(5000), catchError(() => remoto()))
      : remoto();
    return conMappaturaMeteoNetwork(richiesta, f.id === 'mnw').pipe(map(r => {
      if (!r || !Array.isArray(r.stazioni)) throw new Error('Risposta non valida');
      const stazioni = r.stazioni.map(s => this.aggregazioneV68.adattaFonte(s, f))
        .filter((s): s is StazioneGenerali => s !== null);
      return { stazioni, errore: stazioni.length ? '' : f.nome + ' · ' + (f.regione || f.id) + ': nessuna stazione',
        cacheObsoleta: !!r.cacheObsoleta, messaggio: r.messaggio } as EsitoGenerali;
    }), catchError(() => of({ stazioni: [], errore: f.nome + ' · ' + (f.regione || f.id) + ' non disponibile',
      cacheObsoleta: false } as EsitoGenerali)));
  }

  caricaStazioni(): void {
    if (!this.mcIsBrowser) { return; }
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.rispostaRicevuta = false;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    this.usaCacheObsoleta = false;
    this.fontiCompletate = 0;
    const risultati: Record<string, EsitoGenerali> = {};
    // Al massimo quattro richieste contemporanee; nessun cron avviato dal FE.
    const fonti = [...this.fontiConfigurate.map(f => ({ id: f.id, richiesta: this.caricaFonte(f) })),
      { id: 'ecowitt', richiesta: caricaStazioniEcowitt(this.http).pipe(
          map(r => r as EsitoGenerali), catchError(() => of({ stazioni: [], errore: 'Ecowitt non disponibile', cacheObsoleta: false } as EsitoGenerali))) }];
    this.richiesta = from(fonti).pipe(
      mergeMap(f => f.richiesta.pipe(map(esito => ({ id: f.id, esito }))), 4),
      bufferTime(350),
      filter(batch => batch.length > 0)
    ).subscribe({ next: batch => {
          for (const { id, esito } of batch) {
            risultati[id] = esito;
            this.fontiCompletate++;
          }
          this.mcZonelessCdr.markForCheck();
          const esterne = Object.keys(risultati).filter(k => k !== 'ecowitt')
            .reduce((acc, k) => acc.concat(risultati[k].stazioni), [] as StazioneGenerali[]);
          const ecowitt = risultati.ecowitt?.stazioni || [];
          this.tutteLeStazioni = this.aggregazioneV68.aggrega(esterne, ecowitt, this.sogliaMinuti);
          this.duplicatiRimossi = esterne.length + ecowitt.length - this.tutteLeStazioni.length;
          this.usaCacheObsoleta = Object.values(risultati).some(r => r.cacheObsoleta);
          this.avvisoStazioni = Object.values(risultati).map(r => r.errore).filter(Boolean).join(' · ');
          this.rispostaRicevuta = true;
          this.aggiornaStatisticheRegioni();
          this.aggiornaStatisticheProvince();
          this.aggiornaFiltri();
        }, complete: () => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.erroreStazioni = this.tutteLeStazioni.length ? '' : 'Nessuna rete disponibile.';
        }, error: () => {
        this.mcZonelessCdr.markForCheck();
          this.caricamentoStazioni = false;
          this.rispostaRicevuta = true;
          this.erroreStazioni = 'Impossibile completare il caricamento.';
        }});
  }

  private mcV48CountSource: StazioneGenerali[] | undefined;
  private mcV48Ecowitt = 0;
  private mcV48MeteoNetwork = 0;
  private mcV48UpdateCounts(): void {
    if (this.mcV48CountSource === this.stazioniFiltrate) return;
    this.mcV48CountSource = this.stazioniFiltrate;
    this.mcV48Ecowitt = 0;
    this.mcV48MeteoNetwork = 0;
    for (const s of this.stazioniFiltrate) {
      if (s.fonte === 'Ecowitt') this.mcV48Ecowitt++;
      if (s.fonte === 'MeteoNetwork') this.mcV48MeteoNetwork++;
    }
  }
  get conteggioEcowitt(): number { this.mcV48UpdateCounts(); return this.mcV48Ecowitt; }
  get conteggioMeteoNetwork(): number { this.mcV48UpdateCounts(); return this.mcV48MeteoNetwork; }

  cambiaRete(value: string): void {
    this.reteSelezionata = this.retiDisponibili.some(r => r.valore === value) ? value : 'Tutte';
    // Il cambio rete non modifica i filtri geografici correnti.
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }

  /** I conteggi vengono calcolati soltanto quando arrivano nuovi dati. */
  private aggiornaStatisticheRegioni(): void {
    const conteggi: Record<string, number> = {};
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && this.aggregazioneV68.gruppoRete(s) !== this.reteSelezionata) continue;
      const regione = this.aggregazioneV68.regioneStazione(s);
      conteggi[regione] = (conteggi[regione] || 0) + 1;
    }
    this.regioniDisponibili = this.regioni.map(nome => ({
      nome, numero: conteggi[nome] || 0
    }));
  }

  /** Le province si ricalcolano solo al cambio di regione o di dati. */
  private aggiornaStatisticheProvince(): void {
    const conteggi: Record<string, number> = {};
    let nonDeterminate = 0;
    let totale = 0;
    for (const s of this.tutteLeStazioni) {
      if (this.reteSelezionata !== 'Tutte' && this.aggregazioneV68.gruppoRete(s) !== this.reteSelezionata) continue;
      if (this.regioneSelezionata !== 'Tutte' &&
        this.aggregazioneV68.regioneStazione(s) !== this.regioneSelezionata) continue;
      totale++;
      const provincia = this.aggregazioneV68.codiceProvincia(s);
      if (provincia) conteggi[provincia] = (conteggi[provincia] || 0) + 1;
      else nonDeterminate++;
    }
    this.totaleRegione = totale;
    // Come prima, se sono selezionate tutte le regioni, si offre
    // "Provincia non determinata"; il filtro provincia e' soprattutto regionale.
    const elenco = provinceDellaRegione(this.regioneSelezionata);
    this.provinceDisponibili = elenco.map(p => ({
      codice: p.codice, nome: p.nome, numero: conteggi[p.codice] || 0
    }));
    if (nonDeterminate || this.provinciaSelezionata === 'ND') {
      this.provinceDisponibili.push({
        codice: 'ND', nome: 'Provincia non determinata', numero: nonDeterminate
      });
    }
  }

  get etichettaOrdinamento(): string { return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || ''; }
  get nomeProvinciaSelezionata(): string {
    if (this.provinciaSelezionata === 'Tutte') return 'Tutte le province';
    const p = this.provinceDisponibili.find(v => v.codice === this.provinciaSelezionata);
    return p ? p.nome + (p.codice === 'ND' ? '' : ' (' + p.codice + ')') : 'Provincia non determinata';
  }

  cambiaRegione(value: string): void {
    this.regioneSelezionata = value === 'Tutte' || this.regioni.includes(value) ? value : 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  cambiaProvincia(value: string): void {
    this.provinciaSelezionata = value;
    this.aggiornaFiltri();
  }
  esportaAuditV68(): void {
    if (!this.mcIsBrowser || this.caricamentoStazioni) return;
    const dati = {...auditStazioniV68(this.tutteLeStazioni, this.aggregazioneV68),
      pagina:'archivio-stazioni', locale:this.locale, avvisi:this.avvisoStazioni,
      fontiCompletate:this.fontiCompletate, fontiTotali:this.totaleFonti};
    const url = URL.createObjectURL(new Blob([JSON.stringify(dati,null,2)],{type:'application/json'}));
    const a = document.createElement('a'); a.href=url; a.download='audit-stazioni-sticker-v68.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  isRecente(s: StazioneMeteoSticker): boolean {
    return recenteConMisureV69(s, this.sogliaMinuti);
  }
  private confronta(a: StazioneGenerali, b: StazioneGenerali): number {
    const separatore = this.ordinamento.lastIndexOf('-');
    const chiave = this.ordinamento.slice(0, separatore);
    const segno = this.ordinamento.endsWith('-asc') ? 1 : -1;
    if (chiave === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
    const campo = (chiave === 'quota' ? 'quotaM' : chiave) as CampoNumerico;
    const av = this.aggregazioneV68.misura(a, campo), bv = this.aggregazioneV68.misura(b, campo);
    if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
    if (av === null) return 1;
    if (bv === null) return -1;
    return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
  }
  aggiornaFiltri(): void {
    this.limiteVisualizzazione = this.passoVisualizzazione;
    const ricerca = this.aggregazioneV68.normalizza(this.ricercaStazione);
    // Base comune: tutti i filtri ad eccezione della rete.
    const stazioniPerConteggi = this.tutteLeStazioni.filter(s => {
      if (this.regioneSelezionata !== 'Tutte' && this.aggregazioneV68.regioneStazione(s) !== this.regioneSelezionata) return false;
      if (this.provinciaSelezionata !== 'Tutte' &&
        (this.aggregazioneV68.codiceProvincia(s) || 'ND') !== this.provinciaSelezionata) return false;
      if (this.soloRecenti && !this.isRecente(s)) return false;
      if (ricerca && ![s.nome, s.comune, s.provincia, s.codiceStazione, s.fonte, this.aggregazioneV68.regioneStazione(s)]
        .some(v => this.aggregazioneV68.normalizza(v).includes(ricerca))) return false;
      return true;
    });
    this.stazioniFiltrate = stazioniPerConteggi
      .filter(s => this.reteSelezionata === 'Tutte' || this.aggregazioneV68.gruppoRete(s) === this.reteSelezionata)
      .map(s => ({ ...s, recente: this.isRecente(s) }));
    this.stazioniFiltrate.sort((a, b) => this.confronta(a, b));
    this.recenti = this.stazioniFiltrate.filter(s => s.recente === true).length;
    const conteggi: Record<string, number> = {};
    for (const s of stazioniPerConteggi) {
      const gruppo = this.aggregazioneV68.gruppoRete(s);
      conteggi[gruppo] = (conteggi[gruppo] || 0) + 1;
    }
    this.conteggiRete = this.retiDisponibili.map(r => ({ nome: r.valore, numero: conteggi[r.valore] || 0 }));
    this.aggiornaStazioniVisibili();
  }
  resetFiltri(): void {
    this.reteSelezionata = 'Tutte';
    this.regioneSelezionata = 'Tutte';
    this.provinciaSelezionata = 'Tutte';
    this.ricercaStazione = '';
    this.soloRecenti = true;
    this.ordinamento = 'quota-desc';
    this.aggiornaStatisticheRegioni();
    this.aggiornaStatisticheProvince();
    this.aggiornaFiltri();
  }
  private aggiornaStazioniVisibili(): void {
    this.stazioniVisibili = this.stazioniFiltrate.slice(0, this.limiteVisualizzazione);
  }
  mostraAltre(): void {
    this.limiteVisualizzazione += this.passoVisualizzazione;
    this.aggiornaStazioniVisibili();
  }
  alternaStickerStorici(): void {
    this.mostraStickerStorici = !this.mostraStickerStorici;
  }
  trackStazione(_i: number, s: StazioneMeteoSticker): string { return s.id; }
}
