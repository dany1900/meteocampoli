import { scrollToSection } from '../../service/navigation-scroll';
import { inject as mcPeriodicInject, NgZone as McPeriodicZone, ChangeDetectorRef } from '@angular/core';
import { mcPeriodicTimer } from '../../service/meteo-periodic';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { UtiliyService } from '../../service/utiliy.service';
import { SEOService } from '../../service/seoservice.service';
import { Router } from '@angular/router';

interface Misura { valore: number; dataUtc: string; avviso?: string; }
interface Postazione {
  id: string; nome: string; rete: string; tipo: 'costa' | 'boa' | 'mareografo' | 'acqua';
  lat: number; lon: number; aggiornatoUtc: string; profonditaAcquaM?: number;
  valori: Record<string, Misura>; serie: Record<string, Record<string, number>>;
}
interface Dataset { aggiornatoAlle: string; stazioni: Postazione[]; }
interface Risposta { datasets: Record<string, Dataset | null>; }
interface Parametro { key: string; nome: string; unita: string; colore: string; decimali: number; }
interface Punto { t: number; v: number; }

@Component({
    selector: 'app-monitoraggio-mare',
    imports: [CommonModule],
    templateUrl: './monitoraggio-mare.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrls: ['./monitoraggio-mare.component.css']
})
export class MonitoraggioMareComponent implements OnInit, OnDestroy {
  private readonly mcPeriodicZone = mcPeriodicInject(McPeriodicZone);
  private readonly mcCdr = mcPeriodicInject(ChangeDetectorRef);

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  readonly title = 'Monitoraggio Mare, Boe e Maree | Meteo Campoli';
  readonly description = 'Monitora il mare Adriatico. altezza delle onde, maree, temperatura del mare, vento costiero e qualità delle acque.';
  readonly keywords = 'monitoraggio mare Adriatico, boe marine Emilia-Romagna, altezza onde Adriatico, temperatura mare Adriatico, maree, mareografi, meteo costiero, qualità acqua, Porto Garibaldi, boa Calipso, Cervia, Cattolica, MeteoHub, ItaliaMeteo, MAREFE, BOA, Meteo Campoli';
  ogUrl = '';
  readonly ogImage = '';

  private readonly url = '/assets/php/monitoraggio-mare.php';
  private request?: Subscription;
  private timer?: Subscription;
  caricamento = false;
  errore = '';
  mancanti: string[] = [];
  stazioni: Postazione[] = [];
  stazioneId = '';
  parametro = '';
  ore = 24;
  readonly sezioni = [
    { id: 'costa', titolo: '01 · MONITORAGGIO METEO COSTIERO', descrizione: 'Osservazioni meteorologiche lungo la costa.' },
    { id: 'boa', titolo: '02 · MONITORAGGIO BOE MARINE', descrizione: 'Moto ondoso, temperatura dell’acqua e correnti superficiali.' },
    { id: 'mareografo', titolo: '03 · MONITORAGGIO LIVELLO MARINO', descrizione: 'Sensori distinti; livello riferito al datum indicato dalla fonte.' },
    { id: 'acqua', titolo: '04 · QUALITÀ E TEMPERATURA DELL’ACQUA', descrizione: 'Misure fisiche e chimiche delle acque costiere e di transizione.' }
  ];
  readonly parametri: Parametro[] = [
    {key:'aria',nome:'Temperatura aria',unita:'°C',colore:'caldo',decimali:1},
    {key:'umidita',nome:'Umidità',unita:'%',colore:'verde',decimali:0},
    {key:'pressione',nome:'Pressione',unita:'hPa',colore:'viola',decimali:1},
    {key:'vento',nome:'Vento medio 15 min',unita:'km/h',colore:'oro',decimali:1},
    {key:'direzioneVento',nome:'Direzione vento',unita:'°',colore:'oro',decimali:0},
    {key:'raffica',nome:'Raffica 15 min',unita:'km/h',colore:'oro',decimali:1},
    {key:'pioggia15',nome:'Pioggia 15 min',unita:'mm',colore:'blu',decimali:1},
    {key:'onda',nome:'Altezza significativa onde',unita:'m',colore:'blu',decimali:2},
    {key:'ondaMax',nome:'Altezza massima onde',unita:'m',colore:'blu',decimali:2},
    {key:'acqua',nome:'Temperatura acqua',unita:'°C',colore:'blu',decimali:1},
    {key:'periodo',nome:'Periodo medio',unita:'s',colore:'blu',decimali:1},
    {key:'picco',nome:'Periodo di picco',unita:'s',colore:'blu',decimali:1},
    {key:'direzioneOnde',nome:'Direzione onde',unita:'°',colore:'blu',decimali:0},
    {key:'corrente',nome:'Corrente superficiale',unita:'m/s',colore:'verde',decimali:2},
    {key:'direzioneCorrente',nome:'Direzione corrente',unita:'°',colore:'verde',decimali:0},
    {key:'livello',nome:'Livello marino',unita:'cm',colore:'blu',decimali:1},
    {key:'ph',nome:'pH',unita:'',colore:'verde',decimali:1},
    {key:'ossigeno',nome:'Ossigeno disciolto',unita:'mg/L',colore:'verde',decimali:2},
    {key:'saturazione',nome:'Saturazione ossigeno',unita:'%',colore:'verde',decimali:1},
    {key:'salinita',nome:'Salinità (scala fonte)',unita:'',colore:'blu',decimali:2},
    {key:'conducibilita',nome:'Conducibilità (valore fonte)',unita:'',colore:'viola',decimali:3},
    {key:'torbidita',nome:'Torbidità (valore fonte)',unita:'',colore:'oro',decimali:1},
    {key:'livelloIdrico',nome:'Livello idrometrico',unita:'cm',colore:'blu',decimali:1},
    {key:'livelloMedio',nome:'Livello medio 10 min',unita:'cm',colore:'blu',decimali:1},
    {key:'rafficaPersistente',nome:'Raffica persistente 1 h',unita:'km/h',colore:'oro',decimali:1},
    {key:'ariaMedia15',nome:'Temperatura media 15 min',unita:'°C',colore:'caldo',decimali:1},
    {key:'ariaMin15',nome:'Temperatura minima 15 min',unita:'°C',colore:'caldo',decimali:1},
    {key:'ariaMax15',nome:'Temperatura massima 15 min',unita:'°C',colore:'caldo',decimali:1}
  ];
  constructor(
    private http: HttpClient,
    public utilityService: UtiliyService,
    private seo: SEOService,
    private router: Router
  ) {
    this.configuraSeo();
  }

  private configuraSeo(): void {
    // Durante l’attivazione della rotta, Router.url può ancora riferirsi
    // alla pagina precedente: privilegiare la destinazione della navigazione.
    const navigazione = this.router.getCurrentNavigation();
    const percorso = navigazione?.finalUrl
      ? this.router.serializeUrl(navigazione.finalUrl)
      : this.router.url;
    this.ogUrl = 'https://meteocampoli.altervista.org' + percorso.split(/[?#]/)[0];
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    if (!this.mcIsBrowser) { return; }
    this.aggiorna();
    this.timer = mcPeriodicTimer(this.mcPeriodicZone, 300000, 300000).subscribe(() => this.aggiorna());
    try {
      this.utilityService.scrollToSpecifyPosition();
    } catch (error) {
      console.warn('[MONITORAGGIO MARE] Errore scroll:', error);
    }
  }
  ngOnDestroy(): void { this.timer?.unsubscribe(); this.request?.unsubscribe(); }
  aggiorna(): void {
    if (!this.mcIsBrowser) { return; }
    if (this.caricamento) return;
    this.caricamento = true; this.errore = '';
    this.mcCdr.markForCheck();
    this.request = this.http.get<Risposta>(this.url).subscribe({next: r => {
        const datasets = r.datasets || {};
        this.mancanti = ['marefe','boa'].filter(k => !datasets[k]?.stazioni?.length);
        this.stazioni = ['marefe','boa'].reduce((a: Postazione[],k) => a.concat(datasets[k]?.stazioni || []), []);
        if (!this.stazioni.some(s => s.id === this.stazioneId)) this.stazioneId = this.stazioni[0]?.id || '';
        this.verificaParametro(); this.caricamento = false;
        this.mcCdr.markForCheck();
      },error: () => { this.errore = 'Cache non raggiungibile. Eventuali dati precedenti restano visibili.'; this.caricamento = false; this.mcCdr.markForCheck(); }});
  }
  perTipo(tipo: string): Postazione[] { return this.stazioni.filter(s => this.misure(s, tipo).length > 0); }
  misure(s: Postazione, tipo?: string): Parametro[] {
    const gruppi: Record<string, string[]> = {
      costa: ['aria','umidita','pressione','vento','direzioneVento','raffica','pioggia15','rafficaPersistente','ariaMedia15','ariaMin15','ariaMax15'],
      boa: ['onda','ondaMax','periodo','picco','direzioneOnde','corrente','direzioneCorrente','acqua'],
      mareografo: ['livello','livelloMedio','livelloIdrico'],
      acqua: ['acqua','ph','ossigeno','saturazione','salinita','conducibilita','torbidita']
    };
    if (tipo === 'boa' && s.tipo !== 'boa') return [];
    if (tipo === 'acqua' && s.rete !== 'marefe') return [];
    return this.parametri.filter(p => s.valori[p.key] != null && (!tipo || gruppi[tipo]?.includes(p.key)));
  }
  ultimaSezione(s: Postazione, tipo: string): string {
    const times = this.misure(s, tipo).map(p => s.valori[p.key].dataUtc).sort();
    return times[times.length - 1] || s.aggiornatoUtc;
  }
  get selezionata(): Postazione | undefined { return this.stazioni.find(s => s.id === this.stazioneId); }
  get opzioniParametri(): Parametro[] { return this.selezionata ? this.misure(this.selezionata) : []; }
  get parametroAttivo(): Parametro | undefined { return this.parametri.find(p => p.key === this.parametro); }
  cambiaStazione(id: string): void { this.stazioneId = id; this.verificaParametro(); }
  vaiAllaSezione(id: string): void { if (typeof document !== 'undefined') scrollToSection(document.getElementById(id)); }
  mostraGrafico(id: string): void { this.cambiaStazione(id); this.vaiAllaSezione('mm-storico'); }
  dataTimestamp(t: number): string { return this.data(new Date(t * 1000).toISOString()); }
  verificaParametro(): void { if (!this.opzioniParametri.some(p => p.key === this.parametro)) this.parametro = this.opzioniParametri[0]?.key || ''; }
  data(v?: string): string { if (!v || !Number.isFinite(Date.parse(v))) return 'N/D'; return new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(v)); }
  valore(v: number, p: Parametro): string { return new Intl.NumberFormat('it-IT',{minimumFractionDigits:p.decimali,maximumFractionDigits:p.decimali}).format(v) + ' ' + p.unita; }
  recente(v: string): boolean { const age = Date.now()-Date.parse(v); return age >= -300000 && age <= 5400000; }
  get punti(): Punto[] {
    const serie = this.selezionata?.serie[this.parametro] || {};
    const fine = Date.now()/1000;
    return Object.keys(serie).map(k=>({t:Number(k),v:serie[k]})).filter(p=>Number.isFinite(p.t)&&Number.isFinite(p.v)&&p.t>=fine-this.ore*3600&&p.t<=fine+300).sort((a,b)=>a.t-b.t);
  }
  get limiti(): {min:number; max:number} { const v=this.punti.map(p=>p.v); if(!v.length)return {min:0,max:1}; const min=Math.min(...v),max=Math.max(...v); const pad=max===min?Math.max(.1,Math.abs(min)*.02):(max-min)*.08; return {min:min-pad,max:max+pad}; }
  get grafico(): {path:string; x:number; y:number; t:number; v:number}[] {
    const pts=this.punti, l=this.limiti; if(!pts.length)return [];
    const start=Date.now()/1000-this.ore*3600; const end=start+this.ore*3600;
    const steps=pts.slice(1).map((p,i)=>p.t-pts[i].t).sort((a,b)=>a-b); const gap=steps.length?Math.max(900,steps[Math.floor(steps.length/2)]*2.5):900;
    return pts.map((p,i)=>{const x=62+Math.max(0,Math.min(1,(p.t-start)/(end-start)))*706;const y=20+(l.max-p.v)/(l.max-l.min)*220;return {...p,x,y,path:(i===0||p.t-pts[i-1].t>gap||((this.parametroAttivo?.unita==='°')&&Math.abs(p.v-pts[i-1].v)>180)?'M':'L')+x.toFixed(2)+' '+y.toFixed(2)};});
  }
  get tracciato(): string { return this.grafico.map(p=>p.path).join(' '); }
  get tacche(): {y:number;label:string}[] { const l=this.limiti; return Array.from({length:5},(_,i)=>({y:20+i*55,label:(l.max-(l.max-l.min)*i/4).toLocaleString('it-IT',{maximumFractionDigits:2})})); }
  get tempi(): {x:number;label:string}[] { const now=Date.now(); return Array.from({length:5},(_,i)=>({x:62+i*176.5,label:new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}).format(new Date(now-(4-i)*this.ore*900000))})); }
  trackStazione(_i:number,s:Postazione):string {return s.id;}
}
