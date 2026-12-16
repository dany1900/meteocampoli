import { WEBCAM_COORDINATE_V69 } from './geo-webcam-v69';
import { historyPalette } from '../shared/storico-stazione/storico-palette';
import { GeoLocator, geoKey, GeoHit } from './geo-locator';
import { afterNextRender, ChangeDetectorRef, ChangeDetectionStrategy, NgZone, Component, ElementRef, OnDestroy, ViewChild, ViewEncapsulation, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';
import type { Map as GLMap, GeoJSONSource } from 'maplibre-gl';
import { webcamSources, stationSources } from './geo-sources';
import { caricaStazioniEcowitt } from '../shared/sticker-meteo/ecowitt-stazioni.adapter';
import { conMappaturaMeteoNetwork } from '../shared/sticker-meteo/meteonetwork-stazioni.loader';
import type { AggregazioneStazioniV68, StazioneGenerali, FonteGenerali } from '../stazioni-meteo/italia-meteo/stazioni-aggregazione-v68';
import { selezionaWebcamItaliaV68 } from '../shared/webcam-dashboard/webcam-archive-v68';
import { SEOService } from '../service/seoservice.service';

type Mode = 'webcam'|'meteo'|'tutti';
type Point = {id:string; kind:'webcam'|'meteo'; name:string; region:string; archiveRegionV82?:string; source:string; altitude:number|null; lng?:number; lat?:number; approx:boolean; geoMethod?:string; province?:string; comune?:string; network?:string; image?:string; link?:string; windy?:boolean; observed?:string; snapshot?:boolean; haMisureV69?:boolean; cacheObsoletaV68?:boolean; rawIdV68?:string; stationIdV68?:string; sourceKeyV68?:string; pressureMslV70?:number; values:Record<string,number|null>};
type RigaGeoV68 = StazioneGenerali & { pointV68:Point; sourceKeyV68:string };
type Town = {nome:string; provincia:string; regione:string; lat:number; lng:number};
const metrics = [ ['temperaturaC','Temperatura','°C'], ['minimaC','Minima','°C'], ['massimaC','Massima','°C'], ['pioggiaOggiMm','Pioggia','mm'], ['rainRateMmH','Rain rate','mm/h'], ['ventoKmh','Vento','km/h'], ['rafficaMassimaOggiKmh','Raffica','km/h'], ['umiditaPct','Umidità','%'], ['pressioneHpa','Pressione','hPa'] ];
const seoMetricsV64 = [{"slug": "temperature", "metric": "temperaturaC", "title": "Mappa Temperature Italia Oggi – Dati in Tempo Reale", "heading": "Temperature in Italia", "description": "Consulta le temperature osservate dalle stazioni meteo italiane, confronta le zone più fredde e calde e consulta gli ultimi dati disponibili.", "info": "Temperature dell’aria in °C: confronta gli ultimi valori osservati dalle stazioni. Le classifiche mostrano sia il freddo sia il caldo.", "order": "both", "subtitle": "Temperature attuali e zone più fredde e calde."}, {"slug": "minime", "metric": "minimaC", "title": "Temperature Minime Oggi in Italia – Mappa Live", "heading": "Minime oggi in Italia", "description": "Scopri le temperature minime giornaliere in Italia, le località più fredde e le possibili gelate attraverso le osservazioni delle stazioni meteo.", "info": "Minime giornaliere in °C riportate dalle reti: il periodo di riferimento dipende dalla fonte. I valori sotto zero segnalano possibili gelate.", "order": "asc", "subtitle": "Temperature minime giornaliere e località più fredde."}, {"slug": "massime", "metric": "massimaC", "title": "Temperature Massime Oggi in Italia – Mappa Live", "heading": "Massime oggi in Italia", "description": "Consulta la mappa delle temperature massime giornaliere in Italia e confronta le località più calde con i dati delle stazioni meteorologiche.", "info": "Massime giornaliere in °C riportate dalle reti: confronta i picchi di temperatura, tenendo conto della quota e del periodo della fonte.", "order": "desc", "subtitle": "Temperature massime giornaliere e località più calde."}, {"slug": "pioggia", "metric": "pioggiaOggiMm", "title": "Mappa Pioggia Italia Oggi – Accumuli in Tempo Reale", "heading": "Pioggia oggi in Italia", "description": "Mappa degli accumuli di pioggia giornalieri in Italia: confronta le precipitazioni in millimetri e le stazioni con i maggiori quantitativi.", "info": "Pioggia cumulata in mm nel periodo giornaliero della fonte: non è un radar né una previsione. I valori nulli non equivalgono a zero.", "order": "desc", "subtitle": "Accumuli giornalieri di pioggia in millimetri."}, {"slug": "vento", "metric": "ventoKmh", "title": "Mappa Vento Italia – Velocità in Tempo Reale", "heading": "Vento in Italia", "description": "Consulta la velocità del vento osservata dalle stazioni meteo italiane e confronta le località più ventose sulla mappa interattiva.", "info": "Velocità del vento in km/h riportata dalle stazioni. L’intervallo di media può variare secondo la rete; non coincide con la raffica massima.", "order": "desc", "subtitle": "Velocità del vento osservata dalle stazioni."}, {"slug": "raffiche", "metric": "rafficaMassimaOggiKmh", "title": "Raffiche di Vento Oggi in Italia – Mappa Live", "heading": "Raffiche oggi in Italia", "description": "Mappa delle raffiche massime giornaliere in Italia: osserva i picchi di vento in km/h e confronta le stazioni con le raffiche più intense.", "info": "Raffiche massime giornaliere in km/h secondo la fonte: indicano picchi di vento, non velocità sostenute né una previsione.", "order": "desc", "subtitle": "Raffiche massime giornaliere in km/h."}, {"slug": "umidita", "metric": "umiditaPct", "title": "Mappa Umidità Italia in Tempo Reale", "heading": "Umidità in Italia", "description": "Confronta l’umidità relativa dell’aria in Italia con le osservazioni delle stazioni meteo e individua le aree più secche e più umide.", "info": "Umidità relativa in percentuale: dipende anche dalla temperatura. Le classifiche confrontano i valori più bassi e più alti disponibili.", "order": "both", "subtitle": "Umidità relativa osservata dalle stazioni."}, {"slug": "pressione", "metric": "pressioneHpa", "title": "Mappa Pressione Atmosferica Italia in Tempo Reale", "heading": "Pressione in Italia", "description": "Consulta la pressione atmosferica delle stazioni meteo italiane in hPa, con mappa interattiva e confronto degli ultimi valori disponibili.", "info": "Pressione in hPa come riportata dalle reti. Le misure alla quota della stazione e quelle ridotte al livello del mare non sono direttamente confrontabili; verifica la fonte.", "order": "none", "subtitle": "Pressione atmosferica in hPa, secondo le reti."}];
const norm = (v:unknown) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const regionKey = (v:unknown) => {const n=norm(v);return n.startsWith('trentinoaltoadige')||n==='sudtirol'?'trentinoaltoadige':n.startsWith('valledaosta')?'valledaosta':n.startsWith('friuliveneziagiulia')?'friuliveneziagiulia':n;};
const num = (v:unknown):number|null => (typeof v==='number'||typeof v==='string' && v.trim()!=='') && Number.isFinite(Number(v)) ? Number(v):null;
const valid = (lat:unknown,lng:unknown) => num(lat)!==null && num(lng)!==null && Number(lat)>=35 && Number(lat)<=48 && Number(lng)>=5 && Number(lng)<=20;
const safeUrl = (v:unknown):string|undefined => typeof v==='string' && /^https:\/\//i.test(v)?v:undefined;
@Component({selector:'mc-geoexplorer', standalone:true, imports:[RouterLink], templateUrl:'./geoexplorer.component.html', styleUrls:['./geoexplorer.component.css'], encapsulation:ViewEncapsulation.None, changeDetection:ChangeDetectionStrategy.OnPush})
export class GeoExplorerComponent implements OnDestroy {
  private readonly provinceRegionsV82: Record<string,string> = Object.fromEntries(Object.entries({
    'Piemonte':'AL AT BI CN NO TO VB VC', 'Valle d’Aosta':'AO', 'Lombardia':'BG BS CO CR LC LO MB MI MN PV SO VA',
    'Trentino-Alto Adige':'BZ TN', 'Veneto':'BL PD RO TV VE VI VR', 'Friuli-Venezia Giulia':'GO PN TS UD',
    'Liguria':'GE IM SP SV', 'Emilia-Romagna':'BO FC FE MO PC PR RA RE RN', 'Toscana':'AR FI GR LI LU MS PI PO PT SI',
    'Umbria':'PG TR', 'Marche':'AN AP FM MC PU', 'Lazio':'FR LT RI RM VT', 'Abruzzo':'AQ CH PE TE', 'Molise':'CB IS',
    'Campania':'AV BN CE NA SA', 'Puglia':'BA BR BT FG LE TA', 'Basilicata':'MT PZ', 'Calabria':'CZ CS KR RC VV',
    'Sicilia':'AG CL CT EN ME PA RG SR TP', 'Sardegna':'CA NU OR SS SU CI VS OG OT'
  }).flatMap(([region,codes])=>codes.split(' ').map(code=>[code,region])));
  private normalizeRegionV82(p:Point){
    const explicit=String(p.province||'').trim().toUpperCase();
    const fromName=p.name.match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase()||'';
    const code=this.provinceRegionsV82[explicit]?explicit:this.provinceRegionsV82[fromName]?fromName:'';
    if(code){p.province=code;p.region=this.provinceRegionsV82[code];}
  }
  sourceUrlV82(p:Point):string|null {
    const raw=String(p.source||'').trim();
    const domain=/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s]*)?$/i;
    const candidate=/^https?:\/\//i.test(raw)?raw:domain.test(raw)?'https://'+raw:p.link;
    if(!candidate)return null;
    try{const u=new URL(candidate);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:null;}catch{return null;}
  }


    observedDateV814(value?: string): string {
        if (!value) return '';
        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) return '';

        return new Intl.DateTimeFormat('it-IT', {
            timeZone: 'Europe/Rome',
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(date);
    }

    observedTimeV814(value?: string): string {
        if (!value) return '';
        const date = new Date(value);
        if (!Number.isFinite(date.getTime())) return '';

        return new Intl.DateTimeFormat('it-IT', {
            timeZone: 'Europe/Rome',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23'
        }).format(date);
    }

  @ViewChild('mapHost') mapHost!:ElementRef<HTMLDivElement>;
  @ViewChild('shell') shell!:ElementRef<HTMLElement>;
  private readonly zone=inject(NgZone); private readonly http=inject(HttpClient); private readonly cdr=inject(ChangeDetectorRef); private readonly route=inject(ActivatedRoute); private readonly seo=inject(SEOService);
  private map?:GLMap; private disposed=false; private mapReady=false; private resize?:ResizeObserver;
  private locator=new GeoLocator([]); private staticGeo:Record<string,GeoHit>={}; private knownRegions=new Set<string>(); private towns:Town[]=[]; private overrides:Record<string,{lat:number;lng:number}>={}; private townsByProvince=new Map<string,Town[]>(); private townsByName=new Map<string,Town[]>();
  private camerasLoaded=false; private stationsLoaded=false; private loadingCameras=false; private loadingStations=false; private timer?:ReturnType<typeof setInterval>;
  private cameras:Point[]=[]; private stations:Point[]=[]; private failed:string[]=[];
  mode:Mode=this.route.snapshot.data['geoMode']||'tutti'; metrics=metrics; metric: string=this.route.snapshot.data['geoMetricV64'] || 'temperaturaC'; search=''; region=''; minimum=0; exactOnly=false; selected?:Point; error=''; status='Inizializzazione cartografia…'; full=false; tilted=false; favorites=new Set<string>(); onlyFavorites=false; imageFailed=false; imageVersion=0; shown:Point[]=[]; located=0; regions:string[]=[]; limit=80; mapNotice='';

  readonly seoLinksV64=seoMetricsV64;
  readonly seoPageV64=seoMetricsV64.find(p=>p.metric===this.route.snapshot.data['geoMetricV64']);
  get showSeoLinksV64(){return !!this.seoPageV64||this.route.snapshot.data['geoMode']==='meteo';}
  seoRanksV64:{label:string;points:Point[]}[]=[];
  seoCountV65=0;
  get activeMetricPageV65(){return this.seoLinksV64.find(p=>p.metric===this.metric);}
  get displaySeoPageV66(){return this.seoPageV64 && this.mode!=='webcam' ? this.activeMetricPageV65 : undefined;}
  get headerMetricV67(){return this.mode!=='webcam' && (this.interpolateV70 || this.seoPageV64 || this.metric!=='temperaturaC') ? this.activeMetricPageV65 : undefined;}
  readonly sortOptionsV86 = [
    {id:'none',label:'Nessuno',metric:'',ascending:false},
    {id:'temp-low',label:'Temperature più basse',metric:'temperaturaC',ascending:true},
    {id:'temp-high',label:'Temperature più alte',metric:'temperaturaC',ascending:false},
    {id:'min-low',label:'Minime più basse',metric:'minimaC',ascending:true},
    {id:'max-high',label:'Massime più alte',metric:'massimaC',ascending:false},
    {id:'rain-high',label:'Pioggia maggiore',metric:'pioggiaOggiMm',ascending:false},
    {id:'wind-high',label:'Vento più forte',metric:'ventoKmh',ascending:false},
    {id:'gust-high',label:'Raffiche più forti',metric:'rafficaMassimaOggiKmh',ascending:false},
    {id:'humidity-low',label:'Umidità più bassa',metric:'umiditaPct',ascending:true},
    {id:'humidity-high',label:'Umidità più alta',metric:'umiditaPct',ascending:false},
    {id:'pressure-low',label:'Pressione più bassa',metric:'pressioneHpa',ascending:true},
    {id:'pressure-high',label:'Pressione più alta',metric:'pressioneHpa',ascending:false}
  ];
  sortV86='none';
  get activeSortV86(){return this.mode==='webcam'?undefined:this.sortOptionsV86.find(o=>o.id===this.sortV86&&o.metric===this.metric);}
  get nationalSortV86(){return !!this.activeSortV86&&!this.nearbyCenterV71&&!this.groupKeys.length;}
  private rankCacheV86?:{shown:Point[];id:string;rows:Point[]};
  private markerPriorityV88(p:Point):number {
    const order=this.activeSortV86;
    const value=p.values[this.metric];
    // In overlap mode MapLibre draws larger sort keys above smaller keys.
    if(order&&p.kind==='meteo'&&typeof value==='number'&&Number.isFinite(value)&&this.fresh(p))return order.ascending?-value:value;
    return p.source==='Ecowitt'?0:1;
  }
  private rankedV86():Point[]{
    const order=this.activeSortV86;if(!order)return [];
    const c=this.rankCacheV86;if(c&&c.shown===this.shown&&c.id===order.id)return c.rows;
    const rows=this.shown.filter(p=>p.kind==='meteo'&&this.fresh(p)&&typeof p.values[order.metric]==='number'&&Number.isFinite(p.values[order.metric]));
    rows.sort((a,b)=>(order.ascending?1:-1)*(a.values[order.metric]!-b.values[order.metric]! )||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
    this.rankCacheV86={shown:this.shown,id:order.id,rows};return rows;
  }
  setSortV86(id:string){
    const order=this.sortOptionsV86.find(o=>o.id===id);if(!order)return;
    this.sortV86=order.id;this.rankCacheV86=undefined;this.listCacheV42=undefined;
    this.clearGroup();this.panelOpen=true;
    if(order.metric)this.setMetric(order.metric);else{this.applyDensity();this.refresh();}
  }
  get listOrderV65(){if(this.nearbyCenterV71)return 'Distanza crescente dal punto selezionato';if(this.nationalSortV86)return this.activeSortV86!.label+' · tutte le aree filtrate';return this.mode!=='meteo'||this.metric==='pressioneHpa'?'':this.metric==='minimaC'?'Minime più basse prima':['temperaturaC','umiditaPct'].includes(this.metric)?'Estremi bassi e alti prima':'Valori più alti prima';}
  private updateSeoRanksV64(){
    const page=this.displaySeoPageV66;
    this.seoCountV65=0;
    this.seoRanksV64=[];
    if(!page)return;
    const valid=this.stations.filter(p=>this.fresh(p)&&typeof p.values[page.metric]==='number'&&Number.isFinite(p.values[page.metric]));
    this.seoCountV65=valid.length;
    if(page.order==='none')return;
    valid.sort((a,b)=>a.values[page.metric]!-b.values[page.metric]!||a.name.localeCompare(b.name));
    const low={label:'Valori più bassi',points:valid.slice(0,10)};
    const high={label:'Valori più alti',points:valid.slice(-10).reverse()};
    this.seoRanksV64=page.order==='both'?[low,high]:page.order==='asc'?[low]:[high];
  }
  seoValueV64(p:Point):string {
    const key=this.displaySeoPageV66?.metric;
    if(!key)return '—';
    const value=p.values[key];
    return typeof value==='number'&&this.fresh(p)?this.numberFormatV40.format(value)+' '+(metrics.find(m=>m[0]===key)?.[2]||''):'—';
  }
  get loading(){return this.loadingCameras||this.loadingStations;}

  get modeLabel(){return this.interpolateV70?'Mappe interpolate':this.mode==='webcam'?'Webcam':this.mode==='meteo'?'Stazioni meteo':'Tutti i livelli';}
  get metricLabel(){return this.metrics.find(m=>m[0]===this.metric)?.[1]||'Temperatura';}
  get basemapLabel(){return this.basemap==='fiord'?'Blu notturno':this.basemap==='liberty'?'Geografica':'Scura';}
  get coverage(){
    const groups=new Map<string,{name:string;total:number;located:number;recent:number;recentAll:number}>();
    for(const p of this.shown){
      const name=p.kind==='meteo'?(p.network||p.source):p.source;
      const g=groups.get(name)||{name,total:0,located:0,recent:0,recentAll:0};
      g.total++;
      const live=p.kind==='meteo'&&this.fresh(p);
      if(live)g.recentAll++;
      if(p.lat!==undefined&&p.lng!==undefined){g.located++;if(live&&p.values[this.metric]!=null)g.recent++;}
      groups.set(name,g);
    }
    return [...groups.values()].sort((a,b)=>b.total-a.total);
  }
  coverageOpen=false;
  // MC_DENSITY_V24_3
  // MC_FIXED_DENSITY_V24_7
  private readonly stationDensity: number = 99; // MC_DENSITY_V97
  private readonly webcamDensity: number = 80;
  // MC_AUTO_DENSITY_V24_2
  // MC_DENSITY_V24_4
  private mobileFullV85():boolean {
    return this.full && typeof window!=='undefined' && window.matchMedia('(pointer: coarse) and (max-width: 1025px), (pointer: coarse) and (max-height: 600px)').matches;
  }
  private applyDensity(){
    const m=this.map;if(!m?.getLayer('meteo-labels'))return;
    const compactV85=this.mobileFullV85();
    const t=(this.stationDensity-1)/99;
    // MC_MARKERS_V24_6: marker size independent of thinning at high density.
    const size=(n:number)=>Math.round(n*(1.55-0.30*t)*10)/10;
    // MC_V46: dimensioni webcam e cluster esplicite.
    const pad=compactV85?0:Math.round(12*(1-t));
    m.setLayoutProperty('meteo-labels','text-size',compactV85?['interpolate',['linear'],['zoom'],4,8,6,9,7,10,10,12,13,14]:['interpolate',['linear'],['zoom'],4,13,6,14,7,16,10,20,13,22]);
    m.setLayoutProperty('meteo-labels','icon-text-fit-padding',compactV85?[.95,.95,.95,.95]:[1.9,3.8,1.9,3.8]);
    m.setPaintProperty('meteo-labels','icon-opacity',1);
    m.setPaintProperty('meteo-labels','text-halo-width',compactV85 ? .7:1.6);
    m.setLayoutProperty('meteo-labels','text-padding',pad);
    m.setLayoutProperty('meteo-labels','icon-padding',pad);
    m.setLayoutProperty('meteo-labels','text-allow-overlap',this.stationDensity>=85);
    m.setLayoutProperty('meteo-labels','icon-allow-overlap',this.stationDensity>=85);
    m.setPaintProperty('meteo-labels','icon-halo-width',compactV85 ? .85:2.25);
    if(m.getLayer('meteo-points')){
      m.setPaintProperty('meteo-points','circle-radius',['case',['get','live'],compactV85?1.5:3,compactV85?2:4]);
      m.setPaintProperty('meteo-points','circle-opacity',['case',['get','live'],compactV85 ? .22:.55,compactV85 ? .35:.65]);
      m.setPaintProperty('meteo-points','circle-stroke-width',['case',['get','approx'],compactV85 ? .5:1,compactV85?1:2]);
    }
    if(m.getLayer('meteo-selected'))m.setPaintProperty('meteo-selected','circle-radius',compactV85?14:35);
    m.setLayoutProperty('meteo-labels','text-ignore-placement',this.stationDensity>=85);
    m.setLayoutProperty('meteo-labels','icon-ignore-placement',this.stationDensity>=85);
    if(m.getLayer('webcam-points'))m.setPaintProperty('webcam-points','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,18,7,23,11,30,14,34]:['interpolate',['linear'],['zoom'],4,16,7,20,11,26,14,29]));
    if(m.getLayer('webcam-labels')){
      m.setLayoutProperty('webcam-labels','text-field','');
      m.setLayoutProperty('webcam-labels','icon-image','mc-camera-v46');
      m.setLayoutProperty('webcam-labels','icon-size',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,1.08,7,1.44,11,1.8,14,2.04]:['interpolate',['linear'],['zoom'],4,0.96,7,1.25,11,1.56,14,1.74]));
      m.setLayoutProperty('webcam-labels','icon-allow-overlap',true);
      m.setLayoutProperty('webcam-labels','icon-ignore-placement',true);
    }
    this.mcAdaptiveWebcamV464(m);
    if(m.getLayer('webcam-count') && m.getLayer('webcam-labels')){
      const layers=m.getStyle().layers ?? [];
      if(layers.findIndex((l: {id:string})=>l.id==='webcam-count') < layers.findIndex((l: {id:string})=>l.id==='webcam-labels')){
        m.moveLayer('webcam-count');
      }
    }
    if(m.getLayer('webcam-clusters')){
      m.setPaintProperty('webcam-clusters','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],18,5,21,10,23,20,26,50,31,100,36],7,['step',['get','point_count'],21,5,24,10,26,20,29,50,34,100,39],10,['step',['get','point_count'],26,5,29,10,31,20,34,50,39,100,44],13,['step',['get','point_count'],28,5,31,10,33,20,36,50,41,100,46]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],16,5,18,10,20,20,23,50,27,100,31],7,['step',['get','point_count'],19,5,21,10,23,20,26,50,30,100,34],10,['step',['get','point_count'],23,5,25,10,27,20,30,50,34,100,38],13,['step',['get','point_count'],25,5,27,10,29,20,32,50,36,100,40]]));
      m.setPaintProperty('webcam-clusters','circle-stroke-width',1.8);
      m.setPaintProperty('webcam-clusters','circle-color',['step',['get','point_count'],'#123e52',5,'#18576e',20,'#176c87',50,'#12778e',100,'#08788b']);
    }
    if(m.getLayer('webcam-halo'))m.setPaintProperty('webcam-halo','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],22,5,24,10,26,20,30,50,34,100,39],7,['step',['get','point_count'],25,5,27,10,29,20,33,50,37,100,42],10,['step',['get','point_count'],30,5,32,10,34,20,38,50,42,100,47],13,['step',['get','point_count'],32,5,34,10,36,20,40,50,44,100,49]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],19,5,21,10,23,20,26,50,30,100,34],7,['step',['get','point_count'],22,5,24,10,26,20,29,50,33,100,37],10,['step',['get','point_count'],26,5,28,10,30,20,33,50,37,100,41],13,['step',['get','point_count'],28,5,30,10,32,20,35,50,39,100,43]]));
    if(m.getLayer('webcam-count')){
      m.setLayoutProperty('webcam-count','text-size',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],18,5,20,10,21,20,22,50,23,100,24],7,['step',['get','point_count'],20,5,22,10,23,20,24,50,25,100,26],10,['step',['get','point_count'],23,5,25,10,26,20,27,50,28,100,29],13,['step',['get','point_count'],24,5,26,10,27,20,28,50,29,100,30]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],16,5,17,10,18,20,19,50,20,100,21],7,['step',['get','point_count'],18,5,19,10,20,20,21,50,22,100,23],10,['step',['get','point_count'],20,5,21,10,22,20,23,50,24,100,25],13,['step',['get','point_count'],21,5,22,10,23,20,24,50,25,100,26]]));
      m.setPaintProperty('webcam-count','text-color','#ffffff');
      m.setPaintProperty('webcam-count','text-halo-color','#082535');
      m.setPaintProperty('webcam-count','text-halo-width',1);
    }
    if(m.getLayer('webcam-group-selected'))m.setPaintProperty('webcam-group-selected','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],23,5,25,10,28,20,31,50,36,100,40],7,['step',['get','point_count'],26,5,28,10,31,20,34,50,39,100,43],10,['step',['get','point_count'],31,5,33,10,36,20,39,50,44,100,48],13,['step',['get','point_count'],33,5,35,10,38,20,41,50,46,100,50]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],20,5,22,10,24,20,27,50,31,100,35],7,['step',['get','point_count'],23,5,25,10,27,20,30,50,34,100,38],10,['step',['get','point_count'],27,5,29,10,31,20,34,50,38,100,42],13,['step',['get','point_count'],29,5,31,10,33,20,36,50,40,100,44]]));
    if(m.getLayer('webcam-selected'))m.setPaintProperty('webcam-selected','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,23,7,28,11,35,14,39]:['interpolate',['linear'],['zoom'],4,21,7,25,11,31,14,34]));
    this.applyDenseStationFilter();
  }
  // MC_DENSITY_V24_5: screen-space thinning independent of MapLibre collision boxes.
  private applyDenseStationFilter(){
    if(this.disposed||!this.map||this.densityFrameV40!==null)return;
    this.densityFrameV40=requestAnimationFrame(()=>{this.densityFrameV40=null;if(!this.disposed)this.applyDenseStationFilterNowV40();});
  }
  private setFilterIfChangedV40(map:GLMap,layer:string,filter:Parameters<GLMap['setFilter']>[1]){
    if(JSON.stringify(map.getFilter(layer))!==JSON.stringify(filter))map.setFilter(layer,filter);
  }
  private applyDenseStationFilterNowV40(){
    const m=this.map;if(!m?.getLayer('meteo-labels'))return;
    if(this.stationDensity<85||this.stationDensity===100){
      this.setFilterIfChangedV40(m,'meteo-labels',['==',['get','live'],true]);return;
    }
    // MC_METRIC_DENSITY_V31
    // MC_METRIC_ZONES_V31_1
    const z=m.getZoom();
    const canvas=m.getCanvas(),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    // MC_V65: moderate density increase at broad zoom; preserve close zoom.
    // MC_DYNAMIC_DENSITY_V97: keep the V96 layout and tighten spacing with zoom.
    // Do not set stationDensity to 100: that bypasses the thinning/ranking path.
    const zoomFactorV97= z<=5 ? .99 : z<=7 ? .99-(z-5)*.015 : z<=9 ? .96-(z-7)*.02 : z<=11 ? .92-(z-9)*.015 : Math.max(.85,.89-(z-11)*.02);
    const factorV85=(this.mobileFullV85() ? (window.matchMedia("(orientation:landscape)").matches ? .55 : .57):1)*.88*zoomFactorV97;
    const stepX=(z<6?36:z<8?42:z<10?50:62)*factorV85,stepY=(z<6?20:z<8?23:z<10?28:34)*factorV85;
    type Candidate={p:Point;x:number;y:number;v:number};
    const candidates:Candidate[]=[];
    for(const p of this.shown){
      const v=p.values[this.metric];
      if(p.kind!=='meteo'||p.lat===undefined||p.lng===undefined||!this.fresh(p)||typeof v!=='number'||!Number.isFinite(v))continue;
      const pos=m.project([p.lng,p.lat]);
      if(!Number.isFinite(pos.x)||!Number.isFinite(pos.y)||pos.x<0||pos.y<0||pos.x>w||pos.y>h)continue;
      candidates.push({p,x:pos.x,y:pos.y,v});
    }
    const orderV86=this.activeSortV86;
    const both=!orderV86&&['temperaturaC','umiditaPct','pressioneHpa'].includes(this.metric);
    const ascending=orderV86?orderV86.ascending:this.metric==='minimaC';
    const tie=(a:Candidate,b:Candidate)=>Number(a.p.approx)-Number(b.p.approx)||a.p.id.localeCompare(b.p.id);
    // MC_SORT_ONCE_V34_5
    const sortedCandidates=[...candidates].sort((a,b)=>(ascending||both?a.v-b.v:b.v-a.v)||tie(a,b));
    const ordered=(sorted:Candidate[])=>{
      if(!both)return sorted;
      const out:Candidate[]=[];let lo=0,hi=sorted.length-1;
      while(lo<=hi){out.push(sorted[lo++]);if(lo<=hi)out.push(sorted[hi--]);}
      return out;
    };
    const cells=new Map<string,Candidate[]>(),ids:string[]=[],used=new Set<string>();
    const place=(c:Candidate)=>{
      if(used.has(c.p.id))return false;
      const ix=Math.floor(c.x/stepX),iy=Math.floor(c.y/stepY);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
        if((cells.get((ix+dx)+':'+(iy+dy))||[]).some(q=>Math.abs(q.x-c.x)<stepX&&Math.abs(q.y-c.y)<stepY))return false;
      }
      const key=ix+':'+iy,cell=cells.get(key)||[];cell.push(c);cells.set(key,cell);ids.push(c.p.id);used.add(c.p.id);return true;
    };
    // MC_EXTREMES_V62: recompute from fresh filtered data, never reserve stale labels first.
    const global=ordered(sortedCandidates);
    // MC_RANK_DENSITY_V89: scan every candidate in metric order.
    // A weaker label may fill free space, never displace a stronger label.
    if(orderV86){
      // MC_STRICT_RANK_V90: calculate a geographic capacity, then select
      // the strict metric prefix, not the geographically accepted IDs.
      // Collocated extremes can overlap; MapLibre puts the strongest on top.
      for(const c of global)place(c);
      const capacity=ids.length;
      const strictIds:string[]=[];
      const strictSeen=new Set<string>();
      for(const c of global){
        if(strictIds.length>=capacity)break;
        if(strictSeen.has(c.p.id))continue;
        strictSeen.add(c.p.id);strictIds.push(c.p.id);
      }
      // MC_STRICT_RANK_FILL_V92: preserve the entire V90 extreme prefix.
      // Seed the normal spacing grid with every extreme, even overlapping ones.
      // Then fill vacant space only; never remove a selected extreme.
      cells.clear();ids.length=0;used.clear();
      for(const c of global){
        if(!strictSeen.has(c.p.id)||used.has(c.p.id))continue;
        const key=Math.floor(c.x/stepX)+':'+Math.floor(c.y/stepY);
        const cell=cells.get(key)||[];cell.push(c);cells.set(key,cell);
        ids.push(c.p.id);used.add(c.p.id);
      }
      for(const c of global)place(c);
      this.setFilterIfChangedV40(m,'meteo-labels',['all',['==',['get','live'],true],['in',['get','id'],['literal',ids]]]);
      return;
    }
    // Always reserve the strongest visible value first (coldest for minima).
    if(global[0])place(global[0]);
    if(both&&global[1])place(global[1]);
    // Administrative extremes at national/regional zoom. Missing region/province
    // metadata falls back to the local screen-space zones below.
    const admin=new Map<string,Candidate[]>();
    if(z<9){
      for(const c of sortedCandidates){
        const region=regionKey(c.p.region),province=norm(c.p.province);
        const key=z<6.5?region:(province?region+':'+province:region);
        if(!key)continue;
        const group=admin.get(key);
        if(group)group.push(c);else admin.set(key,[c]);
      }
    }
    const adminQueues=[...admin.values()].map(ordered);
    const rank=new Map(global.map((c,i)=>[c.p.id,i]));
    const strongestFirst=(a:Candidate,b:Candidate)=>(rank.get(a.p.id)??0)-(rank.get(b.p.id)??0);
    for(const c of adminQueues.map(q=>q[0]).filter(Boolean).sort(strongestFirst))place(c);
    if(both)for(const c of adminQueues.map(q=>q[1]).filter(Boolean).sort(strongestFirst))place(c);
    const zones=new Map<string,Candidate[]>();
    const zoneX=stepX*(z<7?3:4),zoneY=stepY*(z<7?3:4);
    const zoneKey=(c:Candidate)=>Math.floor(c.x/zoneX)+':'+Math.floor(c.y/zoneY);
    for(const c of sortedCandidates){
      const key=zoneKey(c),q=zones.get(key);
      if(q)q.push(c);else zones.set(key,[c]);
    }
    const queues=[...zones.values()].map(ordered);
    // Reserve local extremes before selection/favourites or normal density fill.
    for(const c of queues.map(q=>q[0]).filter(Boolean).sort(strongestFirst))place(c);
    if(both)for(const c of queues.map(q=>q[1]).filter(Boolean).sort(strongestFirst))place(c);
    const selected=candidates.find(c=>c.p.id===this.selected?.id&&this.selected?.kind==='meteo');
    if(selected)place(selected);
    for(const c of global)if(this.favorites.has(c.p.id))place(c);
    // Round-robin fills remaining space without concentrating all labels in one region.
    const max=queues.reduce((n,q)=>Math.max(n,q.length),0);
    for(let round=0;round<max;round++)for(const q of queues){if(q[round])place(q[round]);}
    this.setFilterIfChangedV40(m,'meteo-labels',['all',['==',['get','live'],true],['in',['get','id'],['literal',ids]]]);
  }
  applyWebcamDensity(){
    const source=this.map?.getSource('webcam') as (GeoJSONSource & {setClusterOptions?:(options:{cluster:boolean;clusterRadius:number;clusterMaxZoom:number})=>unknown})|undefined;
    if(!source?.setClusterOptions)return;
    this.clearGroup();
    const radius=Math.max(1,Math.round(48-47*(this.webcamDensity-1)/99));
    Promise.resolve(source.setClusterOptions({cluster:true,clusterRadius:radius,clusterMaxZoom:14})).catch(e=>console.warn('Densita webcam',e));
  }

  private missingV41=0; private locatedV41=0; private recentV41=0; private recentAllV68=0;
  get missingCoords(){return this.missingV41;}
  get locatedCount(){return this.locatedV41;}
  get failures(){return this.failed.join(', ');}
  get unit(){return metrics.find(m=>m[0]===this.metric)?.[2]||'';}
  basemap:'liberty'|'fiord'|'dark'='fiord'; noticeOpen=false; showUnavailable=false; galleryOpen=false; private handlersInstalled=false;
  failedPreviews=new Set<string>();
  previewFailed(p:Point){this.failedPreviews.add(this.key(p));this.update();}
  hasPreview(p:Point){return !!p.image&&!this.failedPreviews.has(this.key(p));}
  isSelected(p:Point){return !!this.selected&&this.key(this.selected)===this.key(p);}
  private syncSelection(){
    const m=this.map;if(!m||!this.mapReady)return;
    for(const kind of ['webcam','meteo']){
      const groupedIds=(this.nearbyCenterV71&&!this.showNearbyMarkersV72?[]:this.groupKeys.filter(k=>k.startsWith(kind+':')).map(k=>k.slice(k.indexOf(':')+1)));
      const ids=this.selected?(this.selected.kind===kind?[this.selected.id]:[]):groupedIds;
      const filter:any=['all',['!',['has','point_count']],['in',['get','id'],['literal',ids]],['==',['get','kind'],kind]];
      if(m.getLayer(kind+'-selected')){this.setFilterIfChangedV40(m,kind+'-selected',filter);const stroke=this.selected?'#ffe095':'#a2f6ff';if(m.getPaintProperty(kind+'-selected','circle-stroke-color')!==stroke)m.setPaintProperty(kind+'-selected','circle-stroke-color',stroke);}
    }
    if(m.getLayer('webcam-group-selected'))this.setFilterIfChangedV40(m,'webcam-group-selected',['all',['has','point_count'],['==',['get','cluster_id'],this.activeCluster??-1]]);
  }
  activeCluster?:number;
  photoOpen=false; photoUrl=''; photoName='';
  private photoPreviousFocus: HTMLElement | null = null;
  openPhoto(point?:Point){const url=point?this.previewUrl(point):this.imageUrl;if(!url)return;this.photoPreviousFocus=document.activeElement instanceof HTMLElement?document.activeElement:null;this.photoUrl=url;this.photoName=point?.name||this.selected?.name||'Webcam';this.photoOpen=true;this.update();requestAnimationFrame(()=>{if(this.photoOpen)(this.shell.nativeElement.querySelector('.mc-geo-photo-close') as HTMLElement | null)?.focus();});}
  // MC_PHOTO_CLOSE_V29_5
  private photoClosedAt=0;
  closePhoto(){
    if(!this.photoOpen)return;
    this.photoClosedAt=Date.now();
    this.photoOpen=false;this.photoUrl='';this.photoName='';this.photoPreviousFocus=null;
    this.clearGroup();
    requestAnimationFrame(()=>{this.map?.resize();});
  }
  photoEscape(event:KeyboardEvent){event.preventDefault();event.stopPropagation();this.closePhoto();}
  compactControlsV56=false;
  private revealStationCardV56():void {
    if(this.disposed || this.full || typeof window==='undefined')return;
    if(!window.matchMedia('(max-width:1025px) and (orientation:portrait), (pointer:coarse) and (orientation:landscape) and (max-height:600px)').matches)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed||this.full||this.panelOpen||this.selected?.kind!=='meteo')return;
      const card=(this.shell.nativeElement as HTMLElement).querySelector<HTMLElement>('.mc-v56-station');
      if(!card)return;
      const r=card.getBoundingClientRect();
      if(r.top<0||r.bottom>window.innerHeight)card.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
    }));
  }
  stationDetailsV56():void {
    this.togglePanel();
    if(!this.panelOpen||this.full||typeof window==='undefined')return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed||!this.panelOpen)return;
      (this.shell.nativeElement as HTMLElement).querySelector<HTMLElement>('.mc-geo-side .mc-geo-detail')?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
    }));
  }
  closeDetail(){this.selected=undefined;this.syncSelection();this.update();}
  get gallery(){return this.displayed.filter(p=>p.kind==='webcam').slice(0,24);}
  get failureCount(){return this.failed.length;}
  get recentCount(){return this.recentV41;}
  get recentObservationsV68(){return this.recentAllV68;}
  private onMap(p:Point){return p.lat!==undefined&&p.lng!==undefined&&(p.kind==='webcam'||this.showUnavailable||this.fresh(p)&&p.values[this.metric]!=null);}
  // MC_V65: list previews are always available when the panel is open.
  panelOpen=true; viewportOnly=true; groupKeys:string[]=[]; groupTitle=''; visibleKeys=new Set<string>(); visibleCount=0; private clickEpoch=0;
  key(p:Point){return p.kind+':'+p.id;}
  // MC_DISPLAY_CACHE_V37
  private displayCache?: {shown:Point[]; visible:Set<string>; group:string; viewport:boolean; ready:boolean; result:Point[]};
  get displayed(){if(this.nationalSortV86)return this.rankedV86();if(this.nearbyCenterV71)return this.shown.filter(p=>this.nearbyDistancesV71.has(this.key(p))).sort((a,b)=>this.nearbyDistancesV71.get(this.key(a))!-this.nearbyDistancesV71.get(this.key(b))!);const group=JSON.stringify(this.groupKeys);const c=this.displayCache;if(c&&c.shown===this.shown&&c.visible===this.visibleKeys&&c.group===group&&c.viewport===this.viewportOnly&&c.ready===this.mapReady)return c.result;const keys=this.groupKeys.length?new Set(this.groupKeys):null;const result=this.shown.filter(p=>keys?keys.has(this.key(p)):!this.viewportOnly||!this.mapReady||this.visibleKeys.has(this.key(p)));this.displayCache={shown:this.shown,visible:this.visibleKeys,group,viewport:this.viewportOnly,ready:this.mapReady,result};return result;}
  get total(){return this.displayed.length;}
  private listCacheV42?: { displayed: Point[]; limit: number; rows: Point[] };
  get list(){
    const displayed=this.displayed;
    if(this.nationalSortV86||this.nearbyCenterV71)return displayed.slice(0,this.limit);
    const cache=this.listCacheV42;
    if(cache&&cache.displayed===displayed&&cache.limit===this.limit)return cache.rows;
    let rows:Point[];
    if(this.mode==='meteo'){
      const valid=displayed.filter(p=>this.fresh(p)&&typeof p.values[this.metric]==='number'&&Number.isFinite(p.values[this.metric]));
      const seen=new Set(valid.map(p=>this.key(p)));
      valid.sort((a,b)=>a.values[this.metric]!-b.values[this.metric]!||a.name.localeCompare(b.name));
      const both=['temperaturaC','umiditaPct'].includes(this.metric);
      if(both){
        const extremes:Point[]=[];let lo=0,hi=valid.length-1;
        while(lo<=hi){extremes.push(valid[lo++]);if(lo<=hi)extremes.push(valid[hi--]);}
        rows=extremes;
      }else if(this.metric==='pressioneHpa'){
        rows=displayed.slice();
      }else{
        rows=this.metric==='minimaC'?valid:valid.reverse();
      }
      if(this.metric!=='pressioneHpa')rows=rows.concat(displayed.filter(p=>!seen.has(this.key(p))));
      rows=rows.slice(0,this.limit);
    }else rows=displayed.slice(0,this.limit);
    this.listCacheV42={displayed,limit:this.limit,rows};
    return rows;
  }
  clearGroup(){this.clearNearbyV71();this.galleryOpen=false;this.activeCluster=undefined;this.selected=undefined;this.clickEpoch++;this.groupKeys=[];this.groupTitle='';this.limit=80;this.syncSelection();this.update();}
  toggleViewport(){this.clearGroup();this.viewportOnly=!this.viewportOnly;this.update();}
  togglePanel(){this.panelOpen=!this.panelOpen;this.update();}
  private syncViewport(){this.applyDenseStationFilter();const b=this.map?.getBounds();if(!b)return;const mcViewportKeysV57=new Set<string>();for(const p of this.shown){if(this.onMap(p)&&b.contains([p.lng!,p.lat!]))mcViewportKeysV57.add(this.key(p));}this.visibleKeys=mcViewportKeysV57;this.visibleCount=this.visibleKeys.size;this.update();}
  private showGroup(points:Point[],title:string){this.groupKeys=[...new Set(points.map(p=>this.key(p)))];this.groupTitle=title;this.galleryOpen=points.length>1&&points.every(p=>p.kind==='webcam');this.limit=80;this.panelOpen=true;this.selected=undefined;this.syncSelection();this.update();}
  private nearby(p:Point){if(p.lat===undefined||p.lng===undefined||!this.map)return [];const origin=this.map.project([p.lng,p.lat]);return this.shown.filter(q=>q.lat!==undefined&&q.lng!==undefined&&q.kind===p.kind).filter(q=>{const x=this.map!.project([q.lng!,q.lat!]);return Math.hypot(x.x-origin.x,x.y-origin.y)<=55;});}
  formatValue(p:Point){const v=p.values[this.metric];return v==null||!this.fresh(p)?'—':this.numberFormatV40.format(v)+(this.unit==='°C'?'°':'');}
  private searchTimerV41?: ReturnType<typeof setTimeout>;
  searchChangedV41(value:string){this.search=value;if(this.searchTimerV41!==undefined)clearTimeout(this.searchTimerV41);this.searchTimerV41=setTimeout(()=>{this.searchTimerV41=undefined;if(!this.disposed){this.clearGroup();this.refresh();}},180);}
  setMetric(v:string){if(this.sortV86!=='none'&&!this.sortOptionsV86.some(o=>o.id===this.sortV86&&o.metric===v))this.sortV86='none';const p=this.nearbyCenterV71;this.metric=v;this.applyDensity();this.refresh();if(p)void this.findNearbyV71(p.lat,p.lng);}
  get imageUrl(){const u=this.selected?.image;if(!u)return ''; if(!this.imageVersion)return u; try{const x=new URL(u);x.searchParams.set('_mc',String(this.imageVersion));return x.href;}catch{return u;}}
  // MC_VIEWPORT_START_V40
  private startupObserverV40?: IntersectionObserver;
  private hoverFrameV401:number|null=null;
  private hoverPointV401?: Parameters<GLMap['queryRenderedFeatures']>[0];
  private startupTriggeredV40=false;
  private geoReadyV40=false;
  private densityFrameV40:number|null=null;
  private readonly numberFormatV40=new Intl.NumberFormat('it-IT',{maximumFractionDigits:1});
  private readonly observedCacheV40=new WeakMap<Point,{observed:string|undefined,time:number}>();
  private readonly startupIntentV40=(event:Event)=>{if((event.target as Element|null)?.closest?.("a[href]"))return;this.ensureMapStartedV40();};
  private setMapStateV40(state:string){const host=this.mapHost?.nativeElement;if(host)host.dataset['mcMapState']=state;}
  private clearStartupV40(){
    this.startupObserverV40?.disconnect();this.startupObserverV40=undefined;
    const host=this.shell?.nativeElement;
    if(host&&typeof host.removeEventListener==='function'){for(const type of ['pointerdown','focusin','click'])host.removeEventListener(type,this.startupIntentV40,true);}
  }
  private armMapV40(){
    if(this.disposed)return;
    this.seo.updateMetaInfo(this.route.snapshot.data['geoMode'] === 'tutti' ? this.pageHeading + ' | Meteo Campoli' : this.pageHeading, this.pageDescription);
    document.addEventListener('fullscreenchange',this.onFull);
    if(this.startupTriggeredV40)return;
    this.setMapStateV40('waiting');
    const shell=this.shell?.nativeElement,host=this.mapHost?.nativeElement;
    if(shell){for(const type of ['pointerdown','focusin','click'])shell.addEventListener(type,this.startupIntentV40,{capture:true,passive:true});}
    if(!host||typeof IntersectionObserver==='undefined'){this.ensureMapStartedV40();return;}
    this.startupObserverV40=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting))this.ensureMapStartedV40();
    },{root:null,rootMargin:'0px 0px',threshold:0});
    this.startupObserverV40.observe(host);
  }
  private ensureMapStartedV40(){
    if(this.disposed||this.startupTriggeredV40)return;
    this.startupTriggeredV40=true;this.clearStartupV40();this.setMapStateV40('loading');
    performance.mark('mc-map-v40-start');
    void this.zone.runOutsideAngular(()=>this.start()).catch(error=>{
      if(this.disposed)return;
      this.setMapStateV40('error');console.error('[METEO CAMPOLI] V40 startup',error);
      this.mapNotice='Caricamento cartografia non riuscito. Riprova ricaricando la pagina.';this.update();
    });
  }
  private yieldV40():Promise<void>{
    const scheduler=(globalThis as unknown as {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
    return typeof scheduler?.yield==='function'?scheduler.yield():new Promise<void>(resolve=>setTimeout(resolve,0));
  }
  constructor(){afterNextRender(()=>{if(!this.disposed)this.armMapV40();});}
  private update(){if(!this.disposed)this.cdr.markForCheck();}
  // MC_SEO_V25
  get pageHeading(): string {
    if(this.interpolatePageV74)return this.route.snapshot.data['title'];
    if(this.seoPageV64)return this.seoPageV64.title;
    const page = this.route.snapshot.data['geoMode'];
    return page === 'webcam' ? "Mappa Webcam Italia Live 3D – Webcam in Diretta" : page === 'meteo' ? "Mappa Meteo Italia Live 3D – Stazioni in Tempo Reale" : "Rete Meteo Live 3D – Webcam e stazioni meteo";
  }
  get pageDescription(): string {
    if(this.interpolatePageV74)return this.route.snapshot.data['description'];
    if(this.seoPageV64)return this.seoPageV64.description;
    const page = this.route.snapshot.data['geoMode'];
    return page === 'webcam' ? "Esplora la mappa interattiva 3D delle webcam in diretta in Italia. Scopri le condizioni meteo live di montagne, città, località turistiche, coste e Appennini." : page === 'meteo' ? "Esplora la mappa meteo interattiva 3D dell’Italia. Migliaia di stazioni meteorologiche con temperature, precipitazioni, vento, umidità e pressione in tempo reale." : "Esplora la rete meteorologica italiana con webcam e stazioni meteo sulla mappa interattiva 3D.";
  }
  private async start(){
    // MC_PROGRESSIVE_V401
    void this.initMapV401();
    try{this.favorites=new Set(JSON.parse(localStorage.getItem('mc-geo-favorites')||'[]'));}catch{}
    
    
    const [towns,overrides,staticGeo]=await Promise.all([this.get<[string,string,string,number,number][]>('/assets/data/geo-comuni-v37.json').then(rows=>{if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Array.isArray(r)||r.length!==5||typeof r[0]!=='string'||typeof r[1]!=='string'||typeof r[2]!=='string'||!Number.isFinite(r[3])||!Number.isFinite(r[4])))throw Error('Archivio comuni compatto non valido');return rows.map(([nome,provincia,regione,lat,lng]):Town=>({nome,provincia,regione,lat,lng}));}).catch(()=>this.get<Town[]>('/assets/data/geo-comuni.json')) /* MC_TOWNS_V37 */.catch(()=>[]),this.get<Record<string,{lat:number;lng:number}>>('/assets/data/geo-coordinate.json').catch(()=>({})),this.get<Record<string,GeoHit>>('/assets/data/geo-archivio-v8.json').catch(()=>({}))]);
    if(this.disposed)return; this.towns=Array.isArray(towns)?towns:[]; this.overrides=overrides||{}; this.staticGeo=staticGeo||{}; this.locator=new GeoLocator([]);
    let sliceStartedV40=performance.now();
    for(let offset=0;offset<this.towns.length;offset+=128){
      const batch=this.towns.slice(offset,offset+128);this.locator.addTownsV40(batch);
      for(const t of batch){const p=norm(t.provincia), n=norm(t.nome);this.knownRegions.add(regionKey(t.regione));let byProvince=this.townsByProvince.get(p);if(!byProvince){byProvince=[];this.townsByProvince.set(p,byProvince);}byProvince.push(t);let byName=this.townsByName.get(n);if(!byName){byName=[];this.townsByName.set(n,byName);}byName.push(t);}
      if(offset+128<this.towns.length&&performance.now()-sliceStartedV40>=8){await this.yieldV40();if(this.disposed)return;sliceStartedV40=performance.now();}
    }

    if(!this.towns.length)this.mapNotice='Archivio comuni non disponibile: vengono mostrate solo coordinate originali.';
    this.geoReadyV40=true;
    void this.loadMode().catch(error=>console.error('[METEO CAMPOLI] V40 data',error));
    if(this.disposed)return;
    this.timer=setInterval(()=>{if(document.hidden)return;if(this.selected?.kind==='webcam'&&this.selected.image){this.imageVersion=Date.now();this.imageFailed=false;this.update();} if(this.mode!=='webcam')void this.loadStations(true);},300000);
  }
  private async initMapV401(){
    try{
      const imported = await import('maplibre-gl');
      const gl = typeof imported.Map === 'function'
        ? imported
        : ((imported as unknown as { default: typeof imported }).default);
      if (!gl || typeof gl.Map !== 'function') {
        throw new Error('MapLibre: costruttore Map non disponibile');
      } if(this.disposed)return;
      this.map=new gl.Map({container:this.mapHost.nativeElement,style:'https://tiles.openfreemap.org/styles/'+this.basemap,center:[12.3,42.4],zoom:5.25,pitch:0,maxPitch:70,attributionControl:{compact:true}});
      this.map.addControl(new gl.NavigationControl({visualizePitch:true}),'top-right');this.map.addControl(new gl.ScaleControl({unit:'metric'}),'bottom-left');
      this.map.on('style.load',()=>{if(this.disposed)return;this.mapReady=true;this.installLayers();this.refresh();});
      this.map.on('load',()=>{if(this.disposed)return;if(!this.mapReady){this.mapReady=true;this.installLayers();this.refresh();}this.map?.fitBounds([[6.5,35.6],[18.7,47.3]],{padding:35,duration:0});this.setMapStateV40('ready');this.mapHost.nativeElement.dataset['mcMapZoom']=String(this.map?.getZoom()??0);performance.mark('mc-map-v40-ready');});
      this.map.on('zoomstart',()=>{this.activeCluster=undefined;this.syncSelection();});
      this.map.on('moveend',()=>{if(this.disposed)return;this.syncViewport();this.syncSelection();this.scheduleInterpolationV70();this.mapHost.nativeElement.dataset['mcMapZoom']=String(this.map?.getZoom()??0);});
      this.map.on('error',event=>{if(!this.mapReady){console.warn('[METEO CAMPOLI] MapLibre STYLE',event.error);this.mapNotice='Cartografia non caricata: verifica connessione e WebGL.';this.update();}});
      let mcResizePendingV56=false;
      this.resize=new ResizeObserver(()=>{
        if(mcResizePendingV56||this.disposed)return;
        mcResizePendingV56=true;
        requestAnimationFrame(()=>{mcResizePendingV56=false;if(!this.disposed){this.map?.resize();this.applyDensity();}});
      });this.resize.observe(this.mapHost.nativeElement);
    }catch(error){this.setMapStateV40('error');console.error('[METEO CAMPOLI] MapLibre INIT',error);this.mapNotice='WebGL o cartografia non disponibili. Usa l’elenco delle postazioni.';this.update();}
  }
  changeBasemap(v:string){if(!['liberty','fiord','dark'].includes(v)||v===this.basemap)return;if(!this.map){this.basemap=v as typeof this.basemap;this.ensureMapStartedV40();this.update();return;}if(!this.mapReady)return;this.basemap=v as typeof this.basemap;this.mapReady=false;this.tilted=false;this.map.setTerrain(null);this.map.easeTo({pitch:0,bearing:0,duration:300});this.map.setStyle('https://tiles.openfreemap.org/styles/'+v,{diff:false});this.update();}
  private get<T>(url:string){return firstValueFrom(this.http.get<T>(url).pipe(timeout(25000)));}
  private locate(p:Point,raw:any,province?:string,comune?:string){
    p.province=province||raw?.provincia||raw?.nomeProvincia||'';p.comune=comune||raw?.comune||raw?.municipality||'';p.network=String(raw?.rete||p.source);
    const o=this.overrides[p.id];
    if(o&&valid(o.lat,o.lng)){p.lat=Number(o.lat);p.lng=Number(o.lng);p.approx=false;p.geoMethod='manuale';return;}
    const direct=this.locator.direct(raw);
    const cached=this.staticGeo[geoKey(p.kind,p.id,p.name,p.source,p.region,province||'',comune||'')];
    const h=direct||(cached&&valid(cached.lat,cached.lng)?cached:this.locator.resolve(raw,p.name,p.region,province,comune));
    if(h){p.lat=h.lat;p.lng=h.lng;p.approx=h.approx;p.geoMethod=h.method;if(h.region)p.region=h.region;}
    if(p.kind==='webcam'&&(p.lat===undefined||p.lng===undefined)){
      const hit=WEBCAM_COORDINATE_V69[p.id];
      if(hit&&hit.name===p.name&&hit.source===p.source&&valid(hit.lat,hit.lng)){
        p.lat=hit.lat;p.lng=hit.lng;p.approx=true;p.geoMethod=hit.method;
        if(hit.region)p.region=hit.region;if(hit.province)p.province=hit.province;
      }
    }
  }
  exportAuditV68(){
    if(this.loading||this.disposed)return;
    const adesso=Date.now();
    const result={
      generatoAlle:new Date(adesso).toISOString(),versione:'v68',sogliaMinuti:180,
      stazioniCaricate:this.stationsLoaded,webcamCaricate:this.camerasLoaded,
      fonti:this.reportFontiV68,fallimenti:this.failed,
      stazioniComparabiliSticker:this.moduloStazioniV68?.auditStazioniV68(this.righeLiveV68,this.aggregazioneV68,adesso)??null,
      stazioniGeo:this.stations.map(p=>({id:p.id,idOriginale:p.rawIdV68,idSticker:p.stationIdV68,
        rete:p.network,fonte:p.source,sourceKey:p.sourceKeyV68,nome:p.name,regione:p.region,
        lat:p.lat??null,lng:p.lng??null,rilevazione:p.observed??null,storico:!!p.snapshot,
        cacheObsoleta:!!p.cacheObsoletaV68,recente:this.fresh(p),valori:p.values})),
      webcam:this.webcamAuditV68,
      webcamGeo:this.cameras.map(p=>({id:p.id,nome:p.name,regione:p.region,fonte:p.source,
        lat:p.lat??null,lng:p.lng??null,anteprimaDisponibile:!!p.image,quota:p.altitude,immagine:p.image??null,link:p.link??null,posizioneIndicativa:p.approx}))
    };
    const url=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='geo-audit-reti-v84.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  exportGeoReport(){if(!this.geoReadyV40||this.loading){this.ensureMapStartedV40();return;}const rows=[...this.cameras,...this.stations].map(p=>({id:p.id,kind:p.kind,name:p.name,source:p.source,region:p.region,altitude:p.altitude,lat:p.lat??null,lng:p.lng??null,approx:p.approx,metodo:p.geoMethod||'non risolta',provincia:p.province,comune:p.comune,rete:p.network}));const u=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='geo-copertura-live.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  async loadMode(){if(!this.geoReadyV40){this.ensureMapStartedV40();return;}await this.zone.runOutsideAngular(()=>Promise.all([this.mode!=='meteo'?this.loadCameras():Promise.resolve(),this.mode!=='webcam'?this.loadStations():Promise.resolve()]));}
  setMode(v:Mode){
    if(v==='webcam')this.sortV86='none';
    if(this.interpolateV70){this.interpolateV70=false;this.showNearbyMarkersV72=true;this.applyMarkerVisibilityV73();this.syncNearbyMarkerV72();this.cancelInterpolationV70();}
    this.mode=v;this.region='';this.selected=undefined;this.clearGroup();this.refresh();void this.loadMode();
  }
  readonly interpolatePageV74=this.route.snapshot.data['geoInterpolateV74']===true;
  interpolateV70=this.interpolatePageV74;
  interpStatusV70='';
  private interpGenerationV70=0;
  private interpTimerV70?:ReturnType<typeof setTimeout>;
  private readonly interpDayV70=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
  setInterpolateV70(){
    if(this.interpolateV70)return;
    const wasMeteo=this.mode==='meteo';
    this.interpolateV70=true;this.showNearbyMarkersV72=false;this.applyMarkerVisibilityV73();this.syncNearbyMarkerV72();
    this.mode='meteo';
    if(!wasMeteo){
      // I gruppi webcam non sono regioni delle stazioni.
      this.region='';this.selected=undefined;this.clearGroup();
    }
    this.refresh();
    if(!this.stationsLoaded&&!this.loadingStations)void this.loadMode();
  }
  get interpLegendV70(){
    const temp=[[-20,'#e5adff'],[-10,'#a367ef'],[-5,'#6550ee'],[0,'#215edb'],[5,'#149edc'],[10,'#48d5ef'],[15,'#f3e7a1'],[20,'#ffcb45'],[25,'#ff992d'],[30,'#f05230'],[35,'#d91e45'],[40,'#a20c56'],[50,'#690b45']];
    const rain=[[0,'#182b42'],[.1,'#234b83'],[1,'#237cc5'],[5,'#35bfea'],[15,'#5364ec'],[30,'#913cde'],[60,'#d34ce9'],[100,'#f7b0ff']];
    const wind=[[0,'#334155'],[10,'#5794c8'],[20,'#57d5ef'],[40,'#f5d65b'],[60,'#f98535'],[90,'#e33245'],[130,'#a82180']];
    const humidity=[[0,'#b34a24'],[25,'#eab65b'],[50,'#e6e9b5'],[75,'#52bee9'],[100,'#494cd4']];
    const pressure=[[970,'#7944d5'],[990,'#367cd9'],[1013,'#61d5e8'],[1025,'#f4d15b'],[1050,'#d63a43']];
    const rows=['temperaturaC','minimaC','massimaC'].includes(this.metric)?temp:this.metric==='pioggiaOggiMm'||this.metric==='rainRateMmH'?rain:this.metric==='ventoKmh'||this.metric==='rafficaMassimaOggiKmh'?wind:this.metric==='umiditaPct'?humidity:pressure;
    return rows.map(([v,c])=>({value:Number(v),color:String(c),label:Number(v).toLocaleString('it-IT')}));
  }
  get gradientV71(){const rows=this.interpLegendV70;const lo=rows[0].value,hi=rows[rows.length-1].value;return 'linear-gradient(90deg,'+rows.map(r=>r.color+' '+((r.value-lo)/(hi-lo)*100)+'%').join(',')+')';}
  nearbyCenterV71?:{lat:number;lng:number};
  readonly nearbyRadiusV71=25;
  showNearbyMarkersV72=!this.interpolatePageV74;
  nearbyEstimateV71:number|null=null;
  nearbyDistancesV71=new Map<string,number>();
  private nearbyEpochV71=0;
  private nearbyMarkerV71?:import('maplibre-gl').Marker;
  private distanceV71(lat:number,lng:number,p:Point){
    const r=Math.PI/180,a=Math.sin((p.lat!-lat)*r/2)**2+Math.cos(lat*r)*Math.cos(p.lat!*r)*Math.sin((p.lng!-lng)*r/2)**2;
    return 12742*Math.asin(Math.sqrt(Math.min(1,a)));
  }
  private clearNearbyV71(){++this.nearbyEpochV71;this.nearbyCenterV71=undefined;this.nearbyEstimateV71=null;this.nearbyDistancesV71=new Map();this.nearbyMarkerV71?.remove();this.nearbyMarkerV71=undefined;}
  private syncNearbyMarkerV72(){
    const element = this.nearbyMarkerV71?.getElement();
    if (element) element.style.display = this.showNearbyMarkersV72 ? 'grid' : 'none';
  }
  toggleMarkersV73(){
    this.showNearbyMarkersV72=!this.showNearbyMarkersV72;
    this.applyMarkerVisibilityV73();this.syncSelection();this.syncNearbyMarkerV72();this.update();
  }
  private applyMarkerVisibilityV73(){
    const m=this.map;if(!m)return;
    const visibility=this.showNearbyMarkersV72?'visible':'none';
    for(const id of ['webcam-halo','webcam-clusters','webcam-count','webcam-points','webcam-labels','webcam-selected','webcam-group-selected','meteo-points','meteo-labels','meteo-selected']){
      if(m.getLayer(id))m.setLayoutProperty(id,'visibility',visibility);
    }
  }
  private installBordersV73(){
    const m=this.map;if(!m)return;
    const layers=m.getStyle()?.layers||[];
    const source=layers.find(l=>l.type==='line'&&'source-layer' in l&&l['source-layer']==='boundary');
    if(!source||!('source' in source)||typeof source.source!=='string')return;
    const before=layers.find(l=>l.type==='symbol')?.id;
    // V96: replace original administrative strokes with land-only overlays.
    for(const layer of layers){
      if(layer.type==='line'&&'source-layer' in layer&&layer['source-layer']==='boundary'&&!layer.id.startsWith('mc-boundary-v73-')){
        m.setLayoutProperty(layer.id,'visibility','none');
      }
      if(layer.type==='symbol'&&'source-layer' in layer&&layer['source-layer']==='place'){
        const light=this.basemap==='liberty';
        m.setPaintProperty(layer.id,'text-color',light?'#34465b':'#b9ccdf');
        m.setPaintProperty(layer.id,'text-halo-color',light?'#ffffff':'#26374b');
        m.setPaintProperty(layer.id,'text-halo-width',.85);
      }
    }
    // V75: physical coastline from ocean polygons, not administrative sea boundaries.
    const water=layers.find(l=>l.type==='fill'&&'source-layer' in l&&l['source-layer']==='water');
    if(water&&'source' in water&&typeof water.source==='string'&&!m.getLayer('mc-coast-v75')){
      m.addLayer({id:'mc-coast-v75',type:'fill',source:water.source,'source-layer':'water',filter:['==',['get','class'],'ocean'],paint:{'fill-color':'rgba(0,0,0,0)','fill-outline-color':'#b0d8ed','fill-antialias':true}},before);
    }
    for(const level of [4,2]){
      const id='mc-boundary-v73-'+level;
      if(m.getLayer(id))continue;
      m.addLayer({id,type:'line',source:source.source,'source-layer':'boundary',filter:['all',['==',['to-number',['get','admin_level'],-1],level],['!', ['in',['downcase',['to-string',['get','maritime']]],['literal',['1','true','yes']]]]],paint:{'line-color':level===2?'#c3d6e8':'#d0e7f5','line-opacity':level===2?.68:.85,'line-width':['interpolate',['linear'],['zoom'],4,level===2?1.3:.85,7,level===2?2:1.4,11,level===2?2.8:2.1]}},before);
    }
  }
  private raiseBordersV73(){
    const m=this.map;if(!m)return;
    const before=m.getLayer('webcam-halo')?'webcam-halo':undefined;
    for(const id of ['mc-coast-v75','mc-boundary-v73-4','mc-boundary-v73-2'])if(m.getLayer(id))m.moveLayer(id,before);
  }
  private revealNearbyMobileV87():void {
    if(this.disposed||this.full||typeof window==='undefined')return;
    if(!window.matchMedia('(max-width:1025px) and (orientation:portrait)').matches)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed||this.full||!this.panelOpen)return;
      const side=(this.shell.nativeElement as HTMLElement).querySelector<HTMLElement>('.mc-geo-side');
      if(!side)return;
      if(side.getBoundingClientRect().top>window.innerHeight*.65)side.scrollIntoView({block:'start',behavior:'smooth'});
    }));
  }
  async findNearbyV71(lat:number,lng:number){
    this.clearGroup();this.nearbyCenterV71={lat,lng};const token=++this.nearbyEpochV71;
    const rows=this.shown.filter(p=>p.lat!==undefined&&p.lng!==undefined&&this.onMap(p)).map(p=>({p,d:this.distanceV71(lat,lng,p)})).filter(x=>x.d<=this.nearbyRadiusV71).sort((a,b)=>a.d-b.d);
    this.nearbyDistancesV71=new Map(rows.map(x=>[this.key(x.p),x.d]));
    this.showGroup(rows.map(x=>x.p),this.mode==='webcam'?'WEBCAM VICINE':this.mode==='tutti'?'POSTAZIONI VICINE':'STAZIONI VICINE');this.revealNearbyMobileV87();
    this.galleryOpen=false;
    try{
      const engine=await import('./geo-interpolate-v70');
      if(token!==this.nearbyEpochV71||this.disposed)return;
      if(this.interpolateV70&&engine.landV70(lng,lat))this.nearbyEstimateV71=engine.estimateV70(this.interpolationPointsV71(this.metric),this.metric,lat,lng);
      const imported=await import('maplibre-gl');
      const gl=typeof imported.Marker==='function'?imported:(imported as unknown as {default:typeof imported}).default;
      if(token!==this.nearbyEpochV71||this.disposed||!this.map)return;
      const el=document.createElement('div');el.className='mc-geo-near-marker-v71';el.textContent='+';
      this.nearbyMarkerV71=new gl.Marker({element:el}).setLngLat([lng,lat]).addTo(this.map);
      this.syncNearbyMarkerV72();
    }catch(error){console.warn('[METEO CAMPOLI] Punto V71',error);}finally{this.update();}
  }
  private interpolationPointsV71(metric:string){
      const day=this.interpDayV70.format(new Date());
      const daily=['minimaC','massimaC','pioggiaOggiMm','rafficaMassimaOggiKmh'].includes(metric);
      const points:Array<{lat:number;lng:number;value:number}>=[];
      for(const p of this.shown){
        if(p.kind!=='meteo'||!this.fresh(p)||p.lat===undefined||p.lng===undefined)continue;
        if(!Number.isFinite(p.lat)||!Number.isFinite(p.lng))continue;
        if(daily&&this.interpDayV70.format(new Date(p.observed!))!==day)continue;
        const value=metric==='pressioneHpa'?p.pressureMslV70:p.values[metric];
        if(typeof value==='number'&&Number.isFinite(value))points.push({lat:p.lat,lng:p.lng,value});
      }
      return points;
  }
  get interpLegendCompactV70(){
    const rows=this.interpLegendV70;
    return rows.filter((_,i)=>i===0||i===rows.length-1||i%Math.max(1,Math.ceil(rows.length/6))===0);
  }
  private removeRasterV70(){
    const m=this.map;
    if(!m||!this.mapReady)return;
    try{
      if(m.getLayer('mc-idw-v70'))m.removeLayer('mc-idw-v70');
      if(m.getSource('mc-idw-source-v70'))m.removeSource('mc-idw-source-v70');
    }catch(error){console.warn('[METEO CAMPOLI] Rimozione IDW',error);}
  }
  private cancelInterpolationV70(){
    ++this.interpGenerationV70;
    if(this.interpTimerV70!==undefined){clearTimeout(this.interpTimerV70);this.interpTimerV70=undefined;}
    this.removeRasterV70();
    this.interpStatusV70='';
  }
  private scheduleInterpolationV70(){
    if(!this.interpolateV70||this.disposed)return;
    this.cancelInterpolationV70();
    if(!this.mapReady||!this.map){this.interpStatusV70='In attesa della cartografia…';this.update();return;}
    const generation=this.interpGenerationV70;
    this.interpStatusV70='Calcolo superficie indicativa…';this.update();
    this.zone.runOutsideAngular(()=>{
      this.interpTimerV70=setTimeout(()=>{
        this.interpTimerV70=undefined;
        void this.drawInterpolationV70(generation);
      },220);
    });
  }
  private async drawInterpolationV70(generation:number):Promise<void>{
    const m=this.map,metric=this.metric;
    const current=()=>!this.disposed&&this.interpolateV70&&generation===this.interpGenerationV70&&metric===this.metric&&this.map===m&&this.mapReady;
    if(!m||!current())return;
    try{
      const points=this.interpolationPointsV71(metric);
      if(points.length<3){
        this.interpStatusV70=metric==='pressioneHpa'
          ?'Pressione: dati MSL omogenei insufficienti. Restano le misure delle stazioni.'
          :'Osservazioni recenti insufficienti. Restano le misure delle stazioni.';
        this.update();return;
      }
      // Il motore IDW viene scaricato soltanto entrando nella modalita Interpolate.
      const engine=await import('./geo-interpolate-v70');
      if(!current())return;
      const b=m.getBounds();
      if(!b){this.interpStatusV70='Area non disponibile';this.update();return;}
      const raster=await engine.renderV70(points,metric,{
        west:b.getWest(),south:b.getSouth(),east:b.getEast(),north:b.getNorth()
      },this.interpLegendV70,window.innerWidth<900||window.matchMedia('(pointer:coarse)').matches,m.getZoom(),()=>!current());
      if(!current())return;
      if(!raster){
        this.interpStatusV70='Copertura insufficiente nell’area: solo osservazioni reali.';
        this.update();return;
      }
      const canvas=document.createElement('canvas');
      canvas.width=raster.width;canvas.height=raster.height;
      const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas 2D non disponibile');
      const pixels=ctx.createImageData(raster.width,raster.height);
      pixels.data.set(raster.rgba);ctx.putImageData(pixels,0,0);
      const bounds=raster.bounds;
      const coordinates:[[number,number],[number,number],[number,number],[number,number]]=[
        [bounds.west,bounds.north],[bounds.east,bounds.north],
        [bounds.east,bounds.south],[bounds.west,bounds.south]
      ];
      this.removeRasterV70();
      m.addSource('mc-idw-source-v70',{type:'image',url:canvas.toDataURL('image/png'),coordinates});
      const before=m.getStyle()?.layers?.find(layer=>layer.type==='symbol')?.id||'meteo-points';
      m.addLayer({id:'mc-idw-v70',type:'raster',source:'mc-idw-source-v70',
        paint:{'raster-opacity':.96,'raster-fade-duration':0,'raster-resampling':'linear'}},
        m.getLayer(before)?before:undefined);
      this.raiseBordersV73();
      this.interpStatusV70='Superficie stimata IDW · '+raster.stations.toLocaleString('it-IT')+' punti di input';
      this.update();
    }catch(error){
      if(!current())return;
      this.removeRasterV70();
      this.interpStatusV70='Superficie non disponibile. Restano i dati reali.';
      console.warn('[METEO CAMPOLI] IDW V70',error);this.update();
    }
  }
  private webcamAuditV68: {ricevute:number; selezionate:number; gruppi:{region:string;ricevute:number;selezionate:number}[]; esclusi:unknown[]; feedDaVerificare:unknown[]; gruppiFalliti:string[]} | null = null;
  private async loadCameras(){
    if(this.camerasLoaded||this.loadingCameras)return;
    this.loadingCameras=true;this.update();
    try {
      const fonti=Object.entries(webcamSources);
      const results=await Promise.allSettled(fonti.map(async ([region,fn])=>({region,items:await fn()})));
      if(this.disposed)return;
      const gruppi=results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
      const selezione=selezionaWebcamItaliaV68(gruppi,window.location.protocol==='https:');
      const out:Point[]=[];let processed=0,sliceStartedV40=performance.now();
      for(const {region,item:w} of selezione.entries){
        if(++processed%16===0&&performance.now()-sliceStartedV40>=8){
          await this.yieldV40();if(this.disposed)return;sliceStartedV40=performance.now();
        }
        const p:Point={id:w.id,kind:'webcam',name:w.luogo,region:'',source:w.fonte,altitude:num(w.quota),approx:false,
          image:safeUrl(w.immagine)||(/^[0-9]+$/.test(w.windyId||'')?`https://images-webcams.windy.com/${w.windyId!.slice(-2)}/${w.windyId}/current/full/${w.windyId}.jpg`:undefined),
          link:safeUrl(w.streamUrl)||(/^[0-9]+$/.test(w.windyId||'')?'https://www.windy.com/webcams/'+encodeURIComponent(w.windyId!):undefined),
          windy:!!w.windyId,values:{}};
        if(this.knownRegions.has(regionKey(region)))p.region=region;
        this.locate(p,w,w.luogo.match(/\(([A-Z]{2})\)\s*$/i)?.[1]);
        if(!p.region)p.region=region; p.archiveRegionV82=region; this.normalizeRegionV82(p);
        out.push(p);
      }
      const gruppiFalliti=fonti.filter((_,idx)=>results[idx].status==='rejected').map(([region])=>region);
      this.webcamAuditV68={ricevute:gruppi.reduce((n,g)=>n+g.items.length,0),selezionate:out.length,
        gruppi:gruppi.map(g=>({region:g.region,ricevute:g.items.length,
          selezionate:selezione.entries.filter(e=>e.region===g.region).length})),
        esclusi:selezione.esclusi,feedDaVerificare:selezione.feedDaVerificare,gruppiFalliti};
      if(out.some(p=>p.id==='8'&&p.name==='ARPINO (FR)'&&p.source==='sre.altervista.org')&&!out.some(p=>p.id==='lazio-fr-14')&&this.favorites.delete('lazio-fr-14')){
        this.favorites.add('8');try{localStorage.setItem('mc-geo-favorites',JSON.stringify([...this.favorites]));}catch{}
      }
      // MC_FORCA_FAVORITE_V83: preserve saved alias when the original replaces it.
      if(out.some(p=>p.id==='10'&&p.kind==='webcam'&&p.source==='www.meteoregionelazio.it')&&!out.some(p=>p.id==='lazio-fr-01')&&this.favorites.delete('lazio-fr-01')){
        this.favorites.add('10');try{localStorage.setItem('mc-geo-favorites',JSON.stringify([...this.favorites]));}catch{}
      }
      // MC_WEBCAM_AUDIT_V84: migrate only aliases actually excluded in this load.
      for(const [oldId,newId] of [['3','lazio-fr-11'],['4','lazio-fr-12']]){
        if(selezione.esclusi.some(e=>e.region==='limitrofe'&&e.id===oldId&&e.motivo==='V84: alias Windy della camera '+newId)&&out.some(p=>p.id===newId)&&!out.some(p=>p.id===oldId)&&!this.stations.some(p=>p.id===oldId)&&this.favorites.delete(oldId)){
          this.favorites.add(newId);try{localStorage.setItem('mc-geo-favorites',JSON.stringify([...this.favorites]));}catch{}
        }
      }
      this.cameras=out;this.camerasLoaded=true;
      this.mapHost.nativeElement.dataset['mcWebcamsComplete']='1';
      if(gruppiFalliti.length)this.error='Alcuni archivi webcam non sono stati caricati.';
    }finally{this.loadingCameras=false;this.refresh();}
  }
  private erroreFonteV69(e:unknown):string {
    const x=e as {status?:unknown;name?:unknown;message?:unknown}|null;
    if(x?.name==='TimeoutError')return 'Timeout della fonte';
    if(typeof x?.status==='number')return 'HTTP '+x.status+(x.status===0?' (rete o connessione)':'');
    return e instanceof Error?e.message:'Fonte non disponibile';
  }
  private aggregazioneV68!: AggregazioneStazioniV68;
  private moduloStazioniV68?: typeof import('../stazioni-meteo/italia-meteo/stazioni-aggregazione-v68');
  private righeLiveV68: RigaGeoV68[] = [];
  private reportFontiV68: Record<string,{ricevute:number;accettate:number;cacheObsoleta:boolean;snapshot:number;errore:string}> = {};
  private readonly idsGeoV68=new Map<string,string>();
  private readonly idsOccupatiV68=new Map<string,string>();

  private puntoStazioneV68(raw:StazioneGenerali, f:FonteGenerali, storico:boolean, cacheObsoleta:boolean):RigaGeoV68|null {
    const normalizzata = f.id==='ecowitt'
      ? raw && raw.id && raw.nome ? {...raw,id:String(raw.id),tipo:'meteo' as const} : null
      : this.aggregazioneV68.adattaFonte(raw,f);
    if(!normalizzata)return null;
    const rawId=String(raw.id||normalizzata.id);
    // Prima consulta coordinate e override con l'ID e l'anagrafica originali.
    const p:Point={id:rawId,rawIdV68:rawId,stationIdV68:normalizzata.id,sourceKeyV68:f.id,kind:'meteo',
      name:String(raw.nome),region:String(raw.regione||f.regione||''),source:String(raw.fonte||f.nome),
      altitude:this.moduloStazioniV68!.misuraStazioneV68(normalizzata,'quotaM'),approx:false,
      link:safeUrl(normalizzata.paginaFonte),observed:normalizzata.rilevazione||undefined,
      snapshot:storico,cacheObsoletaV68:cacheObsoleta,
      values:Object.fromEntries(metrics.map(m=>[m[0],this.moduloStazioniV68!.misuraStazioneV68(normalizzata,m[0])]))};
    // Solo una dichiarazione esplicita del produttore consente il confronto MSL.
    // La pressioneHpa generica continua ad alimentare esclusivamente i segnaposto reali.
    const refV70=raw as unknown as {pressioneMslHpa?:unknown;riferimentoPressione?:unknown};
    const mslV70=refV70.pressioneMslHpa;
    if(typeof mslV70==='number'&&Number.isFinite(mslV70)&&mslV70>=870&&mslV70<=1100)p.pressureMslV70=mslV70;
    else if(refV70.riferimentoPressione==='msl'&&typeof p.values['pressioneHpa']==='number')p.pressureMslV70=p.values['pressioneHpa'] as number;
    p.haMisureV69=Object.values(p.values).some(v=>typeof v==='number'&&Number.isFinite(v));
    this.locate(p,raw,raw.provincia||undefined,raw.comune||undefined);
    // L'anagrafica condivisa recupera nome, provincia e regione; non sovrascrive coordinate esistenti.
    p.name=normalizzata.nome;
    p.source=normalizzata.fonte;
    const regione=this.aggregazioneV68.regioneStazione(normalizzata);
    if(regione!=='ND')p.region=regione;
    p.province=normalizzata.provincia||p.province;
    p.comune=normalizzata.comune||p.comune;
    p.network=this.aggregazioneV68.gruppoRete(normalizzata);
    if(p.lat===undefined||p.lng===undefined){
      this.locate(p,normalizzata,p.province,p.comune);
      p.network=this.aggregazioneV68.gruppoRete(normalizzata);
    }
    p.archiveRegionV82=p.region; this.normalizeRegionV82(p); return {...normalizzata,pointV68:p,sourceKeyV68:f.id};
  }

  private assegnaIdGeoV68(p:Point):Point {
    const canonical=p.stationIdV68||p.id;
    let id=this.idsGeoV68.get(canonical);
    if(!id){
      const raw=p.rawIdV68||p.id;
      id=raw;
      if(this.idsOccupatiV68.has(id)&&this.idsOccupatiV68.get(id)!==canonical){
        id='mc68:'+encodeURIComponent(canonical);
        while(this.idsOccupatiV68.has(id)&&this.idsOccupatiV68.get(id)!==canonical)id+='~';
      }
      this.idsGeoV68.set(canonical,id);this.idsOccupatiV68.set(id,canonical);
    }
    if(id===p.id)return p;
    const point={...p,id};
    // Un eventuale override esplicito sul nuovo ID ha precedenza.
    const o=this.overrides[id];
    if(o&&valid(o.lat,o.lng)){point.lat=Number(o.lat);point.lng=Number(o.lng);point.approx=false;point.geoMethod='manuale';}
    return point;
  }

  private aggregaPuntiV68(rows:RigaGeoV68[], failures:string[], finale:boolean):Point[] {
    const live=rows.filter(r=>!r.pointV68.snapshot);
    const esterne=live.filter(r=>r.sourceKeyV68!=='ecowitt');
    const ecowitt=live.filter(r=>r.sourceKeyV68==='ecowitt');
    this.righeLiveV68=this.aggregazioneV68.aggrega(esterne,ecowitt,180);
    const idsLive=new Set(this.righeLiveV68.map(r=>r.id));
    const chiaviLive=new Set<string|null>(this.righeLiveV68.map(r=>this.aggregazioneV68.chiaveGeografica(r)).filter(k=>k!==null));
    const storiche=this.aggregazioneV68.rimuoviDoppioni(rows.filter(r=>r.pointV68.snapshot))
      .filter(r=>!idsLive.has(r.id)&&!chiaviLive.has(this.aggregazioneV68.chiaveGeografica(r)));
    const points=[...this.righeLiveV68,...storiche].map(r=>this.assegnaIdGeoV68(r.pointV68));
    // Mantiene le vecchie anagrafiche solo per le fonti effettivamente fallite, mai come dati recenti.
    if(finale&&failures.length){
      const ids=new Set(points.map(p=>p.stationIdV68||p.id));
      for(const p of this.stations){
        if(p.sourceKeyV68&&failures.includes(p.sourceKeyV68)&&!ids.has(p.stationIdV68||p.id)){
          points.push({...p,snapshot:true});ids.add(p.stationIdV68||p.id);
        }
      }
    }
    return points;
  }

  async loadStations(force=false){
    if(this.loadingStations||this.stationsLoaded&&!force)return;
    this.loadingStations=true;this.failed=[];this.update();
    const rows:RigaGeoV68[]=[];const failures:string[]=[];
    const report:typeof this.reportFontiV68={};
    const progressiveV401=!this.stationsLoaded;
    let lastPublishV401=0;
    const publishV401=()=>{
      if(!progressiveV401||this.disposed||this.mode==='webcam'||!rows.length)return;
      const now=performance.now();if(now-lastPublishV401<3000)return;
      lastPublishV401=now;
      this.stations=this.aggregaPuntiV68(rows,failures,false);
      this.refresh();
    };
    const converti=async(stazioni:StazioneGenerali[],f:FonteGenerali,storico:boolean,cache:boolean)=>{
      let accettate=0,sliceStartedV40=performance.now();
      for(let i=0;i<stazioni.length;i++){
        if(i%16===0&&performance.now()-sliceStartedV40>=8){
          await this.yieldV40();if(this.disposed)return accettate;sliceStartedV40=performance.now();
        }
        const raw=stazioni[i];
        if(!raw)continue;
        const row=this.puntoStazioneV68(raw,f,storico,cache);
        if(row){rows.push(row);accettate++;}
      }
      return accettate;
    };
    try{
      if(!this.moduloStazioniV68){
        this.moduloStazioniV68=await import('../stazioni-meteo/italia-meteo/stazioni-aggregazione-v68');
        this.aggregazioneV68=new this.moduloStazioniV68.AggregazioneStazioniV68();
      }
      if(this.disposed)return;
      let index=0;
      const worker=async()=>{
        while(index<stationSources.length&&!this.disposed){
          const f=stationSources[index++];
          const stat=report[f.id]={ricevute:0,accettate:0,cacheObsoleta: false as boolean,snapshot:0,errore:''};
          const q=new URLSearchParams({'ngsw-bypass':'1','_':String(Date.now())});
          if(f.rete)q.set('rete',f.rete);
          if(f.regione&&f.rete)q.set('regione',f.regione);
          try{
            const r=await firstValueFrom(conMappaturaMeteoNetwork(
              this.http.get<any>(f.url+'?'+q).pipe(timeout(f.id==='torino'?35000:25000)),f.id==='mnw'));
            if(!Array.isArray(r?.stazioni)||!r.stazioni.length)throw Error('Risposta senza stazioni');
            stat.ricevute=r.stazioni.length;stat.cacheObsoleta=!!r.cacheObsoleta;
            // Una cache server può contenere rilevazioni recenti: non è uno snapshot storico.
            stat.accettate=await converti(r.stazioni,f,false,stat.cacheObsoleta);
            if(!stat.accettate&&!this.disposed)throw Error('Nessuna stazione meteo valida');
          }catch(e){
            if(this.disposed)return;
            failures.push(f.id);stat.errore=this.erroreFonteV69(e);
            if(f.snapshot){
              try{
                const r=await firstValueFrom(conMappaturaMeteoNetwork(
                  this.http.get<any>('/assets/data/'+f.snapshot).pipe(timeout(5000)),f.id==='mnw'));
                if(Array.isArray(r?.stazioni))stat.snapshot=await converti(r.stazioni,f,true,true);
              }catch{/* Nessuno snapshot disponibile. */}
            }
          }
          publishV401();
        }
      };
      await Promise.all([worker(),worker(),worker(),(async()=>{
        const f:FonteGenerali={id:'ecowitt',nome:'Ecowitt',url:''};
        const stat=report[f.id]={ricevute:0,accettate:0,cacheObsoleta: false as boolean,snapshot:0,errore:''};
        try{
          const r=await firstValueFrom(caricaStazioniEcowitt(this.http));
          stat.ricevute=r.stazioni.length;stat.cacheObsoleta=!!r.cacheObsoleta;
          stat.accettate=await converti(r.stazioni,f,false,stat.cacheObsoleta);
          if(r.errore){failures.push(f.id);stat.errore=String(r.errore);}
        }catch(e){failures.push(f.id);stat.errore=this.erroreFonteV69(e);}
        publishV401();
      })()]);
      if(this.disposed)return;
      this.stations=this.aggregaPuntiV68(rows,failures,true);
      this.reportFontiV68=report;
      this.failed=failures;this.stationsLoaded=true;
      this.mapHost.nativeElement.dataset['mcStationsComplete']='1';
      if(this.selected?.kind==='meteo'){
        const selected=this.selected;
        this.selected=this.stations.find(p=>p.stationIdV68===selected.stationIdV68&&!!selected.stationIdV68)
          ||this.stations.find(p=>p.id===selected.id);
      }
    }catch{
      if(!this.disposed){this.error='Impossibile completare il caricamento delle stazioni meteo.';this.failed=failures;}
    }finally{this.loadingStations=false;this.refresh();}
  }
  refresh(){if(this.disposed)return;const base=this.mode==='webcam'?this.cameras:this.mode==='meteo'?this.stations:[...this.cameras,...this.stations];this.regions=[...new Set(base.map(p=>p.region).filter(Boolean))].sort();const q=norm(this.search);this.shown=base.filter(p=>(!q||norm(p.name+' '+p.source).includes(q))&&(!this.region||p.region===this.region)&&(!this.minimum||(p.altitude!==null&&p.altitude>=this.minimum))&&(!this.exactOnly||!p.approx&&p.lat!==undefined)&&(!this.onlyFavorites||this.favorites.has(p.id)));this.located=0;this.missingV41=0;this.locatedV41=0;this.recentV41=0;this.recentAllV68=0;for(const p of this.shown){if(p.kind==='meteo'&&this.fresh(p))this.recentAllV68++;if(p.lat===undefined||p.lng===undefined){this.missingV41++;continue;}this.locatedV41++;if(this.onMap(p))this.located++;if(p.kind==='meteo'&&this.fresh(p)&&p.values[this.metric]!=null)this.recentV41++;}const missing=this.missingV41;this.status=this.loading?'Caricamento reti…':`${this.located} sulla mappa · ${missing} senza coordinate`;if(this.mapReady){for(const kind of ['webcam','meteo']){const features=this.shown.filter(p=>p.kind===kind&&this.onMap(p)) .map(p=>({p,live:this.fresh(p)&&p.values[this.metric]!=null})).sort((a,b)=>Number(b.live)-Number(a.live)).map(x=>x.p).map(p=>({type:'Feature' as const,geometry:{type:'Point' as const,coordinates:[p.lng!,p.lat!]},properties:{id:p.id,kind:p.kind,name:p.name,approx:p.approx,value:this.fresh(p)?p.values[this.metric]??null:null,label:kind==='webcam'?'▣':this.fresh(p)&&p.values[this.metric]!=null?this.formatValue(p)+(this.unit==='°C'?'':this.unit==='%'?'%':''):'',live:this.fresh(p)&&p.values[this.metric]!=null,priority:this.markerPriorityV88(p),color:this.color(p),fill:this.markerFill(p)}}));(this.map?.getSource(kind) as GeoJSONSource|undefined)?.setData({type:'FeatureCollection',features});}}this.syncViewport();this.updateSeoRanksV64();this.update();this.scheduleInterpolationV70();}
  fresh(p:Point){if(p.kind==='webcam')return true;if(p.snapshot||p.haMisureV69===false)return false;let cached=this.observedCacheV40.get(p);if(!cached||cached.observed!==p.observed){cached={observed:p.observed,time:Date.parse(p.observed||'')};this.observedCacheV40.set(p,cached);}const age=Date.now()-cached.time;return Number.isFinite(cached.time)&&age<=180*60000&&age>=-300000;}
  private paletteCache=new Map<string,{fill:string;accent:string;tone:string}>();
  private palette(metric:string,v:number|null|undefined){
    const n=typeof v==='number'&&Number.isFinite(v)?v:null;
    const key=metric+':'+n;const cached=this.paletteCache.get(key);if(cached)return cached;
    const columns:Record<string,string>={temperaturaC:'temp',minimaC:'tempMin',massimaC:'tempMax',pioggiaOggiMm:'pioggia',ventoKmh:'vento',rafficaMassimaOggiKmh:'vento',umiditaPct:'umidita',pressioneHpa:'pressione'};
    let result={fill:'#182c43',accent:'#49617b',tone:'#c5d5e5'};
    if(metric==='rainRateMmH'&&n!==null&&n>=0){const c=n===0?'#34495e':n<0.5?'#17618b':n<2?'#167ca0':n<5?'#1966aa':n<10?'#344cbd':n<30?'#6537b5':n<60?'#a125b7':'#c12ac8';result={fill:c,accent:n===0?'#8092a2':'#9edcff',tone:'#ffffff'};}
    else if(n!==null&&n>=0&&n<=15&&['temperaturaC','minimaC','massimaC'].includes(metric)){
      // V96: distinct cool-to-warm bands, interpolated without green.
      const stops:[number,string][]=[[0,'#1765b2'],[2,'#087f9d'],[4,'#236c8e'],[6,'#465f9d'],[8,'#665b86'],[10,'#78596c'],[12,'#856344'],[15,'#92651e']];
      const hi=stops.findIndex(x=>x[0]>=n);
      const lo=Math.max(0,hi-1), a=stops[lo], b=stops[Math.max(0,hi)];
      const t=a[0]===b[0]?0:(n-a[0])/(b[0]-a[0]);
      const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
      const hex=(parts:number[])=>'#'+parts.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('');
      const aa=rgb(a[1]),bb=rgb(b[1]);
      const channels=aa.map((x,i)=>x+(bb[i]-x)*t);
      result={fill:hex(channels),accent:hex(channels.map(x=>x+(255-x)*.48)),tone:'#ffffff'};
    }
    else if(columns[metric]){const style=historyPalette(columns[metric],n,'day');const get=(name:string)=>style.match(new RegExp('--'+name+':(#[0-9a-f]{6})(?:;|$)','i'))?.[1];result={fill:get('wash-alt')||result.fill,accent:get('accent')||result.accent,tone:get('tone')||result.tone};}
    if(this.paletteCache.size>=8192)this.paletteCache.clear();this.paletteCache.set(key,result);return result;
  }
  color(p:Point){return p.kind==='webcam'?'#32d9f3':!this.fresh(p)||p.values[this.metric]==null?'#8191a6':this.palette(this.metric,p.values[this.metric]).accent;}
  markerFill(p:Point){return this.palette(this.metric,p.values[this.metric]).fill;}
  readingStyle(p:Point,metric:string){const c=this.palette(metric,p.values[metric]);return '--reading-fill:'+c.fill+';--reading-accent:'+c.accent+';--reading-tone:'+c.tone;}
  readingValue(p:Point,metric:string){const v=p.values[metric];return typeof v==='number'&&Number.isFinite(v)?this.numberFormatV40.format(v):'—';}
  get paletteLegend(){const temp=['temperaturaC','minimaC','massimaC'].includes(this.metric);const values=temp?[-15,-5,-0.1,0,3,6,9,12,15,20,30,40,43]:this.metric==='pioggiaOggiMm'?[0,0.5,5,20,50,100]:this.metric==='rainRateMmH'?[0,0.5,2,5,10,30,60]:this.metric==='ventoKmh'||this.metric==='rafficaMassimaOggiKmh'?[0,20,40,75,130]:this.metric==='umiditaPct'?[0,25,50,75,100]:[970,990,1013,1025,1050];return values.map(v=>({label:v.toLocaleString('it-IT'),color:this.palette(this.metric,v).fill,accent:this.palette(this.metric,v).accent}));}

  private installLayers(){
    const m=this.map;if(!m||m.getSource('webcam'))return;
    if(!m.hasImage('mc-weather-badge')){
      const size=48, data=new Uint8Array(size*size*4);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const dx=Math.abs(x-23.5)-10,dy=Math.abs(y-23.5)-10;
        const d=Math.hypot(Math.max(dx,0),Math.max(dy,0))+Math.min(Math.max(dx,dy),0)-10;
        const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.max(0,Math.min(255,192-d*16));
      }
      m.addImage('mc-weather-badge',{width:size,height:size,data},{sdf:true,pixelRatio:2,stretchX:[[16,32]],stretchY:[[16,32]],content:[8,8,40,40]});
    }
    if(!m.hasImage('mc-camera-v46')){
      const size=48,data=new Uint8Array(size*size*4);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const body=x>=5&&x<=42&&y>=16&&y<=36;
        const top=x>=16&&x<=31&&y>=10&&y<16;
        if(!body&&!top)continue;
        const r=Math.hypot(x-23.5,y-25.5),i=(y*size+x)*4;
        const dark=r<9&&r>4;
        data[i]=dark?12:175;data[i+1]=dark?42:238;data[i+2]=dark?58:250;data[i+3]=255;
      }
      m.addImage('mc-camera-v46',{width:size,height:size,data},{pixelRatio:2});
    }
    for(const kind of ['webcam','meteo']){
      m.addSource(kind,{type:'geojson',data:{type:'FeatureCollection',features:[]},cluster:kind==='webcam',clusterRadius:Math.max(1,Math.round(48-47*(this.webcamDensity-1)/99)),clusterMaxZoom:14});
      if(kind==='webcam'){
        m.addLayer({id:'webcam-halo',type:'circle',source:kind,filter:['has','point_count'],paint:{'circle-radius':['step',['get','point_count'],28,25,34,100,42],'circle-color':'#31d8fa','circle-opacity':.18,'circle-blur':.65}});
        m.addLayer({id:'webcam-clusters',type:'circle',source:kind,filter:['has','point_count'],paint:{'circle-color':'#103d50','circle-opacity':.96,'circle-stroke-color':'#63e8ff','circle-stroke-width':2,'circle-radius':['step',['get','point_count'],19,25,24,100,30]}});
        m.addLayer({id:'webcam-count',type:'symbol',source:kind,filter:['has','point_count'],layout:{'text-font':['Noto Sans Regular'],'text-field':['get','point_count_abbreviated'],'text-size':16,'text-allow-overlap':true},paint:{'text-color':'#e5faff'}});
      }
      m.addLayer({id:kind+'-points',type:'circle',source:kind,filter:['!',['has','point_count']],paint:{'circle-radius':kind==='webcam'?14:['case',['get','live'],3,4],'circle-color':kind==='webcam'?'#0c2d40':['get','color'],'circle-stroke-color':['get','color'],'circle-stroke-width':['case',['get','approx'],1,2],'circle-opacity':kind==='webcam'?.95:['case',['get','live'],.55,.65], 'circle-stroke-opacity':kind==='webcam'?1:['case',['get','live'],0,.65]}});
      m.addLayer({id:kind+'-selected',type:'circle',source:kind,filter:['==',['get','id'],''],paint:{'circle-radius':kind==='webcam'?23:35,'circle-color':'#67edff','circle-opacity':.14,'circle-stroke-color':'#fff4aa','circle-stroke-width':3}});
      if(kind==='webcam')m.addLayer({id:'webcam-group-selected',type:'circle',source:kind,filter:['==',['get','cluster_id'],-1],paint:{'circle-radius':['step',['get','point_count'],24,25,29,100,35],'circle-color':'#67edff','circle-opacity':.12,'circle-stroke-color':'#d5ffff','circle-stroke-width':4}});
      m.addLayer({id:kind+'-labels',type:'symbol',source:kind,filter:kind==='webcam'?['!',['has','point_count']]:['==',['get','live'],true],layout:{...(kind==='meteo'?{'icon-image':'mc-weather-badge','icon-text-fit':'both','icon-text-fit-padding':[4,8,4,8],'icon-allow-overlap':false,'icon-ignore-placement':false}:{}),'text-font':['Noto Sans Regular'],'text-field':['get','label'],'text-size':kind==='webcam'?18:['interpolate',['linear'],['zoom'],5,20,11,26],'text-offset':[0,0],'text-allow-overlap':kind==='webcam','text-ignore-placement':kind==='webcam','symbol-sort-key':['coalesce',['get','priority'],1],'text-padding':7},paint:{...(kind==='meteo'?{'icon-color':['get','fill'],'icon-halo-color':['get','color'],'icon-halo-width':2.5}:{}),'text-color':kind==='meteo'?'#ffffff':['get','color'],'text-halo-color':'#07131f','text-halo-width':kind==='webcam'?2:1,'text-halo-blur':.15}});
    }
    this.installBordersV73();
    this.raiseBordersV73();
    this.applyDensity();
    this.applyMarkerVisibilityV73();
    this.syncSelection();
    if(this.handlersInstalled)return;this.handlersInstalled=true;
    const layers=['webcam-clusters','webcam-count','webcam-points','webcam-labels','meteo-points','meteo-labels'];
    m.on('mousemove',e=>{if(window.matchMedia('(pointer: coarse)').matches)return;this.hoverPointV401=e.point;if(this.hoverFrameV401!==null)return;this.hoverFrameV401=requestAnimationFrame(()=>{this.hoverFrameV401=null;if(this.disposed||!this.mapReady||!this.hoverPointV401)return;const cursor=this.showNearbyMarkersV72&&m.queryRenderedFeatures(this.hoverPointV401,{layers}).length?'pointer':'';if(m.getCanvas().style.cursor!==cursor)m.getCanvas().style.cursor=cursor;});});
    m.on('click',async e=>{
      if(!this.mapReady)return;let token=++this.clickEpoch;
      const hits=this.showNearbyMarkersV72?m.queryRenderedFeatures([[e.point.x-12,e.point.y-12],[e.point.x+12,e.point.y+12]],{layers}):[];
      if(!hits.length){void this.findNearbyV71(e.lngLat.lat,e.lngLat.lng);return;}
      if(this.nearbyCenterV71){this.clearGroup();token=++this.clickEpoch;}
      const cluster=hits.find(f=>f.source==='webcam'&&f.properties?.['cluster_id']!==undefined);
      if(cluster){
        const source=m.getSource('webcam') as GeoJSONSource;const id=Number(cluster.properties['cluster_id']);this.activeCluster=id;
        try{
          const count=Number(cluster.properties['point_count']);
          const leaves=await source.getClusterLeaves(id,count,0);
          if(this.disposed||token!==this.clickEpoch)return;
          const ids=new Set(leaves.map(f=>String(f.properties?.['id'])));
          const points=this.shown.filter(p=>p.kind==='webcam'&&ids.has(p.id));
          this.showGroup(points,`${points.length} webcam nel gruppo`);
          const coords=points.filter(p=>p.lat!==undefined&&p.lng!==undefined);
          if(points.length<=12||coords.every(p=>p.lat===coords[0]?.lat&&p.lng===coords[0]?.lng))return;
          this.galleryOpen=true;this.update();
          const zoom=await source.getClusterExpansionZoom(id);
          if(this.disposed||token!==this.clickEpoch)return;
          if(cluster.geometry.type==='Point')m.easeTo({center:[cluster.geometry.coordinates[0],cluster.geometry.coordinates[1]],zoom:Math.max(m.getZoom(),Math.min(11,m.getZoom()+2,zoom)),duration:650});
        }catch{if(token===this.clickEpoch&&!this.disposed){this.mapNotice='Gruppo in aggiornamento: riprova dopo il caricamento.';this.update();}}
        return;
      }
      const keys=new Set(hits.filter(f=>f.properties?.['id']!==undefined).map(f=>f.source+':'+String(f.properties['id'])));
      const points=this.shown.filter(p=>keys.has(this.key(p)));
      const labelHit=hits.find(f=>f.layer.id==='meteo-labels');const direct=labelHit&&points.find(p=>p.kind==='meteo'&&p.id===String(labelHit.properties?.['id']));
      if(!points.length)return;
      const close=[...new Map([...points,...points.flatMap(p=>this.nearby(p))].map(p=>[this.key(p),p])).values()];
      this.activeCluster=undefined;this.showGroup(close,`${close.length} postazioni vicine`);
      if(direct)this.select(direct,false);else if(points.some(p=>p.kind==='webcam')){this.galleryOpen=true;this.update();}else if(points.length===1)this.select(points[0],false);
    });
  }
  select(p:Point,fly=true){this.galleryOpen=false;/* MC_V56_SELECT */this.panelOpen=!(p.kind==='meteo' && typeof window!=='undefined' && window.matchMedia('(max-width:1025px) and (orientation:portrait), (pointer:coarse) and (orientation:landscape) and (max-height:600px)').matches);this.selected=p;this.imageFailed=false;this.imageVersion=0;this.syncSelection();if(fly&&p.lat!==undefined&&p.lng!==undefined)this.map?.easeTo({center:[p.lng,p.lat],zoom:Math.max(this.map?.getZoom()??8,8),duration:500});this.update();if(p.kind==='meteo')this.revealStationCardV56();}
  private previewRevision = 0;
  previewUrl(p: Point): string {
    const url = p.image || '';
    if (!url || !this.previewRevision) return url;
    try { const u = new URL(url); u.searchParams.set('_mc', String(this.previewRevision)); return u.href; } catch { return url; }
  }
  async refreshActiveMode(): Promise<void> {
    if(!this.geoReadyV40){this.ensureMapStartedV40();return;}
    if (this.loading) return;
    if (this.mode !== 'meteo') {
      this.failedPreviews.clear();
      this.previewRevision = Date.now();
      if (this.selected?.kind === 'webcam') this.reloadImage();
      this.update();
    }
    if (this.mode !== 'webcam') await this.zone.runOutsideAngular(()=>this.loadStations(true));
  }

  reloadImage(){if(this.selected)this.failedPreviews.delete(this.key(this.selected));this.imageVersion=Date.now();this.imageFailed=false;this.update();}
  favorite(p:Point){if(this.favorites.has(p.id))this.favorites.delete(p.id);else this.favorites.add(p.id);try{localStorage.setItem('mc-geo-favorites',JSON.stringify([...this.favorites]));}catch{}this.refresh();}
  reset(){this.clearGroup();if(this.mapReady)this.map?.setTerrain(null);this.map?.fitBounds([[6.5,35.6],[18.7,47.3]],{padding:35,pitch:0,bearing:0,duration:700});this.tilted=false;}
  tilt(){const m=this.map;if(!m||!this.mapReady)return;this.tilted=!this.tilted;if(this.tilted){if(!m.getSource('mc-dem'))m.addSource('mc-dem',{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,maxzoom:15,encoding:'terrarium',attribution:'<a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen / Tilezen terrain</a>'});m.setTerrain({source:'mc-dem',exaggeration:1.2});}else m.setTerrain(null);m.easeTo({pitch:this.tilted?55:0,bearing:this.tilted?-15:0});}
  // MC_ESCAPE_ROOT_V29_7
  private rootImmersiveStyles: Array<{name:string;value:string;priority:string}> | null = null;
  private syncImmersiveRoot(active:boolean){
    if(typeof document==='undefined')return;
    const style=document.documentElement.style;
    if(active){
      if(!this.rootImmersiveStyles)this.rootImmersiveStyles=['zoom','overflow'].map(name=>({name,value:style.getPropertyValue(name),priority:style.getPropertyPriority(name)}));
      style.setProperty('zoom','1','important');
      style.setProperty('overflow','hidden','important');
    }else if(this.rootImmersiveStyles){
      for(const saved of this.rootImmersiveStyles){if(saved.value)style.setProperty(saved.name,saved.value,saved.priority);else style.removeProperty(saved.name);}
      this.rootImmersiveStyles=null;
    }
  }
  private readonly mcAdaptiveWebcamMapsV464 = new WeakSet<object>();
  private readonly mcAdaptiveWebcamRadiiV464 = new WeakMap<object, number>();
  private mcAdaptiveWebcamV464(m: any): void {
    const refresh = () => {
      if(this.disposed || this.map !== m) return;
      const layer = m.getLayer('webcam-clusters');
      if(!layer || typeof layer.source !== 'string') return;
      const source = m.getSource(layer.source);
      if(!source || typeof source.setClusterOptions !== 'function') return;
      const zoom = m.getZoom();
      const radius = zoom < 5.5 ? 45 : zoom < 6.5 ? 35 : zoom < 7.5 ? 25 : zoom < 9 ? 15 : zoom < 12 ? 10 : 5;
      if(this.mcAdaptiveWebcamRadiiV464.get(source) === radius) return;
      // Preserve clustering of nearby/coincident coordinates.
      source.setClusterOptions({cluster:true, clusterRadius:radius, clusterMaxZoom:14});
      this.mcAdaptiveWebcamRadiiV464.set(source, radius);
    };
    if(!this.mcAdaptiveWebcamMapsV464.has(m)){
      this.mcAdaptiveWebcamMapsV464.add(m);
      m.on('zoomend', refresh);
    }
    refresh();
  }
  private resizeImmersive(){this.syncImmersiveRoot(this.full);this.update();requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!this.disposed){this.map?.resize();this.applyDensity();}}));}
  private onFull=()=>{
    const nativeFull=document.fullscreenElement===this.shell.nativeElement;
    if(!nativeFull&&this.full&&(this.photoOpen||Date.now()-this.photoClosedAt<1500)){
      // Native Escape cannot be cancelled reliably. Preserve immersive layout in the viewport.
      if(this.photoOpen)this.closePhoto();
      this.full=true;
    }else{this.full=nativeFull;}
    this.resizeImmersive();
  };
  async fullscreen(){this.compactControlsV56=false;this.ensureMapStartedV40();this.photoClosedAt=0;if(this.photoOpen)this.closePhoto();this.photoClosedAt=0;try{if(document.fullscreenElement===this.shell.nativeElement)await document.exitFullscreen();else if(this.full){this.full=false;this.map?.resize();}else if(this.shell.nativeElement.requestFullscreen)await this.shell.nativeElement.requestFullscreen();else {this.full=!this.full;this.map?.resize();}}catch{this.full=!this.full;this.map?.resize();}this.resizeImmersive();}
  ngOnDestroy(){this.clearNearbyV71();this.cancelInterpolationV70();if(this.searchTimerV41!==undefined)clearTimeout(this.searchTimerV41);if(this.hoverFrameV401!==null)cancelAnimationFrame(this.hoverFrameV401);this.clearStartupV40();if(this.densityFrameV40!==null){cancelAnimationFrame(this.densityFrameV40);this.densityFrameV40=null;}this.syncImmersiveRoot(false);this.disposed=true;if(this.timer)clearInterval(this.timer);if(typeof document!=='undefined')document.removeEventListener('fullscreenchange',this.onFull);this.resize?.disconnect();this.map?.remove();}
}
