import {Component, Input, OnInit, OnDestroy, Inject, PLATFORM_ID, NgZone, ChangeDetectionStrategy, ChangeDetectorRef, inject} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {Subject, timer, EMPTY} from 'rxjs';
import {takeUntil, exhaustMap, catchError, finalize, timeout, map} from 'rxjs/operators';
import {SEOService} from '../../service/seoservice.service';
interface Misura { valore: number | null; ora: string | null; }
interface Serie { tempo: number; valore: number; }
interface Grafico { nome:string; unita:string; linee:string[]; ticks:{y:number;label:string}[]; punti:{x:number;y:number}[]; min:number; max:number; }
interface Barra { x:number; y:number; width:number; height:number; label:string; zero:boolean; }
interface Dati { rilevazione: string | null; quota: number | null; misure: {[key:string]:Misura}; oggi: {[key:string]:number|null}; giorno:string; serie:{temp:Serie[];ur:Serie[]}; pioggiaIntervalli:{inizio:number;fine:number;mm:number}[]; inizio:number; fine:number; coperturaMinuti:number; ciclo:string|null; archivioDisponibile:boolean; }
@Component({
    selector: 'mc-stazione-lazio', templateUrl: './stazione-lazio.component.html', styleUrls: ['./stazione-lazio.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StazioneLazioComponent implements OnInit, OnDestroy {
  private readonly mcCdr = inject(ChangeDetectorRef);
  @Input() stazione = 'cicerone';
  dati: Dati | null = null;
  sensori: Array<{key:string;nome:string;unita:string}> = [];
  statistiche: Array<{key:string;nome:string;unita:string}> = [];
  charts: Grafico[] = [];
  barre: Barra[] = [];
  rainTicks: {y:number;label:string}[] = [];
  rainTotal = 0;
  rainCoverage = 0;
  errore = ''; caricamento = true;
  private stop$ = new Subject<void>(); private refresh$ = new Subject<void>();
  readonly campi = [{key:'ur',nome:'Umidità',unita:'%'},{key:'pressione',nome:'Pressione alla stazione',unita:'hPa'},{key:'vento',nome:'Vento',unita:'km/h'},{key:'direzione',nome:'Direzione vento',unita:'°'},{key:'pioggiaOra',nome:'Pioggia ultima ora',unita:'mm'}];
  readonly stats = [{key:'tempMin',nome:'Minima',unita:'°C'},{key:'tempMax',nome:'Massima',unita:'°C'},{key:'tempMedia',nome:'Media',unita:'°C'},{key:'urMin',nome:'Umidità min',unita:'%'},{key:'urMax',nome:'Umidità max',unita:'%'},{key:'pioggia',nome:'Pioggia oggi (parziale)',unita:'mm'}];
  readonly grafici: Array<{key:'temp'|'ur';nome:string;unita:string}> = [{key:'temp',nome:'Temperatura',unita:'°C'},{key:'ur',nome:'Umidità',unita:'%'}];
  constructor(private http:HttpClient, private seo:SEOService,@Inject(PLATFORM_ID) private platform:Object, private zone:NgZone) {}
  get nome():string {return this.stazione==='cicerone'?'Cicerone':'San Pancrazio';}
  ngOnInit():void {
    this.seo.updateMetaInfo('Stazione Meteo '+this.nome+' - Meteo Campoli','Dati osservati e andamento delle ultime 24 ore della stazione '+this.nome,'meteo '+this.nome,'https://meteocampoli.altervista.org/dati-attuali/'+this.stazione,'');
    this.seo.cleanCanonicalUrl(); this.seo.setCanonicalURL();
    if (!isPlatformBrowser(this.platform)) { this.caricamento = false; return; }
    this.refresh$.pipe(exhaustMap(()=>{
      this.caricamento=true; this.errore=''; this.mcCdr.markForCheck();
      return this.http.get<Dati>('/assets/php/stazioni-lazio-attuali.php?stazione='+encodeURIComponent(this.stazione)+'&ngsw-bypass=1').pipe(timeout(15000),map(d => {
        if (!d || !d.misure || !d.oggi || !d.serie || !Array.isArray(d.serie.temp) || !Array.isArray(d.serie.ur) || !Array.isArray(d.pioggiaIntervalli)) {
          throw new Error('Risposta stazione non valida');
        }
        return d;
      }),catchError(()=>{this.errore='Dati non disponibili. Riprova.'; return EMPTY;}),finalize(()=>{this.caricamento=false; this.mcCdr.markForCheck();}));
    }),takeUntil(this.stop$)).subscribe(d=>{this.dati=d; this.preparaGrafici(d); this.mcCdr.markForCheck();});
    this.zone.runOutsideAngular(() => {
      timer(0,60000).pipe(takeUntil(this.stop$)).subscribe(() => this.zone.run(() => this.aggiorna()));
    });
  }
  aggiorna():void {this.refresh$.next();}
  ngOnDestroy():void {this.stop$.next();this.stop$.complete();this.refresh$.complete();}
  fmt(v:number|null|undefined):string {return typeof v==='number' && Number.isFinite(v)?v.toLocaleString('it-IT',{maximumFractionDigits:1,minimumFractionDigits:1}):'N/D';}
  ora(v:string|null|undefined):string {return v?new Date(v).toLocaleString('it-IT',{timeZone:'Europe/Rome',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'N/D';}
  oraTimestamp(t:number):string {return this.ora(new Date(t*1000).toISOString());}
  get stato():string {const t=Date.parse(this.dati?.rilevazione||''); const m=(Date.now()-t)/60000;return !Number.isFinite(m)||m>60?'non recente':m>30?'in ritardo':'recente';}
  disponibile(v:number|null|undefined):boolean {return typeof v==='number' && Number.isFinite(v);}
  private preparaGrafici(d:Dati):void {
    this.sensori=this.campi.filter(c=>this.disponibile(d.misure[c.key]?.valore));
    this.statistiche=this.stats.filter(c=>c.key!=='tempMin' && c.key!=='tempMax' && this.disponibile(d.oggi[c.key]));
    const x=(t:number)=>65+Math.max(0,Math.min(1,(t-d.inizio)/Math.max(1,d.fine-d.inizio)))*655;
    this.charts=[];
    for(const g of this.grafici) {
      const samples=d.serie[g.key].filter(v=>Number.isFinite(v.tempo)&&Number.isFinite(v.valore)).slice().sort((a,b)=>a.tempo-b.tempo);
      if(!samples.length) continue;
      const values=samples.map(v=>v.valore), min=Math.min(...values), max=Math.max(...values);
      const range=Math.max(g.key==='ur'?5:1,max-min);
      const step=Math.pow(10,Math.floor(Math.log10(range/4)));
      const tickStep=Math.ceil(range/4/step)*step;
      let low=Math.floor(min/tickStep)*tickStep, high=Math.ceil(max/tickStep)*tickStep;
      if(high<=low) high=low+tickStep;
      if(high-low<tickStep*2) {low-=tickStep;high+=tickStep;}
      const y=(v:number)=>190-(v-low)/(high-low)*166;
      const ticks:{y:number;label:string}[]=[];
      for(let i=0;i<=Math.round((high-low)/tickStep);i++) {const v=low+i*tickStep;ticks.push({y:y(v),label:this.fmt(v)});}
      const groups:string[][]=[]; let last=-Infinity;
      const points=samples.map(v=>({x:x(v.tempo),y:y(v.valore)}));
      samples.forEach((v,i)=>{if(!groups.length||v.tempo-last>3600)groups.push([]);groups[groups.length-1].push(points[i].x.toFixed(2)+','+points[i].y.toFixed(2));last=v.tempo;});
      this.charts.push({nome:g.nome,unita:g.unita,min,max,ticks,linee:groups.filter(a=>a.length>1).map(a=>a.join(' ')),punti:points});
    }
    const rain=d.pioggiaIntervalli.filter(r=>Number.isFinite(r.mm)&&r.mm>=0&&Number.isFinite(r.inizio)&&Number.isFinite(r.fine)&&r.fine>r.inizio);
    this.rainTotal=rain.reduce((sum,r)=>sum+r.mm,0);
    this.rainCoverage=Math.round(rain.reduce((sum,r)=>sum+Math.max(0,Math.min(d.fine,r.fine)-Math.max(d.inizio,r.inizio)),0)/60);
    const top=Math.max(1,Math.ceil(Math.max(0,...rain.map(r=>r.mm))));
    this.rainTicks=[0,0.25,0.5,0.75,1].map(f=>({y:190-f*166,label:this.fmt(top*f)}));
    this.barre=rain.map(r=>{const h=r.mm/top*166;return {x:x(r.inizio),y:190-h,width:Math.max(0.1,x(r.fine)-x(r.inizio)),height:h,label:this.oraTimestamp(r.inizio)+' – '+this.oraTimestamp(r.fine)+': '+this.fmt(r.mm)+' mm',zero:r.mm===0};});
  }
}
