import { webcamCandidateV801 } from '../shared/webcam-dashboard/webcam-image-v801';
import { useRouteStyleV710 } from '../service/route-style-v710';

import { historyPalette } from '../shared/storico-stazione/storico-palette';
import { GeoLocator, geoKey, GeoHit } from './geo-locator';
import { ProvinceIndexV763 } from './geo-province-v763';
import { afterNextRender, ChangeDetectorRef, ChangeDetectionStrategy, NgZone, Component, ElementRef, OnDestroy, ViewChild, ViewEncapsulation, Input, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';
import type { Map as GLMap, GeoJSONSource } from 'maplibre-gl';
import { webcamSources, stationSources } from './geo-sources';
import type { AggregazioneStazioniV68, StazioneGenerali, FonteGenerali } from '../stazioni-meteo/italia-meteo/stazioni-aggregazione-v68';
import { SEOService } from '../service/seoservice.service';

type Mode = 'webcam'|'meteo'|'tutti';
type PrimaryModeV32 = 'webcam'|'meteo'|'interpolate'|'radar';
type Point = {id:string; kind:'webcam'|'meteo'; name:string; region:string; archiveRegionV82?:string; source:string; altitude:number|null; lng?:number; lat?:number; approx:boolean; geoMethod?:string; province?:string; provinceInferredV789?:boolean; comune?:string; network?:string; image?:string; link?:string; windy?:boolean; observed?:string; snapshot?:boolean; haMisureV69?:boolean; cacheObsoletaV68?:boolean; rawIdV68?:string; stationIdV68?:string; sourceKeyV68?:string; pressureMslV70?:number; historyDayV721?:string; historyRainPartialV721?:boolean; values:Record<string,number|null>};
type RigaGeoV68 = StazioneGenerali & { pointV68:Point; sourceKeyV68:string };
type Town = {nome:string; provincia:string; regione:string; lat:number; lng:number};
const metrics = [ ['temperaturaC','Temperatura','°C'], ['minimaC','Minima','°C'], ['massimaC','Massima','°C'], ['pioggiaOggiMm','Pioggia','mm'], ['rainRateMmH','Rain rate','mm/h'], ['ventoKmh','Vento','km/h'], ['rafficaMassimaOggiKmh','Raffica','km/h'], ['umiditaPct','Umidità','%'], ['pressioneHpa','Pressione','hPa'] ];
const seoMetricsV64 = [{"slug": "temperature", "metric": "temperaturaC", "title": "Mappa Temperature Italia Oggi – Dati in Tempo Reale", "heading": "Temperature in Italia", "description": "Consulta le temperature osservate dalle stazioni meteo italiane, confronta le zone più fredde e calde e consulta gli ultimi dati disponibili.", "info": "Temperature dell’aria in °C: confronta gli ultimi valori osservati dalle stazioni. Le classifiche mostrano sia il freddo sia il caldo.", "order": "both", "subtitle": "Temperature attuali e zone più fredde e calde."}, {"slug": "minime", "metric": "minimaC", "title": "Temperature Minime Oggi in Italia – Mappa Live", "heading": "Minime oggi in Italia", "description": "Scopri le temperature minime giornaliere in Italia, le località più fredde e le possibili gelate attraverso le osservazioni delle stazioni meteo.", "info": "Minime giornaliere in °C riportate dalle reti: il periodo di riferimento dipende dalla fonte. I valori sotto zero segnalano possibili gelate.", "order": "asc", "subtitle": "Temperature minime giornaliere e località più fredde."}, {"slug": "massime", "metric": "massimaC", "title": "Temperature Massime Oggi in Italia – Mappa Live", "heading": "Massime oggi in Italia", "description": "Consulta la mappa delle temperature massime giornaliere in Italia e confronta le località più calde con i dati delle stazioni meteorologiche.", "info": "Massime giornaliere in °C riportate dalle reti: confronta i picchi di temperatura, tenendo conto della quota e del periodo della fonte.", "order": "desc", "subtitle": "Temperature massime giornaliere e località più calde."}, {"slug": "pioggia", "metric": "pioggiaOggiMm", "title": "Mappa Pioggia Italia Oggi – Accumuli in Tempo Reale", "heading": "Pioggia oggi in Italia", "description": "Mappa degli accumuli di pioggia giornalieri in Italia: confronta le precipitazioni in millimetri e le stazioni con i maggiori quantitativi.", "info": "Pioggia cumulata in mm nel periodo giornaliero della fonte: non è un radar né una previsione. I valori nulli non equivalgono a zero.", "order": "desc", "subtitle": "Accumuli giornalieri di pioggia in millimetri."}, {"slug": "vento", "metric": "ventoKmh", "title": "Mappa Vento Italia – Velocità in Tempo Reale", "heading": "Vento in Italia", "description": "Consulta la velocità del vento osservata dalle stazioni meteo italiane e confronta le località più ventose sulla mappa interattiva.", "info": "Velocità del vento in km/h riportata dalle stazioni. L’intervallo di media può variare secondo la rete; non coincide con la raffica massima.", "order": "desc", "subtitle": "Velocità del vento osservata dalle stazioni."}, {"slug": "raffiche", "metric": "rafficaMassimaOggiKmh", "title": "Raffiche di Vento Oggi in Italia – Mappa Live", "heading": "Raffiche oggi in Italia", "description": "Mappa delle raffiche massime giornaliere in Italia: osserva i picchi di vento in km/h e confronta le stazioni con le raffiche più intense.", "info": "Raffiche massime giornaliere in km/h secondo la fonte: indicano picchi di vento, non velocità sostenute né una previsione.", "order": "desc", "subtitle": "Raffiche massime giornaliere in km/h."}, {"slug": "umidita", "metric": "umiditaPct", "title": "Mappa Umidità Italia in Tempo Reale", "heading": "Umidità in Italia", "description": "Confronta l’umidità relativa dell’aria in Italia con le osservazioni delle stazioni meteo e individua le aree più secche e più umide.", "info": "Umidità relativa in percentuale: dipende anche dalla temperatura. Le classifiche confrontano i valori più bassi e più alti disponibili.", "order": "both", "subtitle": "Umidità relativa osservata dalle stazioni."}, {"slug": "pressione", "metric": "pressioneHpa", "title": "Mappa Pressione Atmosferica Italia in Tempo Reale", "heading": "Pressione in Italia", "description": "Consulta la pressione atmosferica delle stazioni meteo italiane in hPa, con mappa interattiva e confronto degli ultimi valori disponibili.", "info": "Pressione in hPa come riportata dalle reti. Le misure alla quota della stazione e quelle ridotte al livello del mare non sono direttamente confrontabili; verifica la fonte.", "order": "none", "subtitle": "Pressione atmosferica in hPa, secondo le reti."}];
const norm = (v:unknown) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const regionKey = (v:unknown) => {const n=norm(v);return n.startsWith('trentinoaltoadige')||n==='sudtirol'?'trentinoaltoadige':n.startsWith('valledaosta')?'valledaosta':n.startsWith('friuliveneziagiulia')?'friuliveneziagiulia':n;};
const num = (v:unknown):number|null => (typeof v==='number'||typeof v==='string' && v.trim()!=='') && Number.isFinite(Number(v)) ? Number(v):null;
const valid = (lat:unknown,lng:unknown) => num(lat)!==null && num(lng)!==null && Number(lat)>=35 && Number(lat)<=48 && Number(lng)>=5 && Number(lng)<=20;
const safeUrl = (v:unknown):string|undefined => typeof v==='string' && /^https:\/\//i.test(v)?v:undefined;
@Component({selector:'mc-geoexplorer', standalone:true, imports:[RouterLink,NgTemplateOutlet], templateUrl:'./geoexplorer.component.html', encapsulation:ViewEncapsulation.None, changeDetection:ChangeDetectionStrategy.OnPush})
export class GeoExplorerComponent implements OnDestroy {
  private readonly provinceRegionsV82: Record<string,string> = Object.fromEntries(Object.entries({
    'Piemonte':'AL AT BI CN NO TO VB VC', 'Valle d’Aosta':'AO', 'Lombardia':'BG BS CO CR LC LO MB MI MN PV SO VA',
    'Trentino-Alto Adige':'BZ TN', 'Veneto':'BL PD RO TV VE VI VR', 'Friuli-Venezia Giulia':'GO PN TS UD',
    'Liguria':'GE IM SP SV', 'Emilia-Romagna':'BO FC FE MO PC PR RA RE RN', 'Toscana':'AR FI GR LI LU MS PI PO PT SI',
    'Umbria':'PG TR', 'Marche':'AN AP FM MC PU', 'Lazio':'FR LT RI RM VT', 'Abruzzo':'AQ CH PE TE', 'Molise':'CB IS',
    'Campania':'AV BN CE NA SA', 'Puglia':'BA BR BT FG LE TA', 'Basilicata':'MT PZ', 'Calabria':'CZ CS KR RC VV',
    'Sicilia':'AG CL CT EN ME PA RG SR TP', 'Sardegna':'CA NU OR SS SU CI VS OG OT'
  }).flatMap(([region,codes])=>codes.split(' ').map(code=>[code,region])));
  // MC V763 - province from local ISTAT polygons, conservative fallback for indicative positions.
  private provinceIndexV763?: ProvinceIndexV763;
  private provinceReadyV763?: Promise<void>;
  private ensureProvinceV763():Promise<void>{
    return this.provinceReadyV763??=(this.get<unknown>('/assets/data/geo-province-v763.json').then(data=>{
      if(!this.disposed)this.provinceIndexV763=new ProvinceIndexV763(data);
    }).catch(error=>{console.warn('[METEO CAMPOLI] Province V763: archivio non disponibile',error);}));
  }
  private normalizeRegionV82(p:Point){
    const explicit=String(p.province||'').trim().toUpperCase();
    const fromName=p.name.match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase()||'';
    const normalize=(v:string)=>this.provinceRegionsV82[v.toUpperCase()]?v.toUpperCase():this.provinceIndexV763?.codeForName(v)||'';
    let code=normalize(explicit)||normalize(fromName);
    p.provinceInferredV789=false;
    // Exact coordinates can also correct an inconsistent province supplied by the feed.
    if(!p.approx&&p.lat!==undefined&&p.lng!==undefined&&valid(p.lat,p.lng)){
      const hit=this.provinceIndexV763?.find(p.lat,p.lng);
      if(hit&&this.provinceRegionsV82[hit])code=hit;
    }
    // Approximate or missing coordinates: only unique, named municipalities, not nearest centroids.
    if(!code){
      for(const value of [p.comune,p.name.replace(/\s*\([A-Z]{2}\)\s*$/i,'')]){
        if(!value)continue;
        const matches=(this.townsByName.get(norm(value))||[]).filter(t=>!p.region||!this.knownRegions.has(regionKey(p.region))||regionKey(t.regione)===regionKey(p.region));
        const codes=new Set(matches.map(t=>normalize(t.provincia)).filter(Boolean));
        if(codes.size===1){code=[...codes][0];break;}
      }
    }
    // Last resort: province of the displayed pin, explicitly indicative if
    // coordinates are approximate. Never guess a nearest province offshore.
    if(!code&&p.lat!==undefined&&p.lng!==undefined&&valid(p.lat,p.lng)){
      const hit=this.provinceIndexV763?.find(p.lat,p.lng);
      if(hit&&this.provinceRegionsV82[hit]){code=hit;p.provinceInferredV789=p.approx;}
    }
    if(code&&this.provinceRegionsV82[code]){
      p.province=code;
      // Do not silently overwrite an archive region with a guessed position.
      if(!p.provinceInferredV789||!p.region||!this.knownRegions.has(regionKey(p.region)))p.region=this.provinceRegionsV82[code];
    }
    else p.province=undefined;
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
  // MC_RADAR_LAYOUT_V32: one primary mode; independent overlay state.
  primaryModeV32:PrimaryModeV32=this.route.snapshot.data['geoRadar']===true?'radar':this.route.snapshot.data['geoInterpolateV74']===true?'interpolate':this.route.snapshot.data['geoMode']==='webcam'?'webcam':'meteo';
  overlayWebcamV32=false; overlayStationsV32=false; overlayRadarV32=false;
  private radarV32?:import('./radar-control').RadarControl;
  private radarInitV32?:Promise<void>;
  get surfaceModeV32(){return this.primaryModeV32==='radar'||this.primaryModeV32==='interpolate';}
  get webcamVisibleV32(){return this.primaryModeV32==='webcam'||(this.surfaceModeV32&&this.overlayWebcamV32);}
  get stationsVisibleV32(){return this.primaryModeV32==='meteo'||(this.surfaceModeV32&&this.overlayStationsV32);}
  private stationsEmbedV517=false;
  get isStationsEmbedV517(){return this.stationsEmbedV517;}
  @Input() set embeddedStationsV517(value:boolean){
    this.stationsEmbedV517=value;
    if(value){this.primaryModeV32='meteo';this.mode='meteo';this.interpolateV70=false;this.panelOpen=false;this.stationDensity=89;}
  }
  // MC_RADAR_EMBED_V530
  embeddedExpandedV530=false;
  get compactEmbeddedRadarV530(){return this.embeddedRadarV509&&!this.embeddedExpandedV530&&!this.full;}
  toggleEmbeddedRadarV530(){
    this.embeddedExpandedV530=!this.embeddedExpandedV530;
    this.compactControlsV56=false;
    if(!this.embeddedExpandedV530){
      if(this.primaryModeV32!=='radar')this.setPrimaryModeV32('radar');
      if(this.overlayStationsV32)this.toggleOverlayV32('meteo');
      if(this.overlayWebcamV32)this.toggleOverlayV32('webcam');
      this.radarV32?.resetPointV504();
      this.clearGroup();this.panelOpen=false;
    }
    this.radarV32?.setEmbeddedExpandedV530(this.embeddedExpandedV530);
    this.resizeImmersive();
  }
  private embeddedAreaV509='';
  get embeddedRadarV509(){return !!this.embeddedAreaV509;}
  @Input() set embeddedRadarAreaV509(area:string){
    this.embeddedAreaV509=area||'italia';
    this.embeddedExpandedV530=true;
    if(!this.map)this.basemap='dark';
    this.primaryModeV32='radar'; this.mode='meteo'; this.interpolateV70=false;
    this.panelOpen=false; this.showNearbyMarkersV72=false; this.sortV86='none';
  }
  private radarBoundsV509(): [[number,number],[number,number]] {
    const areas:Record<string,[[number,number],[number,number]]>={
      lazio:[[11.35,40.95],[14.35,42.95]], nord:[[6.5,43.6],[14.0,47.3]], centro:[[9.5,41.0],[14.4,44.5]],
      sud:[[13.1,37.7],[18.7,42.2]], sardegna:[[8.0,38.7],[10.0,41.4]],
      sicilia:[[11.8,36.5],[15.7,38.5]]};
    return this.embeddedRadarV509?(areas[this.embeddedAreaV509]||[[6.5,35.6],[18.7,47.3]]):[[6.5,35.6],[18.7,47.3]];
  }
  get radarFocusLabelV663():string {
    const labels:Record<string,string>={lazio:'Lazio',nord:'Nord Italia',centro:'Centro Italia',sud:'Sud Italia',sardegna:'Sardegna',sicilia:'Sicilia'};
    return this.embeddedRadarV509&&this.primaryModeV32==='radar'?(labels[this.embeddedAreaV509]||'Italia'):'Italia';
  }
  private radarItalyFocusedV400=false;
  private focusRadarItalyV400(){
    if(this.radarItalyFocusedV400||!this.mapReady||this.primaryModeV32!=='radar')return;
    this.radarItalyFocusedV400=true;
    if(this.mobileImmersiveV717){return;}
    const m=this.map;if(!m)return;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(this.disposed||this.map!==m||this.primaryModeV32!=='radar')return;m.resize();m.fitBounds(this.radarBoundsV509(),{padding:this.embeddedRadarV509?42:24,pitch:0,bearing:0,duration:0});}));
  }
  get radarLabelV440(){return this.radarV32?.frameLabelV440??'RADAR · CARICAMENTO';}
  get radarArchiveV440(){return !!this.radarV32?.archiveV440;}
  get radarQueryV390(){return !!this.radarV32?.queryingV390;}
  analyzeRadarV390(){this.radarV32?.togglePointV390();this.update();}
  radarCardV390(p:Point){if(!this.radarVisibleV32||!Number.isFinite(p.lng)||!Number.isFinite(p.lat))return null;return this.radarV32?.cachedPointV390(p.lng!,p.lat!)??null;}
  get radarVisibleV32(){return this.primaryModeV32==='radar'||(!this.surfaceModeV32&&this.overlayRadarV32);}
  get stationDataV32(){return this.stationsVisibleV32||this.primaryModeV32==='interpolate';}
  mode:Mode=this.primaryModeV32==='webcam'?'webcam':'meteo'; metrics=metrics; metric: string=this.route.snapshot.data['geoMetricV64'] || 'temperaturaC'; search=''; region=''; minimum=0; exactOnly=false; selected?:Point; error=''; status='Inizializzazione cartografia…'; full=false; tilted=false; favorites=new Set<string>(); onlyFavorites=false; imageFailed=false; imageVersion=0; shown:Point[]=[]; located=0; regions:string[]=[]; limit=80; mapNotice='';

  readonly seoLinksV64=seoMetricsV64;
  readonly seoPageV64=seoMetricsV64.find(p=>p.metric===this.route.snapshot.data['geoMetricV64']);
  get showSeoLinksV64(){return !!this.seoPageV64||this.route.snapshot.data['geoMode']==='meteo';}
  seoRanksV64:{label:string;points:Point[]}[]=[];
  seoCountV65=0;
  get activeMetricPageV65(){return this.seoLinksV64.find(p=>p.metric===this.metric);}
  get displaySeoPageV66(){return !this.historyDayV721 && this.seoPageV64 && this.mode!=='webcam' ? this.activeMetricPageV65 : undefined;}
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
    {id:'pressure-high',label:'Pressione più alta',metric:'pressioneHpa',ascending:false},
    {id:'min-high',label:'Minime più alte',metric:'minimaC',ascending:false},
    {id:'max-low',label:'Massime più basse',metric:'massimaC',ascending:true},
    {id:'rain-low',label:'Pioggia minore',metric:'pioggiaOggiMm',ascending:true},
    {id:'wind-low',label:'Vento più debole',metric:'ventoKmh',ascending:true},
    {id:'gust-low',label:'Raffiche più deboli',metric:'rafficaMassimaOggiKmh',ascending:true}
  ];
  sortV86='none';
  // MC_WEBCAM_V99
  readonly webcamSortOptionsV99=[{id:'none',label:'Nessun ordinamento'},{id:'alt-high',label:'Altitudini più alte'},{id:'alt-low',label:'Altitudini più basse'},{id:'name-az',label:'Ordine alfabetico A–Z'},{id:'name-za',label:'Ordine alfabetico Z–A'}];
  webcamSortV99='none';
  setWebcamSortV99(id:string){if(!this.webcamSortOptionsV99.some(o=>o.id===id))return;this.webcamSortV99=id;this.listCacheV42=undefined;this.clearGroup();this.panelOpen=true;this.refresh();}
  private compareWebcamV99(a:Point,b:Point):number{
    const name=a.name.localeCompare(b.name,'it',{sensitivity:'base',numeric:true});
    if(this.webcamSortV99==='name-az')return name||a.id.localeCompare(b.id);
    if(this.webcamSortV99==='name-za')return -name||a.id.localeCompare(b.id);
    const av=a.altitude,bv=b.altitude;
    if(av===null||!Number.isFinite(av))return bv===null||!Number.isFinite(bv)?name:1;
    if(bv===null||!Number.isFinite(bv))return -1;
    return (this.webcamSortV99==='alt-low'?av-bv:bv-av)||name||a.id.localeCompare(b.id);
  }
  private webcamPriorityV99(p:Point):number{
    if(p.altitude===null||!Number.isFinite(p.altitude))return -100000;
    return this.webcamSortV99==='alt-high'?p.altitude:this.webcamSortV99==='alt-low'?-p.altitude:0;
  }
  get activeSortV86(){return this.mode==='webcam'?undefined:this.sortOptionsV86.find(o=>o.id===this.sortV86&&o.metric===this.metric);}
  get nationalSortV86(){return !!this.activeSortV86&&!this.nearbyCenterV71&&!this.groupKeys.length;}
  private rankCacheV86?:{shown:Point[];id:string;rows:Point[]};
  private markerPriorityV88(p:Point):number {
    const order=this.activeSortV86;
    const value=this.valueV789(p,this.metric);
    // In overlap mode MapLibre draws larger sort keys above smaller keys.
    if(order&&p.kind==='meteo'&&typeof value==='number'&&Number.isFinite(value)&&this.fresh(p))return order.ascending?-value:value;
    return p.source==='Ecowitt'?0:1;
  }
  private rankedV86():Point[]{
    const order=this.activeSortV86;if(!order)return [];
    const c=this.rankCacheV86;if(c&&c.shown===this.shown&&c.id===order.id)return c.rows;
    const rows=this.shown.filter(p=>p.kind==='meteo'&&this.fresh(p)&&typeof this.valueV789(p,order.metric)==='number'&&Number.isFinite(this.valueV789(p,order.metric)));
    rows.sort((a,b)=>(order.ascending?1:-1)*(this.valueV789(a,order.metric)!-this.valueV789(b,order.metric)! )||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
    this.rankCacheV86={shown:this.shown,id:order.id,rows};return rows;
  }
  setSortV86(id:string){
    const order=this.sortOptionsV86.find(o=>o.id===id);if(!order||order.metric&&!this.historyMetricAllowedV721(order.metric))return;
    this.sortV86=order.id;this.rankCacheV86=undefined;this.listCacheV42=undefined;
    this.clearGroup();this.panelOpen=true;
    if(order.metric)this.setMetric(order.metric);else{this.applyDensity();this.refresh();}
  }
  get defaultListOrderV733(){return this.metric==='pressioneHpa'?'Ordinamento predefinito':this.metric==='minimaC'?'Minime più basse prima':['temperaturaC','umiditaPct'].includes(this.metric)?'Estremi bassi e alti prima':'Valori più alti prima';}
  get listOrderV65(){if(this.nearbyCenterV71)return 'Distanza crescente dal punto selezionato';if(this.nationalSortV86)return this.activeSortV86!.label+' · tutte le aree filtrate';return this.mode!=='meteo'||this.metric==='pressioneHpa'?'':this.metric==='minimaC'?'Minime più basse prima':['temperaturaC','umiditaPct'].includes(this.metric)?'Estremi bassi e alti prima':'Valori più alti prima';}
  private updateSeoRanksV64(){
    const page=this.displaySeoPageV66;
    this.seoCountV65=0;
    this.seoRanksV64=[];
    if(!page)return;
    const valid=this.stations.filter(p=>this.fresh(p)&&typeof this.valueV789(p,page.metric)==='number'&&Number.isFinite(this.valueV789(p,page.metric)));
    this.seoCountV65=valid.length;
    if(page.order==='none')return;
    valid.sort((a,b)=>this.valueV789(a,page.metric)!-this.valueV789(b,page.metric)!||a.name.localeCompare(b.name));
    const low={label:'Valori più bassi',points:valid.slice(0,10)};
    const high={label:'Valori più alti',points:valid.slice(-10).reverse()};
    this.seoRanksV64=page.order==='both'?[low,high]:page.order==='asc'?[low]:[high];
  }
  seoValueV64(p:Point):string {
    const key=this.displaySeoPageV66?.metric;
    if(!key)return '—';
    const value=this.valueV789(p,key);
    return typeof value==='number'&&this.fresh(p)?this.numberFormatV40.format(value)+' '+(metrics.find(m=>m[0]===key)?.[2]||''):'—';
  }
  get loading(){return this.loadingCameras||(this.historyDayV721?this.historyBusyV721:this.loadingStations);}

  get modeLabel(){return this.primaryModeV32==='radar'?'Radar':this.interpolateV70?'Mappe interpolate':this.primaryModeV32==='webcam'?'Webcam':'Stazioni meteo';}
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
      if(p.lat!==undefined&&p.lng!==undefined){g.located++;if(live&&this.valueV789(p,this.metric)!=null)g.recent++;}
      groups.set(name,g);
    }
    return [...groups.values()].sort((a,b)=>b.total-a.total);
  }
  coverageOpen=false;
  mobileSearchV724=false;
  // MC_DENSITY_V24_3
  // MC_FIXED_DENSITY_V24_7
  private stationDensity: number = 99; // MC_DENSITY_V97
  private readonly webcamDensity: number = 63; // MC V757: base density, adaptive radius by zoom
  // MC_AUTO_DENSITY_V24_2
  // MC_DENSITY_V24_4
  private mobileFullV85():boolean {
    return typeof window!=='undefined' && window.matchMedia('(max-width:1025px) and (orientation:portrait), (pointer:coarse) and (orientation:portrait), (pointer:coarse) and (max-height:650px)').matches;
  }
  // MC V766: compensate only viewport downscaling, never suppress user zoom-in.
  private mobileUiScaleV766=1;
  private mobileLayoutV788='';
  private narrowPortraitV840=false;
  mobileUiV798=false;
  mobileNarrowV798=false;
  private isMobileUiV798():boolean{
    if(typeof window==='undefined')return false;
    return window.matchMedia('(pointer:coarse), (hover:none) and (any-pointer:coarse), (max-width:767px), (max-width:1025px) and (any-pointer:coarse)').matches
      || (navigator.maxTouchPoints>0&&/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent));
  }
  private syncMobileUiV766=()=>{
    if(this.disposed||typeof window==='undefined')return;
    const host=this.shell?.nativeElement;
    if(!host)return;
    const mobileUi=this.isMobileUiV798(),narrow=mobileUi&&host.clientWidth<=500;
    if(mobileUi!==this.mobileUiV798||narrow!==this.mobileNarrowV798){this.mobileUiV798=mobileUi;this.mobileNarrowV798=narrow;this.update();}
    const mobile=mobileUi||window.matchMedia('(max-width:1025px), (pointer:coarse)').matches;
    if(!mobile){this.mobileUiScaleV766=1;this.mobileLayoutV788='';host.style.removeProperty('--mc766-ui');this.syncSidebarWidthV788?.();return;}
    this.syncSidebarWidthV788?.();
    const layout=window.matchMedia('(orientation:portrait)').matches?'portrait':'landscape';
    const orientationChanged=layout!==this.mobileLayoutV788;this.mobileLayoutV788=layout;
    const cssZoom=host.offsetWidth>0?host.getBoundingClientRect().width/host.offsetWidth:1;
    const pageScale=window.visualViewport?.scale||1;
    const scale=Math.max(1,Math.min(2.6,1/(Math.min(1,pageScale)*Math.min(1,Math.max(.35,cssZoom)))));
    const rounded=Math.round(scale*100)/100;
    const changed=Math.abs(rounded-this.mobileUiScaleV766)>.015;
    const narrowV840=window.matchMedia('(max-width:480px) and (orientation:portrait)').matches;
    const narrowChangedV840=narrowV840!==this.narrowPortraitV840;this.narrowPortraitV840=narrowV840;
    this.mobileUiScaleV766=rounded;
    host.style.setProperty('--mc766-ui',String(rounded));
    if((changed||orientationChanged||narrowChangedV840)&&this.mapReady)this.applyDensity();
  };
  private sidebarHandleV480?:HTMLDivElement;
  private syncSidebarWidthV788?:()=>void;
  sidebarExpandedV791=false;
  private sidebarPresetV791?:()=>void;
  toggleSidebarWidthV791(){this.sidebarPresetV791?.();}
  // MC V763 - independent station and webcam panel widths
  private mountSidebarV480(){
    const root=this.shell.nativeElement,main=root.querySelector<HTMLElement>('.mc-geo-main');
    if(!main||this.sidebarHandleV480)return;
    const handle=document.createElement('div');
    handle.className='mc-sidebar-resize-v480';handle.tabIndex=0;
    handle.setAttribute('role','separator');handle.setAttribute('aria-orientation','vertical');
    handle.setAttribute('aria-label','Larghezza elenco postazioni');
    handle.title='Trascina per ridimensionare; frecce o doppio clic per ripristinare';
    const mobileWidthV772=()=>this.isMobileUiV798()||window.matchMedia('(max-width:1025px), (pointer:coarse)').matches;
    const desktopV791=()=>!this.isMobileUiV798()&&window.matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)').matches;
    const fullDesktopV791=()=>this.full&&desktopV791();
    const portraitV798=()=>window.matchMedia('(orientation:portrait)').matches;
    // MC V803: compact station drawer; webcam widths remain as before.
    const mobileCompactRatioV803=()=>window.matchMedia('(max-width:480px) and (orientation:portrait)').matches ? .38 : this.primaryModeV32==='meteo'?(portraitV798()?(this.full?.32:.31):.27):(portraitV798()?(this.full?.32:.31):(this.full?.29:.28));
    const fullDefaultV8136=(width:number)=>this.primaryModeV32==='meteo'?Math.min(473.2425,width*.3378105):this.primaryModeV32==='webcam'?Math.min(622.44,width*.45045):Math.min(760,width*.55);
    const defaultWidth=()=>fullDesktopV791()?fullDefaultV8136(main.clientWidth):this.isMobileUiV798()?main.clientWidth*mobileCompactRatioV803():mobileWidthV772()?main.clientWidth*(this.primaryModeV32==='meteo'?(this.full?.28:.375):(this.full?.26:.35)):Math.min(this.full?360:(this.primaryModeV32==='meteo'&&desktopV791()?360:340),main.clientWidth*(this.full ? .28 : (this.primaryModeV32==='meteo'&&desktopV791()?.382:.34)));
    const storageKey=()=>this.primaryModeV32==='meteo'
      ? (this.full?'mc-side-width-stations-full-v762':'mc-side-width-stations-normal-v762')
      : this.primaryModeV32==='webcam'?(this.full?'mc-side-width-webcam-full-v763':'mc-side-width-webcam-normal-v764'):'mc-side-width-v480';
    const mobileStorageKey=()=>((this.isMobileUiV798()?(this.primaryModeV32==='meteo'?'mc-side-ratio-v803-':'mc-side-ratio-v800-'):'mc-side-ratio-v788-')+this.primaryModeV32+'-'+(this.full?'full':'normal')+'-'+(window.matchMedia('(orientation:portrait)').matches?'portrait':'landscape')+(window.matchMedia('(max-width:480px) and (orientation:portrait)').matches?'-narrow-v840':''));
    const widthProperty=()=>this.primaryModeV32==='meteo'
      ? (this.full?'--mc-side-width-full-v762':'--mc-side-width-normal-v762')
      : this.primaryModeV32==='webcam'?(this.full?'--mc-webcam-width-full-v763':'--mc-webcam-width-normal-v763'):'--mc-side-width-v480';
    const readWidth=(key:string,fallback:number)=>{
      try{const stored=Number(localStorage.getItem(key));return Number.isFinite(stored)&&stored>0?stored:fallback;}catch{return fallback;}
    };
    const minWidth=()=>mobileWidthV772()?(this.isMobileUiV798()&&this.primaryModeV32==='meteo'?Math.min(main.clientWidth*.29,Math.max(main.clientWidth*.20,88)):Math.min(main.clientWidth*.30,Math.max(main.clientWidth*.23,100))):Math.min(230,main.clientWidth*.29);
    const maxWidth=()=>fullDesktopV791()?Math.max(minWidth(),Math.min(760,main.clientWidth*.55)):mobileWidthV772()?main.clientWidth*(this.isMobileUiV798()&&this.full?(portraitV798()?.40:.36):.42):Math.max(minWidth(),Math.min(560,main.clientWidth*.48));
    const compactWidthV792=()=>Math.max(minWidth(),Math.min(maxWidth(),this.isMobileUiV798()?main.clientWidth*mobileCompactRatioV803():Math.min(520,main.clientWidth*.32)));
    const presetActiveV791=(width:number)=>(fullDesktopV791()||this.isMobileUiV798())&&maxWidth()>compactWidthV792()+1&&width>=compactWidthV792()+(maxWidth()-compactWidthV792())*.5;
    let lastAppliedWidthV792=0;
    const apply=(value:number,persist=false)=>{
      const min=minWidth(),max=maxWidth();
      const width=Math.round(Math.max(min,Math.min(max,Number.isFinite(value)?value:defaultWidth())));
      lastAppliedWidthV792=width;
      if(mobileWidthV772()){
        const ratio=(100*width/Math.max(1,main.clientWidth))+'%';
        root.style.setProperty('--mc-side-mobile-v772',ratio);
        main.style.setProperty('--mc798-sidebar',ratio);
      }
      else {root.style.setProperty(widthProperty(),width+'px');root.style.setProperty('--mc789-side-desktop',width+'px');}
      handle.setAttribute('aria-valuemin',String(min));handle.setAttribute('aria-valuemax',String(Math.floor(max)));
      handle.setAttribute('aria-valuenow',String(width));
      const expanded=presetActiveV791(width);
      if(expanded!==this.sidebarExpandedV791){this.sidebarExpandedV791=expanded;this.update();}
      if(persist)try{if(mobileWidthV772())localStorage.setItem(mobileStorageKey(),String(width/Math.max(1,main.clientWidth)));else localStorage.setItem(storageKey(),String(width));}catch{}
    };
    const currentWidth=()=>this.isMobileUiV798()&&lastAppliedWidthV792>0?lastAppliedWidthV792:(main.querySelector<HTMLElement>('.mc-geo-side')?.offsetWidth||Number(handle.getAttribute('aria-valuenow'))||defaultWidth());
    const legacy=readWidth('mc-side-width-v480',0);
    // Keep the V761 fullscreen preference; the ordinary desktop station view starts at up to 336px.
    const normalPreferred=readWidth('mc-side-width-stations-normal-v762',desktopV791()&&!mobileWidthV772()?360:340);
    const fullPreferred=readWidth('mc-side-width-stations-full-v762',legacy||360);
    root.style.setProperty('--mc-side-width-normal-v762',normalPreferred+'px');
    root.style.setProperty('--mc-side-width-full-v762',fullPreferred+'px');
    root.style.setProperty('--mc-side-width-v480',(legacy||340)+'px');
    const webcamNormal=readWidth('mc-side-width-webcam-normal-v764',350);
    const webcamFull=readWidth('mc-side-width-webcam-full-v763',400);
    root.style.setProperty('--mc-webcam-width-normal-v763',webcamNormal+'px');
    root.style.setProperty('--mc-webcam-width-full-v763',webcamFull+'px');
    const preferred=this.primaryModeV32==='meteo'?(this.full?fullPreferred:normalPreferred):this.primaryModeV32==='webcam'?(this.full?webcamFull:webcamNormal):(legacy||340);

    let pointer:number|null=null,startX=0,startWidth=preferred,scale=1;
    let lastMobileKey='',lastMobileWidth=0;
    this.syncSidebarWidthV788=()=>{
      if(pointer!==null||!main.clientWidth)return;
      const mobile=mobileWidthV772();
      const key=mobile?mobileStorageKey():storageKey(),width=main.clientWidth;
      if(key===lastMobileKey&&width===lastMobileWidth)return;
      const previousKey=lastMobileKey,previousWidth=lastMobileWidth;
      lastMobileKey=key;lastMobileWidth=width;
      if(fullDesktopV791()){
        // V813.6: smaller initial station drawer; retain manual expansion and resize.
        const wasMax=previousWidth>0&&lastAppliedWidthV792>=Math.min(760,previousWidth*.55)-1;
        const wasDefault=previousWidth>0&&Math.abs(lastAppliedWidthV792-fullDefaultV8136(previousWidth))<=1;
        apply(key!==previousKey||!previousWidth?defaultWidth():wasMax?maxWidth():wasDefault?defaultWidth():lastAppliedWidthV792*width/previousWidth);
        return;
      }
      if(mobile){const ratio=readWidth(key,defaultWidth()/width);apply(width*ratio);}
      else apply(readWidth(key,defaultWidth()));
    };
    this.syncSidebarWidthV788();
    this.sidebarPresetV791=()=>{
      if(!(fullDesktopV791()||this.isMobileUiV798())||!main.clientWidth)return;
      apply(presetActiveV791(currentWidth())?compactWidthV792():maxWidth(),true);this.scheduleMobileOverviewV799();
    };
    handle.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;e.preventDefault();e.stopPropagation();
      pointer=e.pointerId;startX=e.clientX;startWidth=currentWidth();
      scale=main.clientWidth>0?main.getBoundingClientRect().width/main.clientWidth:1;
      if(!Number.isFinite(scale)||scale<=0)scale=1;
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove',e=>{if(e.pointerId===pointer){e.preventDefault();apply(startWidth+(startX-e.clientX)/scale);}});
    const finish=(e:PointerEvent)=>{if(e.pointerId!==pointer)return;pointer=null;apply(currentWidth(),true);this.scheduleMobileOverviewV799();};
    handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);handle.addEventListener('lostpointercapture',finish);
    handle.addEventListener('keydown',e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();const w=currentWidth();
      apply(e.key==='Home'?minWidth():e.key==='End'?maxWidth():w+(e.key==='ArrowLeft'?16:-16),true);
    });
    handle.addEventListener('dblclick',()=>{apply(defaultWidth(),true);this.scheduleMobileOverviewV799();});
    main.append(handle);this.sidebarHandleV480=handle;
  }
  private cityPaintV480=new Map<string,{color:any;halo:any;width:any;blur:any}>();
  private citySizesV470=new Map<string,{original:any;enlarged:any}>();
  private updateCityLabelsV470(){
    const m=this.map;if(!m)return;
    const style=m.getStyle();if(!style?.layers)return;
    for(const layer of style.layers){
      if(layer.type!=='symbol'||!('source-layer' in layer)||layer['source-layer']!=='place'||!/city|town|settlement/i.test(layer.id))continue;
      try{
        const current=m.getLayoutProperty(layer.id,'text-size');
        let saved=this.citySizesV470.get(layer.id);
        if(!saved||JSON.stringify(current)!==JSON.stringify(saved.enlarged)&&JSON.stringify(current)!==JSON.stringify(saved.original)){
          let enlarged:any;
          if(typeof current==='number')enlarged=Math.round(current*1.495*10)/10;
          else if(Array.isArray(current)&&current[0]==='interpolate'&&JSON.stringify(current[2])==='["zoom"]'&&current.slice(4).every((v:any,i:number)=>i%2===1||typeof v==='number'))enlarged=current.map((v:any,i:number)=>i>=4&&i%2===0?Math.round(v*1.495*10)/10:v);
          else continue;
          saved={original:current,enlarged};this.citySizesV470.set(layer.id,saved);
        }
        const desktop=this.full&&!this.mobileFullV85();
        const target=(desktop||this.mobileFullV85()||this.radarVisibleV32)?saved.enlarged:saved.original;
        let paint=this.cityPaintV480.get(layer.id);
        if(!paint){paint={color:m.getPaintProperty(layer.id,'text-color'),halo:m.getPaintProperty(layer.id,'text-halo-color'),width:m.getPaintProperty(layer.id,'text-halo-width'),blur:m.getPaintProperty(layer.id,'text-halo-blur')};this.cityPaintV480.set(layer.id,paint);}
        const contrast=desktop&&this.radarVisibleV32;
        for(const [key,value] of Object.entries({'text-color':contrast?'#eefaff':paint.color,'text-halo-color':contrast?'#102332':paint.halo,'text-halo-width':contrast?1.4:paint.width,'text-halo-blur':contrast?0:paint.blur}))if(JSON.stringify(m.getPaintProperty(layer.id,key as any))!==JSON.stringify(value))m.setPaintProperty(layer.id,key as any,value as any);
        if(JSON.stringify(current)!==JSON.stringify(target))m.setLayoutProperty(layer.id,'text-size',target);
      }catch{/* preserve unsupported basemap style */}
    }
  }
  private applyDensity(){
    this.updateCityLabelsV470();
    const m=this.map;if(!m?.getLayer('meteo-labels'))return;
    if(!this.stationsVisibleV32){this.mcAdaptiveWebcamV464(m);return;}
    const compactV85=this.mobileFullV85();
    const t=(this.stationDensity-1)/99;
    // MC_MARKERS_V24_6: marker size independent of thinning at high density.
    const size=(n:number)=>Math.round(n*(1.55-0.30*t)*10)/10;
    // MC_V46: dimensioni webcam e cluster esplicite.
    const pad=compactV85?0:Math.round(12*(1-t));
    m.setLayoutProperty('meteo-labels','text-size',(this.radarVisibleV32?['interpolate',['linear'],['zoom'],4,compactV85?10:14,6,compactV85?11:16,10,compactV85?13:19,13,compactV85?15:22]:compactV85?['interpolate',['linear'],['zoom'],4,11,6,13,7,14,10,16,13,18]:['interpolate',['linear'],['zoom'],4,13,6,14,7,16,10,20,13,22]).map((v:any,i:number)=>i>=4 && i%2===0 && typeof v==='number' ? v*this.stationTextScaleV840() : v));
    m.setLayoutProperty('meteo-labels','icon-text-fit-padding',compactV85?[.95,.95,.95,.95]:[1.9,3.8,1.9,3.8]);
    m.setPaintProperty('meteo-labels','icon-opacity',this.radarVisibleV32 ? 0 : 1);
    m.setPaintProperty('meteo-labels','text-halo-width',this.radarVisibleV32 ? 1.7 : (compactV85 ? .55:.85));
    this.applyRadarMarkerContrastV370();
    m.setLayoutProperty('meteo-labels','text-padding',this.radarVisibleV32?2:pad);
    m.setLayoutProperty('meteo-labels','icon-padding',this.radarVisibleV32?0:pad);
    m.setLayoutProperty('meteo-labels','text-allow-overlap',this.radarVisibleV32||this.manualMobileStationsV788()||(this.stationDensity>=85 && !compactV85));
    m.setLayoutProperty('meteo-labels','icon-allow-overlap',this.radarVisibleV32||this.manualMobileStationsV788()||(this.stationDensity>=85 && !compactV85));
    m.setPaintProperty('meteo-labels','icon-halo-width',compactV85 ? .85:2.25);
    if(m.getLayer('meteo-points')){
      m.setPaintProperty('meteo-points','circle-radius',['case',['get','live'],compactV85?1.5:3,compactV85?2:4]);
      m.setPaintProperty('meteo-points','circle-opacity',['case',['get','live'],compactV85&&this.radarVisibleV32 ? 0:compactV85 ? .22:.55,compactV85&&this.radarVisibleV32 ? 0:compactV85 ? .35:.65]);
      m.setPaintProperty('meteo-points','circle-stroke-width',['case',['get','approx'],compactV85 ? .5:1,compactV85?1:2]);
      m.setPaintProperty('meteo-points','circle-stroke-opacity',compactV85&&this.radarVisibleV32?0:['case',['get','live'],0,.65]);
    }
    if(m.getLayer('meteo-selected'))m.setPaintProperty('meteo-selected','circle-radius',compactV85?(this.selected?.kind==='meteo'?23:14):35);
    m.setLayoutProperty('meteo-labels','text-ignore-placement',this.radarVisibleV32||this.manualMobileStationsV788()||(this.stationDensity>=85 && !compactV85));
    m.setLayoutProperty('meteo-labels','icon-ignore-placement',this.radarVisibleV32||this.manualMobileStationsV788()||(this.stationDensity>=85 && !compactV85));
    if(m.getLayer('webcam-points'))m.setPaintProperty('webcam-points','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,14.58,7,18.63,11,24.3,14,27.54]:['interpolate',['linear'],['zoom'],4,12.96,7,16.2,11,21.06,14,23.49]));
    if(m.getLayer('webcam-labels')){
      m.setLayoutProperty('webcam-labels','text-field','');
      m.setLayoutProperty('webcam-labels','icon-image',m.hasImage('mc-camera-v795')?'mc-camera-v795':'mc-camera-v46');
      m.setLayoutProperty('webcam-labels','icon-size',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,(this.radarVisibleV32?1.10:1.02),7,(this.radarVisibleV32?1.46:1.36),11,(this.radarVisibleV32?1.82:1.7),14,(this.radarVisibleV32?2.04:1.92)]:['interpolate',['linear'],['zoom'],4,(this.radarVisibleV32?.97:.9),7,(this.radarVisibleV32?1.27:1.18),11,(this.radarVisibleV32?1.58:1.48),14,(this.radarVisibleV32?1.76:1.65)]));
      m.setLayoutProperty('webcam-labels','icon-allow-overlap',true);
      m.setLayoutProperty('webcam-labels','icon-ignore-placement',true);
    }
    if(m.getLayer('webcam-points')){
      m.setLayoutProperty('webcam-points','circle-sort-key',['get','priority']);
      m.setPaintProperty('webcam-points','circle-stroke-color',['case',['get','favorite'],'#ffd65a','#70d9ee']);
      m.setPaintProperty('webcam-points','circle-stroke-width',['case',['get','favorite'],2.5,1.17]);
    }
    this.mcAdaptiveWebcamV464(m);
    if(m.getLayer('webcam-count') && m.getLayer('webcam-labels')){
      const layers=m.getStyle().layers ?? [];
      if(layers.findIndex((l: {id:string})=>l.id==='webcam-count') < layers.findIndex((l: {id:string})=>l.id==='webcam-labels')){
        m.moveLayer('webcam-count');
      }
    }
    if(m.getLayer('webcam-clusters')){
      m.setPaintProperty('webcam-clusters','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],13.77,4,18,5,21,10,23,20,24.18,50,28.83,100,33.48],7,['step',['get','point_count'],16.07,4,21,5,24,10,26,20,26.97,50,31.62,100,36.27],10,['step',['get','point_count'],19.89,4,26,5,29,10,31,20,31.62,50,36.27,100,40.92],13,['step',['get','point_count'],21.42,4,28,5,31,10,33,20,33.48,50,38.13,100,42.78]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],12.24,4,16,5,18,10,20,18.6,23,50,25.11,100,28.83],7,['step',['get','point_count'],14.53,4,19,5,21,10,23,20,24.18,50,27.9,100,31.62],10,['step',['get','point_count'],17.6,4,23,5,25,10,27,20,27.9,50,31.62,100,35.34],13,['step',['get','point_count'],19.12,4,25,5,27,10,29,20,29.76,50,33.48,100,37.2]]));
      m.setPaintProperty('webcam-clusters','circle-stroke-width',this.radarVisibleV32?2.1:1.62);
      m.setPaintProperty('webcam-clusters','circle-color',this.radarVisibleV32?'#102638':['step',['get','point_count'],'#123e52',5,'#185d75',20,'#17839a',50,'#1394a9',100,'#16a6b8']);
    }
    if(m.getLayer('webcam-halo'))m.setPaintProperty('webcam-halo','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],16.83,4,22,5,24,10,26,20,27.9,50,31.62,100,36.27],7,['step',['get','point_count'],19.12,4,25,5,27,10,29,20,30.69,50,34.41,100,39.06],10,['step',['get','point_count'],22.95,4,30,5,32,10,34,20,35.34,50,39.06,100,43.71],13,['step',['get','point_count'],24.48,4,32,5,34,10,36,20,37.2,50,40.92,100,45.57]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],14.53,4,19,5,21,10,23,20,24.18,50,27.9,100,31.62],7,['step',['get','point_count'],16.83,4,22,5,24,10,26,20,26.97,50,30.69,100,34.41],10,['step',['get','point_count'],19.89,4,26,5,28,10,30,20,30.69,50,34.41,100,38.13],13,['step',['get','point_count'],21.42,4,28,5,30,10,32,20,32.55,50,36.27,100,39.99]]));
    if(m.getLayer('webcam-count')){
      m.setLayoutProperty('webcam-count','text-size',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],18.22,4,20.7,5,23.0,10,24.1,20,25.3,50,26.4,100,27.6],7,['step',['get','point_count'],20.24,4,23.0,5,25.3,10,26.4,20,27.6,50,28.7,100,29.9],10,['step',['get','point_count'],23.23,4,26.4,5,28.7,10,29.9,20,31.0,50,32.2,100,33.3],13,['step',['get','point_count'],24.29,4,27.6,5,29.9,10,31.0,20,32.2,50,33.3,100,34.5]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],16.19,4,18.4,5,19.5,10,20.7,20,21.8,50,23.0,100,24.1],7,['step',['get','point_count'],18.22,4,20.7,5,21.8,10,23.0,20,24.1,50,25.3,100,26.4],10,['step',['get','point_count'],20.24,4,23.0,5,24.1,10,25.3,20,26.4,50,27.6,100,28.7],13,['step',['get','point_count'],21.21,4,24.1,5,25.3,10,26.4,20,27.6,50,28.7,100,29.9]]));
      m.setPaintProperty('webcam-count','text-color','#ffffff');
      m.setPaintProperty('webcam-count','text-halo-color','#082535');
      m.setPaintProperty('webcam-count','text-halo-width',1.25);
      if(m.getLayer('webcam-group-selected')){m.setPaintProperty('webcam-group-selected','circle-stroke-color','#a2f5ff');m.setPaintProperty('webcam-group-selected','circle-stroke-width',4);m.setPaintProperty('webcam-group-selected','circle-stroke-color','#e2faff');}
    }
    if(m.getLayer('webcam-group-selected'))m.setPaintProperty('webcam-group-selected','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],17.6,4,23,5,25,10,28,20,28.83,50,33.48,100,37.2],7,['step',['get','point_count'],19.89,4,26,5,28,10,31,20,31.62,50,36.27,100,39.99],10,['step',['get','point_count'],23.72,4,31,5,33,10,36,20,36.27,50,40.92,100,44.64],13,['step',['get','point_count'],25.25,4,33,5,35,10,38,20,38.13,50,42.78,100,46.5]]:['interpolate',['linear'],['zoom'],4,['step',['get','point_count'],15.3,4,20,4.65,22,10,24,20,25.11,50,28.83,100,32.55],7,['step',['get','point_count'],17.6,4,23,5,25,10,27,20,27.9,50,31.62,100,35.34],10,['step',['get','point_count'],20.66,4,27,5,29,10,31,20,31.62,50,35.34,100,39.06],13,['step',['get','point_count'],22.18,4,29,5,31,10,33,20,33.48,50,37.2,100,40.92]]));
    if(m.getLayer('webcam-selected'))m.setPaintProperty('webcam-selected','circle-radius',((this.full&&!compactV85)?['interpolate',['linear'],['zoom'],4,23,7,28,11,35,14,39]:['interpolate',['linear'],['zoom'],4,21,7,25,11,31,14,34]));
    this.applyDenseStationFilter();
  }
  // V788: mobile station labels are placed once, in screen space, using the
  // same zoom-interpolated text size as the symbol layer. Radar and desktop
  // retain their previous collision/ranking policy.
  private manualMobileStationsV788():boolean {
    return this.primaryModeV32==='meteo'&&!this.radarVisibleV32&&this.stationDensity>=85&&this.stationDensity<100&&
      typeof window!=='undefined'&&window.matchMedia('(max-width:1025px), (pointer:coarse)').matches;
  }
  // MC V840: keep MapLibre symbol sizes and screen-space label measurements in sync.
  private stationTextScaleV840():number {
    if(typeof window==='undefined')return 1;
    const narrow=window.matchMedia('(max-width:480px) and (orientation:portrait)').matches;
    if(narrow)return this.full?1.05:.86;
    return this.full&&window.matchMedia('(orientation: portrait) and (max-width: 1025px), (orientation: portrait) and (pointer: coarse)').matches?1.25:1;
  }
  private stationSizeV788(z:number):number {
    const stops=this.mobileFullV85()?[[4,11],[6,13],[7,14],[10,16],[13,18]]:[[4,13],[6,14],[7,16],[10,20],[13,22]];
    let size=stops[0][1];
    for(let i=1;i<stops.length;i++){
      const [a,x]=stops[i-1],[b,y]=stops[i];
      if(z<=b){size=x+(y-x)*Math.max(0,Math.min(1,(z-a)/(b-a)));break;}
      size=y;
    }
    return size*this.stationTextScaleV840();
  }
  // MC_DENSITY_V24_5: screen-space thinning independent of MapLibre collision boxes.
  private applyDenseStationFilter(){
    if(this.disposed||!this.map||!this.stationsVisibleV32||this.densityFrameV40!==null)return;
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
    const factorV85=(this.mobileFullV85() ? (window.matchMedia("(orientation:landscape)").matches ? 0.70 : 0.75):1)*.88*zoomFactorV97*(this.radarVisibleV32 ? .60 : 1);
    const stepX=(z<6?36:z<8?42:z<10?50:62)*factorV85,stepY=(z<6?20:z<8?23:z<10?28:34)*factorV85;
    const manual=this.manualMobileStationsV788();
    const font=manual?this.stationSizeV788(z):0,compactLabel=this.mobileFullV85();
    const labelWidths=new Map<string,number>();
    const ctx=manual?document.createElement('canvas').getContext('2d'):null;
    if(ctx)ctx.font='700 '+font+'px "Noto Sans", sans-serif';
    const halfWidth=(p:Point)=>{
      if(!manual)return stepX/2;
      const label=this.formatValue(p)+(this.unit==='%'?'%':'');
      const cached=labelWidths.get(label);if(cached!==undefined)return cached;
      const estimated=Array.from(label).reduce((sum,ch)=>sum+(/[0-9]/.test(ch)?.62:/[.,]/.test(ch)?.32:ch==='°'?.50:.55),0)*font;
      const width=(Math.max(estimated,ctx?.measureText(label).width??0)+(compactLabel?4.8:9.5))/2;
      labelWidths.set(label,width);return width;
    };
    type Candidate={p:Point;x:number;y:number;v:number;hw:number;hh:number};
    const candidates:Candidate[]=[];
    for(const p of this.shown){
      const v=this.valueV789(p,this.metric);
      if(p.kind!=='meteo'||p.lat===undefined||p.lng===undefined||!this.fresh(p)||typeof v!=='number'||!Number.isFinite(v))continue;
      const pos=m.project([p.lng,p.lat]);
      if(!Number.isFinite(pos.x)||!Number.isFinite(pos.y)||pos.x<0||pos.y<0||pos.x>w||pos.y>h)continue;
      candidates.push({p,x:pos.x,y:pos.y,v,hw:halfWidth(p),hh:manual?(font*1.12+(compactLabel?3.8:5.5))/2:stepY/2});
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
    const maxHW=candidates.reduce((n,c)=>Math.max(n,c.hw),0),maxHH=candidates.reduce((n,c)=>Math.max(n,c.hh),0);
    const place=(c:Candidate)=>{
      if(used.has(c.p.id))return false;
      const ix=Math.floor(c.x/stepX),iy=Math.floor(c.y/stepY);
      const dxMax=manual?Math.ceil((c.hw+maxHW)/stepX):1,dyMax=manual?Math.ceil((c.hh+maxHH)/stepY):1;
      for(let dx=-dxMax;dx<=dxMax;dx++)for(let dy=-dyMax;dy<=dyMax;dy++){
        if((cells.get((ix+dx)+':'+(iy+dy))||[]).some(q=>Math.abs(q.x-c.x)<c.hw+q.hw&&Math.abs(q.y-c.y)<c.hh+q.hh))return false;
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
      if(manual){
        this.setFilterIfChangedV40(m,'meteo-labels',['all',['==',['get','live'],true],['in',['get','id'],['literal',ids]]]);
        return;
      }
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
    this.mcAdaptiveWebcamRadiiV464.delete(source);
    if(this.map)this.mcAdaptiveWebcamV464(this.map);
  }

  private missingV41=0; private locatedV41=0; private recentV41=0; private recentAllV68=0;
  get missingCoords(){return this.missingV41;}
  get locatedCount(){return this.locatedV41;}
  get failures(){return (this.historyDayV721?this.historyFailuresV721:this.failed).join(', ');}
  get unit(){return metrics.find(m=>m[0]===this.metric)?.[2]||'';}
  basemap:'liberty'|'fiord'|'dark'='fiord'; noticeOpen=false; showUnavailable=false; galleryOpen=false; private handlersInstalled=false;
  failedPreviews=new Set<string>();
  private readonly previewRetriesV801 = new Map<string,number>();
  private detailRetryV801 = 0;
  private detailRevisionV801 = 0;
  previewFailed(p:Point,event:Event){
    const src=(event.target as HTMLImageElement).getAttribute('src');
    if(src!==this.previewUrl(p))return;
    const k=this.key(p), revision=Date.now();
    const next=webcamCandidateV801(p.image||'',1,revision);
    if(!this.previewRetriesV801.has(k)&&next&&next!==src){this.previewRetriesV801.set(k,revision);this.update();return;}
    this.failedPreviews.add(k);this.update();
  }
  detailFailedV801(event:Event){
    const src=(event.target as HTMLImageElement).getAttribute('src');
    if(src!==this.imageUrl)return;
    const revision=Date.now(), next=webcamCandidateV801(this.selected?.image||'',1,revision);
    if(!this.detailRetryV801&&next&&next!==src){this.detailRetryV801=1;this.detailRevisionV801=revision;this.update();return;}
    this.imageFailed=true;this.update();
  }
  hasPreview(p:Point){return !!p.image&&!this.failedPreviews.has(this.key(p));}
  isSelected(p:Point){return !!this.selected&&this.key(this.selected)===this.key(p);}
  private syncSelection(){
    const m=this.map;if(!m||!this.mapReady)return;
    for(const kind of ['webcam','meteo']){
      const groupedIds=(this.nearbyCenterV71&&!this.showNearbyMarkersV72?[]:this.groupKeys.filter(k=>k.startsWith(kind+':')).map(k=>k.slice(k.indexOf(':')+1)));
      const ids=this.selected?(this.selected.kind===kind?[this.selected.id]:[]):groupedIds;
      const filter:any=['all',['!',['has','point_count']],['in',['get','id'],['literal',ids]],['==',['get','kind'],kind]];
      if(m.getLayer(kind+'-selected')){this.setFilterIfChangedV40(m,kind+'-selected',filter);const picked=this.selected?.kind===kind;
        const stroke=picked?'#ffd66e':'#a2f6ff';
        if(m.getPaintProperty(kind+'-selected','circle-stroke-color')!==stroke)m.setPaintProperty(kind+'-selected','circle-stroke-color',stroke);
        if(kind==='meteo'){
          const width=picked?4:3,opacity=picked?0:(this.radarVisibleV32?0:.14),radius=this.mobileFullV85()?(picked?23:14):35;
          if(m.getPaintProperty('meteo-selected','circle-stroke-width')!==width)m.setPaintProperty('meteo-selected','circle-stroke-width',width);
          if(m.getPaintProperty('meteo-selected','circle-opacity')!==opacity)m.setPaintProperty('meteo-selected','circle-opacity',opacity);
          if(m.getPaintProperty('meteo-selected','circle-radius')!==radius)m.setPaintProperty('meteo-selected','circle-radius',radius);
          const layers=m.getStyle()?.layers||[],selectedIndex=layers.findIndex(l=>l.id==='meteo-selected'),labelIndex=layers.findIndex(l=>l.id==='meteo-labels');
          if(selectedIndex>=0&&labelIndex>=0){if(picked&&selectedIndex<labelIndex)m.moveLayer('meteo-selected');else if(!picked&&selectedIndex>labelIndex)m.moveLayer('meteo-selected','meteo-labels');}
        }}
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
  toggleMapOnlyV410(){this.compactControlsV56=!this.compactControlsV56;this.resizeImmersive();}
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
  closeDetail(){this.clearGroup();}
  get gallery(){return this.displayed.filter(p=>p.kind==='webcam').slice(0,24);}
  get failureCount(){return this.historyDayV721?this.historyFailuresV721.length:this.failed.length;}
  get recentCount(){return this.recentV41;}
  get recentObservationsV68(){return this.recentAllV68;}
  private onMap(p:Point){return p.lat!==undefined&&p.lng!==undefined&&(p.kind==='webcam'||this.showUnavailable||this.fresh(p)&&this.valueV789(p,this.metric)!=null);}
  // MC_V65: list previews are always available when the panel is open.
  panelOpen=false; viewportOnly=true; groupKeys:string[]=[]; groupTitle=''; visibleKeys=new Set<string>(); visibleCount=0; private clickEpoch=0;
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
      const valid=displayed.filter(p=>this.fresh(p)&&typeof this.valueV789(p,this.metric)==='number'&&Number.isFinite(this.valueV789(p,this.metric)));
      const seen=new Set(valid.map(p=>this.key(p)));
      valid.sort((a,b)=>this.valueV789(a,this.metric)!-this.valueV789(b,this.metric)!||a.name.localeCompare(b.name));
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
    }else if(this.mode==='webcam'&&this.webcamSortV99!=='none'){rows=displayed.slice().sort((a,b)=>this.compareWebcamV99(a,b)).slice(0,this.limit);}else rows=displayed.slice(0,this.limit);
    this.listCacheV42={displayed,limit:this.limit,rows};
    return rows;
  }
  clearGroup(){this.hoveredWebcamV102='';this.clearSpiderV101();this.clearNearbyV71();this.galleryOpen=false;this.activeCluster=undefined;this.selected=undefined;this.clickEpoch++;this.groupKeys=[];this.groupTitle='';this.limit=80;this.syncSelection();this.update();}
  toggleViewport(){this.clearGroup();this.viewportOnly=!this.viewportOnly;this.update();}
  togglePanel(){if(this.panelOpen){this.panelOpen=false;this.clearGroup();}else{this.panelOpen=true;this.update();}this.scheduleMobileOverviewV799();}
  private syncViewport(){this.applyDenseStationFilter();const b=this.map?.getBounds();if(!b)return;const mcViewportKeysV57=new Set<string>();for(const p of this.shown){if((p.kind==='webcam'?this.webcamVisibleV32:this.stationsVisibleV32)&&this.onMap(p)&&b.contains([p.lng!,p.lat!]))mcViewportKeysV57.add(this.key(p));}this.visibleKeys=mcViewportKeysV57;this.visibleCount=this.visibleKeys.size;this.update();}
  private showGroup(points:Point[],title:string){this.groupKeys=[...new Set(points.map(p=>this.key(p)))];this.groupTitle=title;this.galleryOpen=points.length>1&&points.every(p=>p.kind==='webcam');this.limit=80;this.panelOpen=true;this.selected=undefined;this.syncSelection();this.update();}
  formatValue(p:Point){const v=this.valueV789(p,this.metric);return v==null||!this.fresh(p)?'—':this.numberFormatV40.format(v)+(this.unit==='°C'?'°':'');}
  private searchTimerV41?: ReturnType<typeof setTimeout>;
  searchChangedV41(value:string){this.search=value;if(this.searchTimerV41!==undefined)clearTimeout(this.searchTimerV41);this.searchTimerV41=setTimeout(()=>{this.searchTimerV41=undefined;if(!this.disposed){this.clearGroup();this.refresh();}},180);}
  setMetric(v:string){if(!this.historyMetricAllowedV721(v))return;if(this.sortV86!=='none'&&!this.sortOptionsV86.some(o=>o.id===this.sortV86&&o.metric===v))this.sortV86='none';const p=this.nearbyCenterV71;this.metric=v;this.applyDensity();this.refresh();if(p)void this.findNearbyV71(p.lat,p.lng);}
  get imageUrl(){const u=this.selected?.image;if(!u)return ''; const candidate=webcamCandidateV801(u,this.detailRetryV801,this.detailRevisionV801||this.imageVersion);if(candidate)return candidate; if(!this.imageVersion)return u; try{const x=new URL(u);x.searchParams.set('_mc',String(this.imageVersion));return x.href;}catch{return u;}}
  // MC_VIEWPORT_START_V40
  private startupObserverV40?: IntersectionObserver;
  private hoverFrameV401:number|null=null;
  private hoverPointV401?: Parameters<GLMap['queryRenderedFeatures']>[0];
  private startupTriggeredV40=false;
  private cartographyV360='waiting';
  private radarErrorV360=false;
  private stationRefreshErrorV360=false;
  private interpMetricV360='';
  get mapFeedbackV360(): {title:string; detail:string; busy:boolean; compact:boolean}|null {
    const pending=(title:string,detail:string,compact=false)=>({title,detail,busy:true,compact});
    const notice=(title:string,detail:string,compact=false)=>({title,detail,busy:false,compact});
    if(this.cartographyV360==='error')return this.gpuInitErrorV808?notice('Grafica WebGL non disponibile','Verifica l’accelerazione grafica del browser. Puoi riprovare con la GPU predefinita.'):notice('Cartografia non disponibile','Riprova il caricamento della mappa.');
    if(!this.mapReady)return pending('CARICAMENTO CARTOGRAFIA','Preparazione della mappa interattiva');
    if(this.primaryModeV32==='radar'||this.radarVisibleV32){
      const radar=this.radarV32?.feedbackV360;
      if(this.radarErrorV360)return notice('Radar non disponibile','Riprova con Aggiorna.',this.primaryModeV32!=='radar');
      if(!radar||radar.error||(radar.busy&&!(radar.playing&&radar.visible))){
        const compact=!!radar?.visible||this.primaryModeV32!=='radar';
        if(radar?.error)return notice('Radar non disponibile',radar.visible?'Ultimo fotogramma conservato':'Riprova con Aggiorna.',compact);
        return pending('ACQUISIZIONE DATI RADAR',radar?.visible?'Aggiornamento del fotogramma':'Elaborazione delle osservazioni radar',compact);
      }
    }
    if(this.historyDayV721&&this.historyBusyV721)return pending('CARICAMENTO ARCHIVIO','Dati giornalieri del '+this.historyDayV721);
    if(this.historyDayV721&&!this.historyPointsV721.length)return notice('Archivio non disponibile','Nessun dato presente per la data scelta. Prova un altro giorno.');
    if(!this.historyDayV721&&this.stationDataV32&&(!this.geoReadyV40||this.loadingStations||!this.stationsLoaded))return pending('ACQUISIZIONE STAZIONI','Ricezione delle osservazioni meteorologiche',this.stations.length>0||this.surfaceModeV32&&this.primaryModeV32==='radar');
    if(!this.historyDayV721&&this.stationDataV32&&this.stationRefreshErrorV360)return notice('Aggiornamento stazioni non riuscito','Ultime osservazioni conservate, se disponibili.',this.stations.length>0);
    if(this.webcamVisibleV32&&(!this.geoReadyV40||this.loadingCameras||!this.camerasLoaded))return pending('CARICAMENTO WEBCAM','Acquisizione delle postazioni nazionali',this.cameras.length>0||this.surfaceModeV32);
    if(this.interpolateV70){
      const visible=!!this.map?.getLayer('mc-idw-v70');
      if(!this.interpStatusV70||/^(Calcolo|In attesa)/.test(this.interpStatusV70))return pending('ELABORAZIONE MAPPA','Calcolo della distribuzione geografica dei valori',visible);
      if(!this.interpStatusV70.startsWith('Superficie stimata'))return notice('Interpolazione non disponibile',this.interpStatusV70,visible);
    }
    if(this.primaryModeV32==='webcam'&&this.camerasLoaded&&!this.cameras.length)return notice('Nessuna webcam disponibile','Controlla la connessione e riprova.');
    if(!this.historyDayV721&&this.primaryModeV32==='meteo'&&this.stationsLoaded&&!this.stations.length)return notice('Nessuna stazione disponibile','Controlla la connessione e riprova.');
    return null;
  }

  private geoReadyV40=false;
  private densityFrameV40:number|null=null;
  private readonly numberFormatV40=new Intl.NumberFormat('it-IT',{maximumFractionDigits:1});
  private readonly observedCacheV40=new WeakMap<Point,{observed:string|undefined,time:number}>();
  private readonly startupIntentV40=(event:Event)=>{if((event.target as Element|null)?.closest?.("a[href]"))return;this.ensureMapStartedV40();};
  private setMapStateV40(state:string){this.cartographyV360=state;this.update();const host=this.mapHost?.nativeElement;if(host)host.dataset['mcMapState']=state;}
  private clearStartupV40(){
    this.startupObserverV40?.disconnect();this.startupObserverV40=undefined;
    const host=this.shell?.nativeElement;
    if(host&&typeof host.removeEventListener==='function'){for(const type of ['pointerdown','focusin','click'])host.removeEventListener(type,this.startupIntentV40,true);}
  }
  private armMapV40(){
    if(this.disposed)return;
    if(!this.embeddedRadarV509&&!this.isStationsEmbedV517)this.seo.updateMetaInfo(this.route.snapshot.data['geoMode'] === 'tutti' ? this.pageHeading + ' | Meteo Campoli' : this.pageHeading, this.pageDescription);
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
  localDiagnosticsV664=false;
  private isLocalHostV664():boolean {
    return typeof window!=='undefined'&&['localhost','127.0.0.1','[::1]','::1'].includes(window.location.hostname.toLowerCase());
  }
  private readonly routeStyleV710 = useRouteStyleV710('geo');
  constructor(){
    afterNextRender(()=>{
      if(this.disposed)return;
      this.localDiagnosticsV664=this.isLocalHostV664();
      window.addEventListener('resize',this.syncMobileUiV766);window.visualViewport?.addEventListener('resize',this.syncMobileUiV766);requestAnimationFrame(this.syncMobileUiV766);
      if((this.primaryModeV32==='meteo'||this.primaryModeV32==='webcam')&&!this.isStationsEmbedV517&&!this.embeddedRadarV509){this.panelOpen=true;this.update();}
      void this.routeStyleV710.then(ok=>{
        if(this.disposed)return;
        if(!ok){this.setMapStateV40('error');this.mapNotice='Stile della mappa non disponibile. Ricarica la pagina.';this.update();return;}
        this.update();this.armMapV40();
      });
    });
  }
  private update(){if(!this.disposed)this.cdr.markForCheck();}
  // MC_SEO_V25
  get pageHeading(): string {
    if (this.route.snapshot.data['geoRadar'] === true) return "Radar Meteo Italia Live 3D – Precipitazioni in Tempo Reale"; // MC_RADAR_SEO_V1

    if(this.interpolatePageV74)return this.route.snapshot.data['title'];
    if(this.seoPageV64)return this.seoPageV64.title;
    const page = this.route.snapshot.data['geoMode'];
    return page === 'webcam' ? "Mappa Webcam Italia Live 3D – Webcam in Diretta" : page === 'meteo' ? "Mappa Meteo Italia Live 3D – Stazioni in Tempo Reale" : "Rete Meteo Live 3D – Webcam e stazioni meteo";
  }
  get pageDescription(): string {
    if (this.route.snapshot.data['geoRadar'] === true) return "Radar precipitazioni Italia in tempo reale: intensità della pioggia, cumulate, riflettività e animazioni. Esplora la mappa 3D con webcam e stazioni meteo."; // MC_RADAR_SEO_V1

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
    this.liveDayV789=this.historyTodayV721;
    this.scheduleMidnightV789();document.addEventListener('visibilitychange',this.checkDayV789);
    this.timer=setInterval(()=>{if(document.hidden)return;if(this.selected?.kind==='webcam'&&this.selected.image){this.imageVersion=Date.now();this.detailRetryV801=0;this.detailRevisionV801=0;this.imageFailed=false;this.update();} if(this.stationDataV32)void this.loadStations(true);},300000);
  }
  private mapInitV806=false;
  private gpuInitErrorV808=false;
  private mapPowerPreferenceV808:'high-performance'|'default'='high-performance';
  get showMapNoticeV808(){return this.cartographyV360!=='error'&&!!this.mapNotice;}

  private mapRecoveryTimerV806?:ReturnType<typeof setTimeout>;
  private clearMapRecoveryV806(){if(this.mapRecoveryTimerV806!==undefined)clearTimeout(this.mapRecoveryTimerV806);this.mapRecoveryTimerV806=undefined;}
  get mapRetryAvailableV806(){return this.cartographyV360==='error'&&!this.mapInitV806;}
  async retryMapV806(){
    if(this.disposed||this.mapInitV806||this.cartographyV360!=='error')return;
    if(!this.startupTriggeredV40){
      if(await this.routeStyleV710)this.armMapV40();else location.reload();
      if(!this.disposed)this.ensureMapStartedV40();
      return;
    }
    this.clearMapRecoveryV806();this.setMapStateV40('loading');this.mapReady=false;
    const previous=this.map;this.map=undefined;
    if(this.gpuInitErrorV808)this.mapPowerPreferenceV808='default';
    this.resize?.disconnect();this.resize=undefined;
    this.clearSpiderV101();this.clearNearbyV71();this.cancelInterpolationV70();
    if(this.hoverFrameV401!==null){cancelAnimationFrame(this.hoverFrameV401);this.hoverFrameV401=null;}
    if(this.densityFrameV40!==null){cancelAnimationFrame(this.densityFrameV40);this.densityFrameV40=null;}
    try{previous?.remove();}catch(e){console.warn('[METEO CAMPOLI] cleanup map',e);}
    if(!previous)this.mapHost.nativeElement.replaceChildren();
    this.radarV32=undefined;
    if(this.radarInitV32)await this.radarInitV32;
    if(this.disposed)return;
    this.radarItalyFocusedV400=false;this.desktopRadarFittedV771=false;this.tilted=false;this.mapNotice='';
    await this.initMapV401();
  }
  private async initMapV401(){
    if(this.disposed||this.map||this.mapInitV806)return;
    this.mapInitV806=true;this.mobileCreditsOpenV717=false;
    try{
      const imported = await import('maplibre-gl');
      const gl = typeof imported.Map === 'function'
        ? imported
        : ((imported as unknown as { default: typeof imported }).default);
      if (!gl || typeof gl.Map !== 'function') {
        throw new Error('MapLibre: costruttore Map non disponibile');
      } if(this.disposed)return;
      this.map=new gl.Map({container:this.mapHost.nativeElement,canvasContextAttributes:{powerPreference:this.mapPowerPreferenceV808,failIfMajorPerformanceCaveat:false},style:'https://tiles.openfreemap.org/styles/'+this.basemap,center:[12.3,42.4],zoom:5.25,pitch:0,maxPitch:70,attributionControl:{compact:true,customAttribution:'<a href="https://radar.protezionecivile.it/" target="_blank" rel="noopener noreferrer">Radar-DPC · CC BY-SA</a> (se attivo)'}});
      this.gpuInitErrorV808=false;
      const activeMap=this.map;
      const canvas=activeMap.getCanvas();
      canvas.addEventListener('webglcontextlost',event=>{
        event.preventDefault();
        if(this.disposed||this.map!==activeMap)return;
        this.clearMapRecoveryV806();this.mapReady=false;this.mapNotice='Contesto grafico interrotto. Riprova la cartografia.';
        this.setMapStateV40('error');
      });
      canvas.addEventListener('webglcontextrestored',()=>{
        if(this.disposed||this.map!==activeMap)return;
        this.mapNotice='';this.clearMapRecoveryV806();if(this.mapReady){this.setMapStateV40('ready');return;}this.setMapStateV40('loading');
        this.mapRecoveryTimerV806=setTimeout(()=>{if(!this.disposed&&this.map===activeMap&&this.cartographyV360!=='ready')this.setMapStateV40('error');},12000);
      });
      this.mapRecoveryTimerV806=setTimeout(()=>{if(!this.disposed&&this.map===activeMap&&!this.mapReady)this.setMapStateV40('error');},25000);
      this.map.addControl(new gl.NavigationControl({visualizePitch:true}),'top-right');
      // Radar is instantiated only when the user requests it (or on its route).
      if(this.radarVisibleV32)void this.syncRadarV32();
      this.map.addControl(new gl.ScaleControl({unit:'metric'}),'bottom-left');
      this.map.on('style.load',()=>{if(this.disposed||this.map!==activeMap)return;this.cityPaintV480.clear();this.citySizesV470.clear();this.radarDarkLinesV662.clear();this.mapReady=true;this.clearMapRecoveryV806();if(this.cartographyV360==='error'||this.cartographyV360==='loading'){this.setMapStateV40('ready');}this.installLayers();this.refresh();});
      this.map.on('load',()=>{if(this.disposed||this.map!==activeMap)return;if(!this.mapReady){this.mapReady=true;this.installLayers();this.refresh();}if(!this.mobileImmersiveV717){if(this.desktopItalyOverviewAllowedV833())this.scheduleItalyOverviewV833();else this.map?.fitBounds([[6.5,35.6],[18.7,47.3]],{padding:35,duration:0});}this.setMapStateV40('ready');this.focusRadarItalyV400();this.mapHost.nativeElement.dataset['mcMapZoom']=String(this.map?.getZoom()??0);performance.mark('mc-map-v40-ready');if(this.mobileImmersiveV717){this.mobileFitPendingV717=true;this.resizeImmersive();}else if(this.full){this.resizeImmersive();}else{this.scheduleMobileOverviewV799();}});
      this.map.on('movestart',event=>{if('originalEvent' in event&&event.originalEvent){this.mobileFitPendingV717=false;this.defaultItalyOverviewV833=false;}this.clearSpiderV101();});
      this.map.on('zoomstart',()=>{this.activeCluster=undefined;this.syncSelection();});
      this.map.on('moveend',()=>{if(this.disposed)return;this.syncViewport();this.syncSelection();this.scheduleInterpolationV70();this.mapHost.nativeElement.dataset['mcMapZoom']=String(this.map?.getZoom()??0);});
      this.map.on('error',event=>{if(!this.mapReady){console.warn('[METEO CAMPOLI] MapLibre STYLE',event.error);this.mapNotice='Cartografia non caricata: verifica connessione e WebGL.';this.update();}});
      let mcResizePendingV56=false;
      this.resize=new ResizeObserver(()=>{
        if(mcResizePendingV56||this.disposed)return;
        mcResizePendingV56=true;
        requestAnimationFrame(()=>{mcResizePendingV56=false;if(!this.disposed){this.syncSidebarWidthV788?.();this.map?.resize();this.syncViewport();}});
      });this.resize.observe(this.mapHost.nativeElement);this.mountSidebarV480();
    }catch(error){
      this.clearMapRecoveryV806();this.mapReady=false;
      const message=error instanceof Error?error.message:String(error);
      this.gpuInitErrorV808=/webglcontextcreationerror|failed to initialize webgl|could not create a webgl context|GPUInitializationError/i.test(message)||(error instanceof Error&&error.name==='GPUInitializationError');
      this.mapNotice=this.gpuInitErrorV808?'WebGL non disponibile nel browser.':'Cartografia non disponibile.';
      if(!this.map)this.mapHost.nativeElement.replaceChildren();
      this.setMapStateV40('error');console.error('[METEO CAMPOLI] MapLibre INIT',error);this.update();
    }finally{this.mapInitV806=false;this.update();}
  }
  changeBasemap(v:string){if(!['liberty','fiord','dark'].includes(v)||v===this.basemap)return;if(!this.map){this.basemap=v as typeof this.basemap;this.ensureMapStartedV40();this.update();return;}if(!this.mapReady)return;this.basemap=v as typeof this.basemap;this.mapReady=false;this.tilted=false;this.map.setTerrain(null);this.map.easeTo({pitch:0,bearing:0,duration:300});this.map.setStyle('https://tiles.openfreemap.org/styles/'+v,{diff:false});this.update();}
  private get<T>(url:string){return firstValueFrom(this.http.get<T>(url).pipe(timeout(25000)));}
  private webcamCoordinatesV68?: typeof import('./geo-webcam-v69').WEBCAM_COORDINATE_V69;
  private locate(p:Point,raw:any,province?:string,comune?:string){
    p.province=province||raw?.provincia||raw?.nomeProvincia||'';p.comune=comune||raw?.comune||raw?.municipality||'';p.network=String(raw?.rete||p.source);
    const o=this.overrides[p.id];
    if(o&&valid(o.lat,o.lng)){p.lat=Number(o.lat);p.lng=Number(o.lng);p.approx=false;p.geoMethod='manuale';return;}
    const direct=this.locator.direct(raw);
    const cached=this.staticGeo[geoKey(p.kind,p.id,p.name,p.source,p.region,province||'',comune||'')];
    const h=direct||(cached&&valid(cached.lat,cached.lng)?cached:this.locator.resolve(raw,p.name,p.region,province,comune));
    if(h){p.lat=h.lat;p.lng=h.lng;p.approx=h.approx;p.geoMethod=h.method;if(h.region)p.region=h.region;if(h.province&&!p.province)p.province=h.province;}
    if(p.kind==='webcam'&&(p.id==='mc-v810-rinaldi-cai'||p.lat===undefined||p.lng===undefined)){
      const hit=this.webcamCoordinatesV68?.[p.id];
      if(hit&&hit.name===p.name&&hit.source===p.source&&valid(hit.lat,hit.lng)){
        p.lat=hit.lat;p.lng=hit.lng;p.approx=true;p.geoMethod=hit.method;
        if(hit.region)p.region=hit.region;if(hit.province)p.province=hit.province;
      }
    }
  }
  exportAuditV68(){
    if(!this.isLocalHostV664()||this.loading||this.disposed)return;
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
  exportGeoReport(){if(!this.isLocalHostV664()||this.disposed)return;if(!this.geoReadyV40||this.loading){this.ensureMapStartedV40();return;}const rows=[...this.cameras,...this.stations].map(p=>({id:p.id,kind:p.kind,name:p.name,source:p.source,region:p.region,altitude:p.altitude,lat:p.lat??null,lng:p.lng??null,approx:p.approx,metodo:p.geoMethod||'non risolta',provincia:p.province,provinciaIndicativa:!!p.provinceInferredV789,comune:p.comune,rete:p.network,rilevazione:p.observed,giornoRilevazione:p.kind==='meteo'?this.observedDayV789(p):undefined,pioggiaGrezza:p.values['pioggiaOggiMm'],pioggiaOggiValida:this.valueV789(p,'pioggiaOggiMm')}));const u=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='geo-copertura-live.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  async loadMode(){
    if(!this.geoReadyV40){this.ensureMapStartedV40();return;}
    await this.zone.runOutsideAngular(()=>Promise.all([
      this.webcamVisibleV32?this.loadCameras():Promise.resolve(),
      this.stationDataV32?this.loadStations():Promise.resolve()
    ]));
  }
  private updateLayerModeV32(){
    this.mode=this.webcamVisibleV32?(this.stationDataV32?'tutti':'webcam'):'meteo';
    this.showNearbyMarkersV72=this.webcamVisibleV32||this.stationsVisibleV32;
    this.applyMarkerVisibilityV73();this.syncNearbyMarkerV72();
  }
  setMode(v:Mode){this.setPrimaryModeV32(v==='webcam'?'webcam':'meteo');}
  setPrimaryModeV32(v:PrimaryModeV32){
    if(v===this.primaryModeV32)return;
    if(this.historyDayV721&&(v==='webcam'||v==='radar'))this.clearHistoryV721();
    if(this.interpolateV70&&v!=='interpolate')this.cancelInterpolationV70();
    this.primaryModeV32=v;this.desktopRadarFittedV771=false;if(this.full&&!this.mobileImmersiveV717&&v==='radar')this.resizeImmersive();this.interpolateV70=v==='interpolate';this.mobileCreditsOpenV717=false;if(this.mobileImmersiveV717){this.mobileFitPendingV717=true;this.resizeImmersive();}if(v==='radar'&&this.embeddedRadarV509)this.radarItalyFocusedV400=false;
    this.overlayWebcamV32=false;this.overlayStationsV32=false;this.overlayRadarV32=false;
    if(v==='webcam'||this.surfaceModeV32)this.sortV86='none';
    this.region='';this.clearGroup();this.panelOpen=(v==='meteo'||v==='webcam')&&(
      this.full||(!this.isStationsEmbedV517&&!this.embeddedRadarV509)||
      (this.embeddedRadarV509&&typeof window!=='undefined'&&!this.isMobileUiV798()&&window.matchMedia('(min-width:768px) and (hover:hover) and (pointer:fine)').matches)
    );
    this.syncSidebarWidthV788?.();this.updateLayerModeV32();if(this.map&&this.webcamVisibleV32)this.mcAdaptiveWebcamV464(this.map);this.refresh();void this.loadMode();void this.syncRadarV32();this.focusRadarItalyV400();this.scheduleItalyOverviewV833();
  }
  toggleOverlayV32(kind:'webcam'|'meteo'|'radar'){
    if(this.historyDayV721&&kind!=='meteo')this.clearHistoryV721();
    if(kind==='radar'){
      if(this.surfaceModeV32)return;
      this.overlayRadarV32=!this.overlayRadarV32;this.applyRadarMarkerContrastV370();if(this.map&&this.webcamVisibleV32)this.mcAdaptiveWebcamV464(this.map);this.applyDenseStationFilter();void this.syncRadarV32();this.update();return;
    }
    if(!this.surfaceModeV32)return;
    if(kind==='webcam')this.overlayWebcamV32=!this.overlayWebcamV32;
    else this.overlayStationsV32=!this.overlayStationsV32;
    this.radarV32?.resetPointV504();this.clearGroup();if(!this.webcamVisibleV32&&!this.stationsVisibleV32)this.panelOpen=false;this.updateLayerModeV32();this.refresh();void this.loadMode();void this.syncRadarV32();
  }
  private async syncRadarV32():Promise<void>{
    if(this.disposed)return;
    if(!this.radarVisibleV32){this.syncRadarDockV662();this.radarV32?.setEnabledV32(false);return;}
    const m=this.map;if(!m){this.ensureMapStartedV40();return;}
    if(!this.radarV32&&!this.radarInitV32){
      this.radarErrorV360=false;this.update();
      this.radarInitV32=import('./radar-control').then(({RadarControl})=>{
        if(this.disposed||this.map!==m||!this.radarVisibleV32)return;
        const host=(this.shell.nativeElement as HTMLElement).querySelector<HTMLElement>('[data-mc-radar-host-v32]');
        if(!host)throw Error('Host radar V32 non trovato');
        const control=new RadarControl(false,()=>this.stations,host,()=>this.update(),true);
        m.addControl(control,'top-left');this.radarV32=control;this.syncRadarDockV662();control.onToggleCommandsV505=()=>this.toggleMapOnlyV410();
      }).catch(e=>{this.radarErrorV360=true;console.warn('[MeteoCampoli Radar V32]',e);}).finally(()=>{this.radarInitV32=undefined;this.update();});
    }
    if(this.radarInitV32)await this.radarInitV32;
    if(!this.disposed){this.syncRadarDockV662();this.radarV32?.setEnabledV32(this.radarVisibleV32,this.primaryModeV32!=='radar');if(this.embeddedRadarV509&&this.primaryModeV32==='radar')this.radarV32?.setEmbeddedExpandedV530(true);this.radarV32?.setAutoPointV504(this.primaryModeV32==='radar'&&!this.webcamVisibleV32&&!this.stationsVisibleV32);}
  }
  readonly interpolatePageV74=this.route.snapshot.data['geoInterpolateV74']===true;
  interpolateV70=this.interpolatePageV74;
  interpStatusV70='';
  private interpGenerationV70=0;
  private interpTimerV70?:ReturnType<typeof setTimeout>;
  private readonly interpDayV70=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
  setInterpolateV70(){this.setPrimaryModeV32('interpolate');}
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
  showNearbyMarkersV72=!this.surfaceModeV32;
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
    this.clearSpiderV101();this.showNearbyMarkersV72=!this.showNearbyMarkersV72;
    this.applyMarkerVisibilityV73();this.syncSelection();this.syncNearbyMarkerV72();this.update();
  }
  private radarDarkLinesV662=new Map<string,'visible'|'none'>();
  private applyDarkRadarLinesV662(){
    const m=this.map;if(!m)return;
    const clean=this.radarVisibleV32&&this.basemap==='dark';
    if(!clean){
      for(const [id,visibility] of this.radarDarkLinesV662)if(m.getLayer(id))m.setLayoutProperty(id,'visibility',visibility);
      this.radarDarkLinesV662.clear();return;
    }
    const coast=!!m.getLayer('mc-coast-v75');
    for(const layer of m.getStyle()?.layers||[]){
      if(layer.type!=='line')continue;
      // Preserve the two land-only administrative overlays above the radar.
      // Level 2 = national border; level 4 = regional border.
      if(layer.id==='mc-boundary-v73-2'||layer.id==='mc-boundary-halo-v661-2'||
         layer.id==='mc-boundary-v73-4'||layer.id==='mc-boundary-halo-v661-4'||
         layer.id==='mc-radar-coast-halo-v696'||layer.id==='mc-radar-coast-v696'){
        this.radarDarkLinesV662.delete(layer.id);
        if(m.getLayoutProperty(layer.id,'visibility')==='none')m.setLayoutProperty(layer.id,'visibility','visible');
        continue;
      }
      if(!('source-layer' in layer))continue;
      if(!coast&&/coast|shore/i.test(layer.id))continue;
      const visibility=m.getLayoutProperty(layer.id,'visibility')==='none'?'none':'visible';
      if(!this.radarDarkLinesV662.has(layer.id))this.radarDarkLinesV662.set(layer.id,visibility);
      if(visibility!=='none')m.setLayoutProperty(layer.id,'visibility','none');
    }
  }
  private applyRadarMarkerContrastV370(){
    const m=this.map;if(!m)return;
    const radar=this.radarVisibleV32;
    this.applyDarkRadarLinesV662();
    this.applyRadarBorderContrastV696();
    for(const id of ['mc-campoli-dot-v663','mc-campoli-label-v663'])if(m.getLayer(id)){
      const visibility=radar?'visible':'none';
      if(m.getLayoutProperty(id,'visibility')!==visibility)m.setLayoutProperty(id,'visibility',visibility);
    }
    for(const layer of m.getStyle()?.layers||[]){
      if(layer.type!=='symbol'||!('source-layer' in layer)||layer['source-layer']!=='place'||!layer.layout?.['text-field'])continue;
      // V501: Italian place names, retaining the original geographic geometry.
      try {
        const name:any=['coalesce',['get','name:it'],['get','name_it'],['get','name'],['get','name:latin'],''];
        const field:any=['case',['in',['get','class'],['literal',['country','continent']]],'',name];
        if(JSON.stringify(m.getLayoutProperty(layer.id,'text-field'))!==JSON.stringify(field))m.setLayoutProperty(layer.id,'text-field',field);
      } catch {/* unsupported style: retain existing labels */}
      const light=this.basemap==='liberty';
      m.setPaintProperty(layer.id,'text-color',radar?'#eaf6ff':light?'#34465b':'#b9ccdf');
      m.setPaintProperty(layer.id,'text-halo-color',radar?'#142435':light?'#ffffff':'#26374b');
      m.setPaintProperty(layer.id,'text-halo-width',radar?1.55:.85);
    }
    if(m.getLayer('webcam-clusters')){
      m.setPaintProperty('webcam-clusters','circle-opacity',radar ? .42 : .96);
      m.setPaintProperty('webcam-clusters','circle-stroke-width',radar?2.1:1.62);
      m.setPaintProperty('webcam-clusters','circle-color',radar?'#102638':['step',['get','point_count'],'#123e52',5,'#185d75',20,'#17839a',50,'#1394a9',100,'#16a6b8']);
      m.setPaintProperty('webcam-clusters','circle-stroke-color',radar ? '#dbfaff' : '#63e8ff');
    }
    if(m.getLayer('webcam-count')){
      m.setPaintProperty('webcam-count','text-halo-color','#07131f');
      m.setPaintProperty('webcam-count','text-halo-width',radar ? 2.2 : 1.25);
      m.setLayoutProperty('webcam-count','text-font',['Noto Sans Bold']);
      m.setPaintProperty('webcam-count','text-color','#ffffff');
      m.setPaintProperty('webcam-count','text-halo-blur',0);
    }
    if(m.getLayer('webcam-halo'))m.setPaintProperty('webcam-halo','circle-opacity',radar ? 0 : .18);
    if(m.getLayer('webcam-points'))m.setPaintProperty('webcam-points','circle-opacity',radar ? .40 : .95);
    for(const kind of ['webcam','meteo']){if(m.getLayer(kind+'-selected')){const picked=kind==='meteo'&&this.selected?.kind==='meteo';m.setPaintProperty(kind+'-selected','circle-opacity',radar||picked?0:.14);m.setPaintProperty(kind+'-selected','circle-stroke-width',picked?4:radar?2:3);}}
    if(m.getLayer('meteo-labels')){
      const compact=this.mobileFullV85();
      for(const prop of ['text-allow-overlap','icon-allow-overlap','text-ignore-placement','icon-ignore-placement'])m.setLayoutProperty('meteo-labels',prop,this.radarVisibleV32||this.manualMobileStationsV788()||(this.stationDensity>=85 && !compact));
      m.setLayoutProperty('meteo-labels','text-padding',radar?(compact?0:2):compact?0:Math.round(12*(1-(this.stationDensity-1)/99)));
      m.setLayoutProperty('meteo-labels','text-size',(radar?['interpolate',['linear'],['zoom'],4,compact?10:14,6,compact?11:16,10,compact?13:19,13,compact?15:22]:compact?['interpolate',['linear'],['zoom'],4,11,6,13,7,14,10,16,13,18]:['interpolate',['linear'],['zoom'],4,13,6,14,7,16,10,20,13,22]).map((v:any,i:number)=>i>=4 && i%2===0 && typeof v==='number' ? v*this.stationTextScaleV840() : v));
      m.setPaintProperty('meteo-labels','icon-opacity',radar ? 0 : 1);
      m.setPaintProperty('meteo-labels','text-halo-width',radar ? (compact?1.25:2) : (this.mobileFullV85() ? .55:.85));
      m.setPaintProperty('meteo-labels','text-color',radar?'#ffffff':'#ffffff');
      m.setPaintProperty('meteo-labels','text-halo-color',radar?'#03070c':'#07131f');
      m.setPaintProperty('meteo-labels','text-halo-blur',0);
    }
  }
  private applyMarkerVisibilityV73(){
    this.applyRadarMarkerContrastV370();
    const m=this.map;if(!m)return;
    for(const id of ['webcam-halo','webcam-clusters','webcam-count','webcam-points','webcam-labels','webcam-selected','webcam-group-selected','meteo-points','meteo-labels','meteo-selected']){
      const visible=id.startsWith('webcam-')?this.webcamVisibleV32:this.stationsVisibleV32;
      if(m.getLayer(id))m.setLayoutProperty(id,'visibility',visible?'visible':'none');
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
      if(layer.type==='line'&&'source-layer' in layer&&layer['source-layer']==='boundary'&&!layer.id.startsWith('mc-boundary-v73-')&&!layer.id.startsWith('mc-boundary-halo-v661-')){
        m.setLayoutProperty(layer.id,'visibility','none');
      }
      if(layer.type==='symbol'&&'source-layer' in layer&&layer['source-layer']==='place'){
        // V501: Italian place names, retaining the original geographic geometry.
      try {
        const name:any=['coalesce',['get','name:it'],['get','name_it'],['get','name'],['get','name:latin'],''];
        const field:any=['case',['in',['get','class'],['literal',['country','continent']]],'',name];
        if(JSON.stringify(m.getLayoutProperty(layer.id,'text-field'))!==JSON.stringify(field))m.setLayoutProperty(layer.id,'text-field',field);
      } catch {/* unsupported style: retain existing labels */}
      const light=this.basemap==='liberty';
        m.setPaintProperty(layer.id,'text-color',light?'#34465b':'#b9ccdf');
        m.setPaintProperty(layer.id,'text-halo-color',light?'#ffffff':'#26374b');
        m.setPaintProperty(layer.id,'text-halo-width',1.25);
      }
    }
    // V75: physical coastline from ocean polygons, not administrative sea boundaries.
    const water=layers.find(l=>l.type==='fill'&&'source-layer' in l&&l['source-layer']==='water');
    if(water&&'source' in water&&typeof water.source==='string'&&!m.getLayer('mc-coast-v75')){
      m.addLayer({id:'mc-coast-v75',type:'fill',source:water.source,'source-layer':'water',filter:['==',['get','class'],'ocean'],paint:{'fill-color':'rgba(0,0,0,0)','fill-outline-color':'#b0d8ed','fill-antialias':true}},before);
    }
    // V696: reuse the existing ocean vector polygons; no external geometry downloads.
    if(water&&'source' in water&&typeof water.source==='string'){
      const visibility=this.radarVisibleV32?'visible':'none';
      const coastFilter:any=['==',['get','class'],'ocean'];
      if(!m.getLayer('mc-radar-coast-halo-v696'))m.addLayer({
        id:'mc-radar-coast-halo-v696',type:'line',source:water.source,'source-layer':'water',
        filter:coastFilter,layout:{visibility,'line-join':'round','line-cap':'round'},
        paint:{'line-color':'#09141f','line-opacity':.95,'line-width':['interpolate',['linear'],['zoom'],4,2.8,7,3.8,11,4.8]}
      },before);
      if(!m.getLayer('mc-radar-coast-v696'))m.addLayer({
        id:'mc-radar-coast-v696',type:'line',source:water.source,'source-layer':'water',
        filter:coastFilter,layout:{visibility,'line-join':'round','line-cap':'round'},
        paint:{'line-color':'#d9faff','line-opacity':1,'line-width':['interpolate',['linear'],['zoom'],4,1.35,7,1.85,11,2.4]}
      },before);
    }
    for(const level of [4,2]){
      const id='mc-boundary-v73-'+level, halo='mc-boundary-halo-v661-'+level;
      const filter:any=['all',['==',['to-number',['get','admin_level'],-1],level],['!', ['in',['downcase',['to-string',['get','maritime']]],['literal',['1','true','yes']]]]];
      const width:any=['interpolate',['linear'],['zoom'],4,level===2?1.45:.95,7,level===2?2.05:1.3,11,level===2?2.7:1.95];
      const haloWidth:any=['interpolate',['linear'],['zoom'],4,level===2?2.65:1.95,7,level===2?3.4:2.65,11,level===2?4.05:3.25];
      if(!m.getLayer(halo))m.addLayer({id:halo,type:'line',source:source.source,'source-layer':'boundary',filter,paint:{'line-color':'#111c28','line-opacity':.78,'line-width':haloWidth}},m.getLayer(id)?id:before);
      if(!m.getLayer(id))m.addLayer({id,type:'line',source:source.source,'source-layer':'boundary',filter,paint:{'line-color':level===2?'#e1edf6':'#c6e0ef','line-opacity':level===2?.97:.94,'line-width':width}},before);
    }
  }
  // V696: contrast only when precipitation is visible; restore the ordinary map otherwise.
  private applyRadarBorderContrastV696(){
    const m=this.map;if(!m)return;
    const radar=this.radarVisibleV32;
    const visibility=radar?'visible':'none';
    for(const id of ['mc-radar-coast-halo-v696','mc-radar-coast-v696']){
      if(m.getLayer(id)&&m.getLayoutProperty(id,'visibility')!==visibility)m.setLayoutProperty(id,'visibility',visibility);
    }
    for(const level of [4,2]){
      const id='mc-boundary-v73-'+level,halo='mc-boundary-halo-v661-'+level;
      const light=this.basemap==='liberty';
      // Make regional boundaries subordinate to readings, but retain the coastline,
      // national boundary, old light-map contrast and all administrative geometry.
      const color=light?(radar?(level===2?'#ffffff':'#e2f2ff'):(level===2?'#e1edf6':'#c6e0ef')):radar?(level===2?'#f0f7fc':'#c6dce9'):(level===2?'#e1edf6':'#b4d0df');
      const lineOpacity=light?(radar?1:level===2?.97:.94):radar?(level===2?.88:.75):(level===2?.96:.83);
      if(m.getLayer(id)&&(m.getPaintProperty(id,'line-color')!==color||m.getPaintProperty(id,'line-opacity')!==lineOpacity)){
        m.setPaintProperty(id,'line-color',color);
        m.setPaintProperty(id,'line-opacity',lineOpacity);
        m.setPaintProperty(id,'line-width',['interpolate',['linear'],['zoom'],4,radar?(level===2?1.8:1.35):(level===2?1.45:.95),7,radar?(level===2?2.45:1.85):(level===2?2.05:1.3),11,radar?(level===2?3.1:2.4):(level===2?2.7:1.95)]);
      }
      const opacity=radar?.96:.78;
      if(m.getLayer(halo)&&m.getPaintProperty(halo,'line-opacity')!==opacity){
        m.setPaintProperty(halo,'line-color',radar?'#09141f':'#111c28');
        m.setPaintProperty(halo,'line-opacity',opacity);
        m.setPaintProperty(halo,'line-width',['interpolate',['linear'],['zoom'],4,radar?(level===2?3.4:2.8):(level===2?2.65:1.95),7,radar?(level===2?4.1:3.5):(level===2?3.4:2.65),11,radar?(level===2?4.9:4.15):(level===2?4.05:3.25)]);
      }
    }
  }
  private raiseBordersV73(){
    const m=this.map;if(!m)return;
    const layers=m.getStyle()?.layers||[];
    const radarIndex=layers.findIndex(l=>l.id==='mc-dpc-radar-layer');
    const before=radarIndex>=0?layers.slice(radarIndex+1).find(l=>l.type==='symbol'||l.type==='circle')?.id:m.getLayer('webcam-halo')?'webcam-halo':undefined;
    for(const id of ['mc-coast-v75','mc-radar-coast-halo-v696','mc-boundary-halo-v661-4','mc-boundary-halo-v661-2','mc-radar-coast-v696','mc-boundary-v73-4','mc-boundary-v73-2'])if(m.getLayer(id))m.moveLayer(id,before);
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
        if(daily&&!this.historyDayV721&&(!p.observed||!Number.isFinite(Date.parse(p.observed))||this.interpDayV70.format(new Date(p.observed))!==day))continue;
        const value=metric==='pressioneHpa'?p.pressureMslV70:this.valueV789(p,metric);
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
    ++this.interpGenerationV70;
    if(this.interpTimerV70!==undefined){clearTimeout(this.interpTimerV70);this.interpTimerV70=undefined;}
    if(this.interpMetricV360!==this.metric)this.removeRasterV70();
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
        this.removeRasterV70();
        this.interpStatusV70=metric==='pressioneHpa'
          ?'Pressione: dati MSL omogenei insufficienti. Restano le misure delle stazioni.'
          :this.historyDayV721?'Dati storici insufficienti. Restano le misure delle stazioni.':'Osservazioni recenti insufficienti. Restano le misure delle stazioni.';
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
        this.removeRasterV70();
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
      const previous=m.getSource('mc-idw-source-v70') as import('maplibre-gl').ImageSource|undefined;
      if(previous&&m.getLayer('mc-idw-v70')){previous.updateImage({url:canvas.toDataURL('image/png'),coordinates});}else{
      this.removeRasterV70();
      m.addSource('mc-idw-source-v70',{type:'image',url:canvas.toDataURL('image/png'),coordinates});
      const before=m.getStyle()?.layers?.find(layer=>layer.type==='symbol')?.id||'meteo-points';
      m.addLayer({id:'mc-idw-v70',type:'raster',source:'mc-idw-source-v70',
        paint:{'raster-opacity':.96,'raster-fade-duration':0,'raster-resampling':'linear'}},
        m.getLayer(before)?before:undefined);
      }
      this.interpMetricV360=metric;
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
    const provinceReadyV763=this.ensureProvinceV763();
    try {
      this.webcamCoordinatesV68 = (await import('./geo-webcam-v69')).WEBCAM_COORDINATE_V69;
      if(this.disposed)return;
      const fonti=Object.entries(webcamSources);
      const results=await Promise.allSettled(fonti.map(async ([region,fn])=>({region,items:await fn()})));
      if(this.disposed)return;
      const gruppi=results.flatMap(r=>r.status==='fulfilled'?[r.value]:[]);
      const { selezionaWebcamItaliaV68 } = await import('../shared/webcam-dashboard/webcam-archive-v68');
      const selezione=selezionaWebcamItaliaV68(gruppi,window.location.protocol==='https:');
      await provinceReadyV763;if(this.disposed)return;
      const out:Point[]=[];let processed=0,sliceStartedV40=performance.now();
      for(const {region,item:w} of selezione.entries){
        if(++processed%16===0&&performance.now()-sliceStartedV40>=8){
          await this.yieldV40();if(this.disposed)return;sliceStartedV40=performance.now();
        }
        const p:Point={id:w.id,kind:'webcam',name:w.luogo,region:'',source:w.fonte,altitude:num(w.quota),approx:false,
          image:(w.id==='mc-v110-campomarino-a14'||w.id==='mc-v110-termoli-riovivo')?undefined:safeUrl(w.immagine)||(/^[0-9]+$/.test(w.windyId||'')?`https://images-webcams.windy.com/${w.windyId!.slice(-2)}/${w.windyId}/current/full/${w.windyId}.jpg`:undefined),
          link:safeUrl(w.sourcePage)||safeUrl(w.streamUrl)||(/^[0-9]+$/.test(w.windyId||'')?'https://www.windy.com/webcams/'+encodeURIComponent(w.windyId!):undefined),
          windy:!!w.windyId,values:{}};
        if(this.knownRegions.has(regionKey(region)))p.region=region;
        this.locate(p,w,w.luogo.match(/\(([A-Z]{2})\)\s*$/i)?.[1]);
        // MC_V112_EXTERNAL_GEO: coordinate indicative della località, non della telecamera.
        if(w.id.startsWith('mc-v112-')){
          p.lat=w.id.startsWith('mc-v112-capracotta-')?41.8333:41.45;
          p.lng=w.id.startsWith('mc-v112-capracotta-')?14.25:14.3833;
          p.approx=true;p.geoMethod='localita indicativa';p.region='Molise';
        }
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
  // MC_HISTORY_V721: archive and realtime are separate arrays, no snapshot fallback.
  historyDayV721='';
  historyBusyV721=false;
  historyFailuresV721:string[]=[];
  private historyPointsV721:Point[]=[];
  private historyEpochV721=0;
  private historyPreviousMetricV721='';
  readonly historyFirstV721='2026-12-19';
  private readonly historyMetricsV721=new Set(['minimaC','massimaC','pioggiaOggiMm','rafficaMassimaOggiKmh']);
  get historyTodayV721(){return this.interpDayV70.format(new Date());}
  private liveDayV789='';
  private dayTimerV789?:ReturnType<typeof setTimeout>;
  private observedDayCacheV789=new WeakMap<Point,{observed:string|undefined;day:string}>();
  private observedDayV789(p:Point):string {
    const cached=this.observedDayCacheV789.get(p);
    if(cached&&cached.observed===p.observed)return cached.day;
    const time=Date.parse(p.observed||'');
    const day=Number.isFinite(time)?this.interpDayV70.format(new Date(time)):'';
    this.observedDayCacheV789.set(p,{observed:p.observed,day});return day;
  }
  valueV789(p:Point,metric:string):number|null|undefined {
    if(p.kind==='meteo'&&!p.historyDayV721&&this.historyMetricsV721.has(metric)&&this.observedDayV789(p)!==(this.liveDayV789||this.historyTodayV721))return null;
    return p.values[metric];
  }
  private scheduleMidnightV789(){
    if(this.disposed)return;
    if(this.dayTimerV789!==undefined)clearTimeout(this.dayTimerV789);
    const now=Date.now(),day=this.interpDayV70.format(new Date(now));
    // Find the first millisecond of the next date in Europe/Rome, including DST.
    let lo=now,hi=now+27*3600000;
    while(hi-lo>1){const mid=Math.floor((lo+hi)/2);if(this.interpDayV70.format(new Date(mid))===day)lo=mid;else hi=mid;}
    this.dayTimerV789=setTimeout(()=>{if(this.disposed)return;this.checkDayV789();this.scheduleMidnightV789();},Math.max(1,hi-Date.now()+5));
  }
  private checkDayV789=()=>{
    if(this.disposed||typeof document==='undefined'||document.hidden)return;
    const day=this.historyTodayV721;
    if(day===this.liveDayV789)return;
    this.liveDayV789=day;
    this.refresh();
    if(!this.historyDayV721&&this.stationDataV32)void this.loadStations(true);
  };
  // Calendar arithmetic in Italian calendar dates, avoiding DST-hour subtraction.
  get historyYesterdayV722(){
    const d=new Date(this.historyTodayV721+'T12:00:00Z');
    d.setUTCDate(d.getUTCDate()-1);
    return d.toISOString().slice(0,10);
  }
  get historyDateLabelV721(){return this.historyDayV721?this.historyDayV721.split('-').reverse().join('/'):'Oggi';}
  get historyPickerAvailableV721(){return this.geoReadyV40&&(this.primaryModeV32==='meteo'||this.primaryModeV32==='interpolate');}
  historyMetricAllowedV721(metric:string){return !this.historyDayV721||this.historyMetricsV721.has(metric);}
  private clearHistoryV721(){
    if(!this.historyDayV721)return;
    ++this.historyEpochV721;this.historyDayV721='';this.historyBusyV721=false;this.historyFailuresV721=[];this.historyPointsV721=[];
    if(this.historyPreviousMetricV721)this.metric=this.historyPreviousMetricV721;
    this.historyPreviousMetricV721='';this.sortV86='none';this.region='';
    this.clearGroup();this.cancelInterpolationV70();this.refresh();
  }
  async selectHistoryDateV721(day:string){
    if(!this.historyPickerAvailableV721)return;
    if(!day||day===this.historyTodayV721){this.clearHistoryV721();void this.loadMode();return;}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<this.historyFirstV721||day>this.historyTodayV721)return;
    if(!this.historyDayV721)this.historyPreviousMetricV721=this.metric;
    this.historyDayV721=day;
    if(!this.historyMetricsV721.has(this.metric))this.metric='minimaC';
    this.sortV86='none';this.region='';this.overlayRadarV32=false;this.overlayWebcamV32=false;
    this.updateLayerModeV32();void this.syncRadarV32();
    await this.loadHistoryV721(day);
  }
  private async loadHistoryV721(day:string){
    const provinceReadyV763=this.ensureProvinceV763();
    const token=++this.historyEpochV721;
    const current=()=>!this.disposed&&token===this.historyEpochV721&&this.historyDayV721===day;
    this.historyBusyV721=true;this.historyPointsV721=[];this.historyFailuresV721=[];
    this.clearGroup();this.cancelInterpolationV70();this.refresh();
    const rows:RigaGeoV68[]=[];const failures:string[]=[];
    try{
      if(!this.moduloStazioniV68){
        this.moduloStazioniV68=await import('../stazioni-meteo/italia-meteo/stazioni-aggregazione-v68');
        this.aggregazioneV68=new this.moduloStazioniV68.AggregazioneStazioniV68();
      }
      if(!current())return;
      await provinceReadyV763;if(!current())return;
      const {conMappaturaMeteoNetwork}=await import('../shared/sticker-meteo/meteonetwork-stazioni.loader');
      let index=0;
      const worker=async()=>{
        while(current()&&index<stationSources.length){
          const f=stationSources[index++];
          const network=f.rete||(f.id==='torino'?'torinometeo':f.id==='abruzzo'?'meteoregione-abruzzo':f.id);
          const q=new URLSearchParams({azione:'leggi',rete:network,data:day,'ngsw-bypass':'1'});
          try{
            const r=await firstValueFrom(conMappaturaMeteoNetwork(this.http.get<any>('/assets/php/stazioni-storico.php?'+q).pipe(timeout(25000)),f.id==='mnw'));
            if(!current())return;
            if(r?.giornoStorico!==day||!Array.isArray(r.stazioni))throw Error('Risposta archivio non valida');
            let slice=performance.now();
            for(const raw of r.stazioni){
              if(performance.now()-slice>=8){await this.yieldV40();if(!current())return;slice=performance.now();}
              if(!raw||raw.giornoStorico!==day)continue;
              const row=this.puntoStazioneV68(raw,f,false,false);if(!row)continue;
              const point=row.pointV68;
              for(const key of Object.keys(point.values))if(!this.historyMetricsV721.has(key))point.values[key]=null;
              point.haMisureV69=Object.values(point.values).some(v=>typeof v==='number'&&Number.isFinite(v));
              if(!point.haMisureV69)continue;
              point.historyDayV721=day;point.historyRainPartialV721=raw.pioggiaOggiParziale!==false;
              rows.push(row);
            }
          }catch{if(current())failures.push(f.id);}
        }
      };
      await Promise.all([worker(),worker(),worker()]);
      if(!current())return;
      // V812: historical measurements only; live data is used solely for station identity.
      const {loadEcowittHistoryV812,ecowittHistoryKeyV812}=await import('./ecowitt-history-v812');
      const local=await loadEcowittHistoryV812(this.http,day);
      if(!current())return;
      for(const key of ['prato','treo'] as const){
        const values=local[key];
        if(!values){failures.push('Ecowitt '+key);continue;}
        const matches=rows.filter(r=>ecowittHistoryKeyV812(r)===key);
        let row:RigaGeoV68|undefined=matches[0];
        if(!row){
          const live=this.righeLiveV68.find(r=>ecowittHistoryKeyV812(r)===key);
          const identity=live||local.identities.find(r=>ecowittHistoryKeyV812(r)===key);
          if(identity){
            const f:FonteGenerali={id:'ecowitt',nome:'Ecowitt',url:''};
            row=this.puntoStazioneV68({...identity,fonte:'Ecowitt',rilevazione:null},f,false,false)||undefined;
          }
          if(!row){failures.push('Ecowitt '+key+' (anagrafica)');continue;}
          rows.push(row);
        }
        Object.assign(row,values);
        row.fonte='Ecowitt';
        const point=row.pointV68;
        point.source='Ecowitt';
        point.sourceKeyV68='ecowitt';
        for(const metric of Object.keys(point.values))point.values[metric]=null;
        Object.assign(point.values,values);
        point.observed=undefined;point.historyDayV721=day;
        point.historyRainPartialV721=key==='prato' ? local.pratoPartial : false;
        point.haMisureV69=true;
        for(const duplicate of matches.slice(1))rows.splice(rows.indexOf(duplicate),1);
      }
      this.historyPointsV721=this.aggregazioneV68.rimuoviDoppioni(rows).map(r=>this.assegnaIdGeoV68(r.pointV68));
      this.historyFailuresV721=failures;
    }catch{if(current())this.historyFailuresV721=['Archivio'];}
    finally{if(current()){this.historyBusyV721=false;this.refresh();}}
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
    if(o&&valid(o.lat,o.lng)){point.lat=Number(o.lat);point.lng=Number(o.lng);point.approx=false;point.geoMethod='manuale';this.normalizeRegionV82(point);}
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
    if(this.historyDayV721||this.loadingStations||this.stationsLoaded&&!force)return;
    this.loadingStations=true;this.stationRefreshErrorV360=false;this.failed=[];this.update();
    const provinceReadyV763=this.ensureProvinceV763();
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
      await provinceReadyV763;if(this.disposed)return 0;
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
      const { conMappaturaMeteoNetwork } = await import('../shared/sticker-meteo/meteonetwork-stazioni.loader');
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
          const { caricaStazioniEcowitt } = await import('../shared/sticker-meteo/ecowitt-stazioni.adapter');
          const r=await firstValueFrom(caricaStazioniEcowitt(this.http));
          stat.ricevute=r.stazioni.length;stat.cacheObsoleta=!!r.cacheObsoleta;
          stat.accettate=await converti(r.stazioni,f,false,stat.cacheObsoleta);
          if(r.errore){failures.push(f.id);stat.errore=String(r.errore);}
        }catch(e){failures.push(f.id);stat.errore=this.erroreFonteV69(e);}
        publishV401();
      })()]);
      if(this.disposed)return;
      const nextV360=this.aggregaPuntiV68(rows,failures,true);
      if(!nextV360.length&&failures.length){this.stationRefreshErrorV360=true;}else{this.stations=nextV360;}
      this.reportFontiV68=report;
      this.failed=failures;this.stationsLoaded=true;
      this.mapHost.nativeElement.dataset['mcStationsComplete']='1';
      if(!this.historyDayV721&&this.selected?.kind==='meteo'){
        const selected=this.selected;
        this.selected=this.stations.find(p=>p.stationIdV68===selected.stationIdV68&&!!selected.stationIdV68)
          ||this.stations.find(p=>p.id===selected.id);
      }
    }catch{
      if(!this.disposed){this.stationRefreshErrorV360=true;this.error='Impossibile completare il caricamento delle stazioni meteo.';this.failed=failures;}
    }finally{this.loadingStations=false;this.refresh();}
  }
  refresh(){if(this.disposed)return;this.liveDayV789=this.historyTodayV721;const base=[...(this.webcamVisibleV32?this.cameras:[]),...(this.stationDataV32?(this.historyDayV721?this.historyPointsV721:this.stations):[])];this.regions=[...new Set(base.map(p=>p.region).filter(Boolean))].sort();const q=norm(this.search);this.shown=base.filter(p=>(!q||norm(p.name+' '+p.source).includes(q))&&(!this.region||p.region===this.region)&&(!this.minimum||(p.altitude!==null&&p.altitude>=this.minimum))&&(!this.exactOnly||!p.approx&&p.lat!==undefined)&&(!this.onlyFavorites||this.favorites.has(p.id)));this.located=0;this.missingV41=0;this.locatedV41=0;this.recentV41=0;this.recentAllV68=0;for(const p of this.shown){if(p.kind==='meteo'&&this.fresh(p))this.recentAllV68++;if(p.lat===undefined||p.lng===undefined){this.missingV41++;continue;}this.locatedV41++;if(this.onMap(p))this.located++;if(p.kind==='meteo'&&this.fresh(p)&&this.valueV789(p,this.metric)!=null)this.recentV41++;}const missing=this.missingV41;this.status=this.loading?'Caricamento reti…':`${this.located} sulla mappa · ${missing} senza coordinate`;if(this.mapReady){for(const kind of ['webcam','meteo']){const features=this.shown.filter(p=>p.kind===kind&&(kind==='webcam'?this.webcamVisibleV32:this.stationsVisibleV32)&&this.onMap(p)) .map(p=>({p,live:this.fresh(p)&&this.valueV789(p,this.metric)!=null})).sort((a,b)=>Number(b.live)-Number(a.live)).map(x=>x.p).map(p=>({type:'Feature' as const,geometry:{type:'Point' as const,coordinates:[p.lng!,p.lat!]},properties:{id:p.id,kind:p.kind,name:p.name,approx:p.approx,value:this.fresh(p)?this.valueV789(p,this.metric)??null:null,label:kind==='webcam'?'▣':this.fresh(p)&&this.valueV789(p,this.metric)!=null?this.formatValue(p)+(this.unit==='°C'?'':this.unit==='%'?'%':''):'',live:this.fresh(p)&&this.valueV789(p,this.metric)!=null,priority:kind==='webcam'?this.webcamPriorityV99(p):this.markerPriorityV88(p),favorite:this.favorites.has(p.id),color:this.color(p),fill:this.markerFill(p)}}));(this.map?.getSource(kind) as GeoJSONSource|undefined)?.setData({type:'FeatureCollection',features});}}this.syncViewport();this.updateSeoRanksV64();this.update();this.scheduleInterpolationV70();}
  fresh(p:Point){if(p.kind==='webcam')return true;if(p.historyDayV721)return p.historyDayV721===this.historyDayV721&&p.haMisureV69!==false;if(this.historyDayV721)return false;if(p.snapshot||p.haMisureV69===false)return false;let cached=this.observedCacheV40.get(p);if(!cached||cached.observed!==p.observed){cached={observed:p.observed,time:Date.parse(p.observed||'')};this.observedCacheV40.set(p,cached);}const age=Date.now()-cached.time;return Number.isFinite(cached.time)&&age<=180*60000&&age>=-300000;}
  private paletteCache=new Map<string,{fill:string;accent:string;tone:string}>();
  private palette(metric:string,v:number|null|undefined){
    const n=typeof v==='number'&&Number.isFinite(v)?v:null;
    const key=metric+':'+n;const cached=this.paletteCache.get(key);if(cached)return cached;
    const columns:Record<string,string>={temperaturaC:'temp',minimaC:'tempMin',massimaC:'tempMax',pioggiaOggiMm:'pioggia',ventoKmh:'vento',rafficaMassimaOggiKmh:'vento',umiditaPct:'umidita',pressioneHpa:'pressione'};
    let result={fill:'#182c43',accent:'#49617b',tone:'#c5d5e5'};
    if(metric==='rainRateMmH'&&n!==null&&n>=0){const c=n===0?'#34495e':n<0.5?'#17618b':n<2?'#167ca0':n<5?'#1966aa':n<10?'#344cbd':n<30?'#6537b5':n<60?'#a125b7':'#c12ac8';result={fill:c,accent:n===0?'#8092a2':'#9edcff',tone:'#ffffff'};}
    // MC V759: high-contrast frost palette. Keep negative temperatures distinct from zero.
    else if(n!==null&&n<0&&['temperaturaC','minimaC','massimaC'].includes(metric)){
      result=n<=-10?{fill:'#492279',accent:'#ead2ff',tone:'#ffffff'}:
        n<=-5?{fill:'#4044a5',accent:'#d2ceff',tone:'#ffffff'}:
        n<=-2?{fill:'#155c9e',accent:'#bce6ff',tone:'#ffffff'}:
        {fill:'#0a658d',accent:'#b4f7ff',tone:'#ffffff'};
    }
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
    // V813.3: soften temperature backgrounds and borders, preserve text and thresholds.
    if(n!==null&&['temperaturaC','minimaC','massimaC'].includes(metric)){
      const dim=(hex:string,factor:number)=>/^#[0-9a-f]{6}$/i.test(hex)?'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*factor).toString(16).padStart(2,'0')).join(''):hex;
      result={...result,fill:dim(result.fill,.92),accent:dim(result.accent,.90)};
    }
    if(this.paletteCache.size>=8192)this.paletteCache.clear();this.paletteCache.set(key,result);return result;
  }
  color(p:Point){return p.kind==='webcam'?'#32d9f3':!this.fresh(p)||this.valueV789(p,this.metric)==null?'#8191a6':this.palette(this.metric,this.valueV789(p,this.metric)).accent;}
  markerFill(p:Point){return this.palette(this.metric,this.valueV789(p,this.metric)).fill;}
  readingStyle(p:Point,metric:string){const c=this.palette(metric,this.valueV789(p,metric));return '--reading-fill:'+c.fill+';--reading-accent:'+c.accent+';--reading-tone:'+c.tone;}
  readingValue(p:Point,metric:string){const v=this.valueV789(p,metric);return typeof v==='number'&&Number.isFinite(v)?this.numberFormatV40.format(v):'—';}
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
        const rr=Math.hypot(x-23.5,y-23.5),i=(y*size+x)*4;
        if(rr>22)continue;
        const body=x>=9&&x<=38&&y>=17&&y<=33;
        const top=x>=17&&x<=30&&y>=12&&y<17;
        const lens=Math.hypot(x-23.5,y-25);
        const bright=rr>=19.5||((body||top)&&lens>6.5)||lens<2.5;
        data[i]=bright?194:10;data[i+1]=bright?249:35;data[i+2]=bright?255:51;data[i+3]=255;
      }
      m.addImage('mc-camera-v46',{width:size,height:size,data},{pixelRatio:2});
    }
    // V795: desktop-only symbol, same sprite size and circle footprint as V46.
    if(!m.hasImage('mc-camera-v795')){
      const size=48,data=new Uint8Array(size*size*4);
      for(let y=0;y<size;y++)for(let x=0;x<size;x++){
        const rr=Math.hypot(x-23.5,y-23.5),i=(y*size+x)*4;
        if(rr>22)continue;
        // A broad video-camera silhouette: rounded body + symmetric projecting lens.
        const body=x>=9&&x<=27&&y>=16&&y<=32&&!( (x===9||x===27)&&(y===16||y===32) );
        const lens=x>=28&&x<=38&&Math.abs(y-24)<=3+(x-28)*.55;
        const inset=x>=13&&x<=23&&y>=20&&y<=28;
        const bright=rr>=19.5||lens||(body&&!inset);
        data[i]=bright?194:10;data[i+1]=bright?249:35;data[i+2]=bright?255:51;data[i+3]=255;
      }
      m.addImage('mc-camera-v795',{width:size,height:size,data},{pixelRatio:2});
    }
    for(const kind of ['webcam','meteo']){
      m.addSource(kind,{type:'geojson',data:{type:'FeatureCollection',features:[]},cluster:kind==='webcam',clusterRadius:kind==='webcam'?this.webcamClusterRadiusV757(m.getZoom()):Math.max(1,Math.round(48-47*(this.webcamDensity-1)/99)),clusterMaxZoom:13});
      if(kind==='webcam'){
        m.addLayer({id:'webcam-halo',type:'circle',source:kind,filter:['has','point_count'],paint:{'circle-radius':['step',['get','point_count'],28,25,34,100,42],'circle-color':'#31d8fa','circle-opacity':.18,'circle-blur':.65}});
        m.addLayer({id:'webcam-clusters',type:'circle',source:kind,filter:['has','point_count'],paint:{'circle-color':'#103d50','circle-opacity':.96,'circle-stroke-color':'#63e8ff','circle-stroke-width':2,'circle-radius':['step',['get','point_count'],19,25,24,100,30]}});
        m.addLayer({id:'webcam-count',type:'symbol',source:kind,filter:['has','point_count'],layout:{'text-font':['Noto Sans Bold'],'text-field':['get','point_count_abbreviated'],'text-size':16,'text-allow-overlap':true},paint:{'text-color':'#e5faff'}});
      }
      m.addLayer({id:kind+'-points',type:'circle',source:kind,filter:['!',['has','point_count']],paint:{'circle-radius':kind==='webcam'?14:['case',['get','live'],3,4],'circle-color':kind==='webcam'?'#0c2d40':['get','color'],'circle-stroke-color':['get','color'],'circle-stroke-width':['case',['get','approx'],1,2],'circle-opacity':kind==='webcam'?.95:['case',['get','live'],.55,.65], 'circle-stroke-opacity':kind==='webcam'?1:['case',['get','live'],0,.65]}});
      m.addLayer({id:kind+'-selected',type:'circle',source:kind,filter:['==',['get','id'],''],paint:{'circle-radius':kind==='webcam'?23:35,'circle-color':'#67edff','circle-opacity':.14,'circle-stroke-color':'#fff4aa','circle-stroke-width':3}});
      if(kind==='webcam')m.addLayer({id:'webcam-group-selected',type:'circle',source:kind,filter:['==',['get','cluster_id'],-1],paint:{'circle-radius':['step',['get','point_count'],24,25,29,100,35],'circle-color':'#67edff','circle-opacity':.12,'circle-stroke-color':'#d5ffff','circle-stroke-width':4}});
      m.addLayer({id:kind+'-labels',type:'symbol',source:kind,filter:kind==='webcam'?['!',['has','point_count']]:['==',['get','live'],true],layout:{...(kind==='meteo'?{'icon-image':'mc-weather-badge','icon-text-fit':'both','icon-text-fit-padding':[4,8,4,8],'icon-allow-overlap':false,'icon-ignore-placement':false}:{}),'text-font':[kind==='meteo'?'Noto Sans Bold':'Noto Sans Regular'],'text-field':['get','label'],'text-size':kind==='webcam'?18:['interpolate',['linear'],['zoom'],5,20,11,26],'text-offset':[0,0],'text-allow-overlap':kind==='webcam','text-ignore-placement':kind==='webcam','symbol-sort-key':['coalesce',['get','priority'],1],'text-padding':7},paint:{...(kind==='meteo'?{'icon-color':['get','fill'],'icon-halo-color':['get','color'],'icon-halo-width':2.5}:{}),'text-color':kind==='meteo'?'#ffffff':['get','color'],'text-halo-color':'#07131f','text-halo-width':kind==='webcam'?2:1,'text-halo-blur':.15}});
    }
    this.installBordersV73();
    // Public coordinates of the municipal centre: Campoli Appennino (PIAO 2024-2026).
    // Only a lightweight reference point, not a meteorological station or a rain observation.
    if(!m.getSource('mc-campoli-v663')){
      const visibility=this.radarVisibleV32?'visible':'none';
      m.addSource('mc-campoli-v663',{type:'geojson',data:{type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'Point',coordinates:[13.6846,41.7367]},properties:{name:'Campoli Appennino'}}]}});
      m.addLayer({id:'mc-campoli-dot-v663',type:'circle',source:'mc-campoli-v663',layout:{visibility},paint:{'circle-radius':4.5,'circle-color':'#ffffff','circle-stroke-width':2,'circle-stroke-color':'#0a2737','circle-opacity':1}});
      m.addLayer({id:'mc-campoli-label-v663',type:'symbol',source:'mc-campoli-v663',minzoom:7,layout:{visibility,'text-field':'Campoli','text-font':['Noto Sans Bold'],'text-size':13,'text-anchor':'left','text-offset':[.8,0],'text-allow-overlap':false},paint:{'text-color':'#ffffff','text-halo-color':'#0b2637','text-halo-width':1.6}});
    }
    this.raiseBordersV73();
    this.applyDensity();
    this.applyMarkerVisibilityV73();
    this.syncSelection();
    if(this.handlersInstalled)return;this.handlersInstalled=true;
    m.getCanvas().addEventListener('mouseleave',()=>{if(this.hoveredWebcamV102){this.hoveredWebcamV102='';this.update();}});
    const layers=['webcam-clusters','webcam-count','webcam-points','webcam-labels','meteo-points','meteo-labels'];
    m.on('mousemove',e=>{if(window.matchMedia('(pointer: coarse)').matches)return;this.hoverPointV401=e.point;if(this.hoverFrameV401!==null)return;this.hoverFrameV401=requestAnimationFrame(()=>{this.hoverFrameV401=null;if(this.disposed||!this.mapReady||!this.hoverPointV401)return;const hits=this.showNearbyMarkersV72?m.queryRenderedFeatures(this.hoverPointV401,{layers}):[];const hovered=hits.find(f=>f.source==='webcam'&&f.properties?.['id']!==undefined);const id=hovered?String(hovered.properties['id']):'';if(id!==this.hoveredWebcamV102){this.hoveredWebcamV102=id;this.highlightSpiderV103(id);this.update();}const title=hovered?String(hovered.properties?.['name']??''):'';if(m.getCanvas().title!==title)m.getCanvas().title=title;const cursor=this.radarQueryV390?'crosshair':hits.length?'pointer':'';if(m.getCanvas().style.cursor!==cursor)m.getCanvas().style.cursor=cursor;});});
    m.on('click',async e=>{
      if(!this.mapReady||this.radarV32?.isQueryingV32(e)||this.primaryModeV32==='radar'&&!this.showNearbyMarkersV72)return;
      // MC_SELECTION_V491: exact symbol first, small hit tolerance only as fallback.
      const exact=this.showNearbyMarkersV72?m.queryRenderedFeatures(e.point,{layers}):[];
      const hits=exact.length?exact:(this.showNearbyMarkersV72?m.queryRenderedFeatures([[e.point.x-12,e.point.y-12],[e.point.x+12,e.point.y+12]],{layers}):[]);
      if(!hits.length){if(this.primaryModeV32!=='radar')void this.findNearbyV71(e.lngLat.lat,e.lngLat.lng);return;}
      this.clearGroup();const token=this.clickEpoch;
      const ranked=hits.filter(f=>f.geometry.type==='Point'&&(f.properties?.['id']!==undefined||f.properties?.['cluster_id']!==undefined)).map(f=>{
        const coords=(f.geometry as {type:'Point';coordinates:number[]}).coordinates;
        const pixel=m.project([coords[0],coords[1]]);
        return {f,d:Math.hypot(pixel.x-e.point.x,pixel.y-e.point.y)};
      }).sort((a,b)=>a.d-b.d);
      const chosen=(exact.length?ranked.find(x=>x.f.layer.id==='meteo-labels'||x.f.layer.id==='webcam-labels'||x.f.layer.id==='webcam-count'):undefined)?.f??ranked[0]?.f;
      if(!chosen)return;
      const cluster=chosen.source==='webcam'&&chosen.properties?.['cluster_id']!==undefined?chosen:undefined;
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
          if(points.length>=2&&points.length<=8&&cluster.geometry.type==='Point'&&m.getZoom()>=8){
            this.galleryOpen=false;this.update();
            await this.openSpiderV101(points,[cluster.geometry.coordinates[0],cluster.geometry.coordinates[1]]);return;
          }
          if(points.length<=12||coords.every(p=>p.lat===coords[0]?.lat&&p.lng===coords[0]?.lng))return;
          this.galleryOpen=!this.mobileFullV85();this.update();
          const zoom=await source.getClusterExpansionZoom(id);
          if(this.disposed||token!==this.clickEpoch)return;
          if(cluster.geometry.type==='Point')m.easeTo({center:[cluster.geometry.coordinates[0],cluster.geometry.coordinates[1]],zoom:Math.max(m.getZoom(),Math.min(11,m.getZoom()+2,zoom)),duration:650});
        }catch{if(token===this.clickEpoch&&!this.disposed){this.mapNotice='Gruppo in aggiornamento: riprova dopo il caricamento.';this.update();}}
        return;
      }
      const point=this.shown.find(p=>this.key(p)===chosen.source+':'+String(chosen.properties?.['id']));
      if(point)this.select(point,false);
    });
  }
  select(p:Point,fly=true){if(fly)this.defaultItalyOverviewV833=false;this.clearSpiderV101();this.clearNearbyV71();this.galleryOpen=false;/* MC_V56_SELECT */this.panelOpen=this.panelOpen||!(p.kind==='meteo' && typeof window!=='undefined' && window.matchMedia('(max-width:1025px) and (orientation:portrait), (pointer:coarse) and (orientation:landscape) and (max-height:600px)').matches);this.selected=p;this.imageFailed=false;this.imageVersion=0;this.detailRetryV801=0;this.detailRevisionV801=0;this.syncSelection();if(fly&&p.lat!==undefined&&p.lng!==undefined)this.map?.easeTo({center:[p.lng,p.lat],zoom:Math.max(this.map?.getZoom()??8,8),duration:500});this.update();if(p.kind==='meteo')this.revealStationCardV56();}
  private previewRevision = 0;
  previewUrl(p: Point): string {
    const url = p.image || '';
    const retry=this.previewRetriesV801.get(this.key(p));
    const candidate=webcamCandidateV801(url,retry?1:0,retry||this.previewRevision);
    if(candidate)return candidate;
    if (!url || !this.previewRevision) return url;
    try { const u = new URL(url); u.searchParams.set('_mc', String(this.previewRevision)); return u.href; } catch { return url; }
  }
  async refreshActiveMode(): Promise<void> {
    if(this.mapRetryAvailableV806){await this.retryMapV806();return;}
    if(!this.geoReadyV40){this.ensureMapStartedV40();return;}
    if (this.loading) return;
    if(this.historyDayV721){await this.loadHistoryV721(this.historyDayV721);return;}
    if(this.radarVisibleV32){if(this.radarV32)this.radarV32.refreshV32();else void this.syncRadarV32();}
    if (this.webcamVisibleV32) {
      this.failedPreviews.clear();
      this.previewRetriesV801.clear();
      this.previewRevision = Date.now();
      if (this.selected?.kind === 'webcam') this.reloadImage();
      this.update();
    }
    if (this.stationDataV32) await this.zone.runOutsideAngular(()=>this.loadStations(true));
  }

  reloadImage(){if(this.selected){this.failedPreviews.delete(this.key(this.selected));this.previewRetriesV801.delete(this.key(this.selected));}this.imageVersion=Date.now();this.detailRetryV801=0;this.detailRevisionV801=0;this.imageFailed=false;this.update();}
  favorite(p:Point){if(this.favorites.has(p.id))this.favorites.delete(p.id);else this.favorites.add(p.id);try{localStorage.setItem('mc-geo-favorites',JSON.stringify([...this.favorites]));}catch{}this.refresh();}
  reset(){
    this.defaultItalyOverviewV833=true;
    this.clearGroup();if(this.mapReady)this.map?.setTerrain(null);
    const regional=this.primaryModeV32==='radar';
    if(regional&&this.mobileImmersiveV717){this.mobileFitPendingV717=true;this.fitMobileRadarV717();return;}
    if(this.mapReady&&this.isMobileUiV798()&&(this.primaryModeV32==='meteo'||this.primaryModeV32==='webcam')){this.tilted=false;this.scheduleMobileOverviewV799(true);return;}
    if(!regional&&this.desktopItalyOverviewAllowedV833()&&this.mapReady){this.tilted=false;this.scheduleItalyOverviewV833(true);return;}
    this.map?.fitBounds(regional?this.radarBoundsV509():[[6.5,35.6],[18.7,47.3]],{padding:regional?42:35,pitch:0,bearing:0,duration:700});this.tilted=false;
  }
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
  private spiderV101?:import('maplibre-gl').Marker;
  private spiderEpochV101=0;
  private clearSpiderV101(){++this.spiderEpochV101;this.spiderV101?.remove();this.spiderV101=undefined;this.spiderIdsV103=[];this.hoveredWebcamV102='';this.update();}
  private async openSpiderV101(points:Point[],center:[number,number]){
    this.clearSpiderV101();const epoch=this.spiderEpochV101;const m=this.map;
    if(!m||points.length<2||points.length>8||!this.showNearbyMarkersV72)return;
    const imported=await import('maplibre-gl');
    const gl=typeof imported.Marker==='function'?imported:(imported as unknown as {default:typeof imported}).default;
    if(this.disposed||this.map!==m||epoch!==this.spiderEpochV101)return;
    this.spiderIdsV103=points.map(p=>p.id);
    const root=document.createElement('div');root.className='mc-spider-v101';
    const radius=points.length<=3?53:Math.max(65,points.length*9);
    const size=2*(radius+23);root.style.width=root.style.height=size+'px';
    const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox',`0 0 ${size} ${size}`);svg.setAttribute('aria-hidden','true');root.append(svg);
    points.forEach((p,i)=>{const a=-Math.PI/2+i*2*Math.PI/points.length;const x=size/2+radius*Math.cos(a),y=size/2+radius*Math.sin(a);
      const line=document.createElementNS(ns,'line');line.setAttribute('x1',String(size/2));line.setAttribute('y1',String(size/2));line.setAttribute('x2',String(x));line.setAttribute('y2',String(y));svg.append(line);
      const button=document.createElement('button');button.type='button';button.className='mc-spider-camera-v101';button.style.left=x+'px';button.style.top=y+'px';button.title=p.name;button.setAttribute('aria-label','Apri webcam '+p.name);button.innerHTML='<svg class="mc-spider-icon-v102" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 6h4l2-3h6l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="5" fill="#103747"/><circle cx="12" cy="13" r="2.5" fill="currentColor"/></svg>';
      const badge=document.createElement('span');badge.className='mc-spider-index-v102';badge.textContent=String(i+1);button.append(badge);
      button.dataset.mcWebcamId=p.id;
      button.addEventListener('pointerenter',()=>this.hoverWebcamV103(p,true));
      button.addEventListener('pointerleave',()=>this.hoverWebcamV103(p,false));
      button.addEventListener('focus',()=>this.hoverWebcamV103(p,true));
      button.addEventListener('blur',()=>this.hoverWebcamV103(p,false));
      button.addEventListener('click',e=>{e.stopPropagation();this.ngZoneSpiderV101(p);});root.append(button);
    });
    this.spiderV101=new gl.Marker({element:root,anchor:'center'}).setLngLat(center).addTo(m);this.update();
  }
  private ngZoneSpiderV101(p:Point){this.clearSpiderV101();this.select(p,false);}
  webcamListNameV101(p:Point){const suffix=' ('+p.province+')';return p.province&&p.name.toUpperCase().endsWith(suffix.toUpperCase())?p.name.slice(0,-suffix.length):p.name;}
  private webcamNamesSourceV102?:Point[];
  private webcamNamesV102=new Map<string,string>();
  webcamDisplayNameV102(p:Point):string{
    if(this.webcamNamesSourceV102!==this.cameras){
      this.webcamNamesSourceV102=this.cameras;this.webcamNamesV102.clear();
      const groups=new Map<string,Point[]>();
      for(const w of this.cameras){const k=[this.webcamListNameV101(w).trim().toLocaleUpperCase('it'),w.province||w.region,w.source.replace(/^www\./i,'').toLowerCase()].join('|');const g=groups.get(k)||[];g.push(w);groups.set(k,g);}
      for(const g of groups.values())if(g.length>1){g.sort((a,b)=>a.id.localeCompare(b.id,'it',{numeric:true}));g.forEach((w,i)=>this.webcamNamesV102.set(w.id,this.webcamListNameV101(w)+' · CAM '+(i+1)));}
    }
    return this.webcamNamesV102.get(p.id)||this.webcamListNameV101(p);
  }
  // MC_WEBCAM_V103
  hoveredWebcamV102='';
  private spiderIdsV103:string[]=[];
  webcamGroupIndexV103(p:Point):number{
    return p.kind==='webcam'?this.spiderIdsV103.indexOf(p.id)+1:0;
  }
  get webcamGroupLocalityV103():string{
    if(this.mode!=='webcam'||this.nearbyCenterV71||!this.groupTitle.includes('webcam nel gruppo')||this.groupKeys.length<2)return '';
    const rows=this.displayed;
    if(rows.length<2||rows.some(p=>p.kind!=='webcam'))return '';
    const names=rows.map(p=>this.webcamListNameV101(p).split(/\s+[-–—]\s+/)[0].trim());
    const first=names[0];
    return first&&names.every(n=>n.toLocaleLowerCase('it')===first.toLocaleLowerCase('it'))?first:'';
  }
  webcamTitleV103(p:Point):string{
    const title=this.webcamDisplayNameV102(p), locality=this.webcamGroupLocalityV103;
    if(!locality)return title;
    const suffix=title.slice(locality.length).replace(/^\s*(?:[-–—·]\s*)?/,'').trim();
    return suffix||title;
  }
  // Compact list labels only; keep the original title, ID, details and search metadata.
  webcamCompactTitleV811(p:Point):string{
    const title=this.webcamTitleV103(p);
    if(!/^SAN DONATO VAL DI COMINO\b/i.test(title))return title;
    return title.replace(/^SAN DONATO VAL DI COMINO/i,'SAN DONATO V. COMINO').replace(/\s+[-–—]\s+RIFUGIO LA CASTELLUCCIA$/i,'');
  }
  private highlightSpiderV103(id:string){
    const el=this.spiderV101?.getElement();
    el?.querySelectorAll<HTMLButtonElement>('[data-mc-webcam-id]').forEach(b=>b.classList.toggle('mc-spider-hover-v103',b.dataset.mcWebcamId===id));
  }
  hoverWebcamV103(p:Point,active:boolean){
    if(p.kind!=='webcam')return;
    this.hoveredWebcamV102=active?p.id:'';this.highlightSpiderV103(this.hoveredWebcamV102);this.update();
  }
  private readonly mcAdaptiveWebcamMapsV464 = new WeakSet<object>();
  private readonly mcAdaptiveWebcamRadiiV464 = new WeakMap<object, number>();
  private webcamClusterRadiusV757(zoom:number):number {
    // At national/regional zoom, capture a screen-sized group rather than overlapping pins.
    // Close zoom still separates individual webcams; coincident coordinates stay grouped.
    const mobile=this.mobileFullV85();
    const standalone=this.primaryModeV32==='webcam'&&!this.radarVisibleV32&&typeof window!=='undefined'&&window.matchMedia('(max-width:1025px), (pointer:coarse)').matches;
    if(standalone)return zoom<5.5?53:zoom<6.5?45:zoom<7.5?37:zoom<9?29:zoom<11?18:zoom<13?10:5;
    return zoom<5.5?(mobile?66:58):zoom<6.5?(mobile?58:50):zoom<7.5?(mobile?48:40):zoom<9?(mobile?38:29):zoom<11?(mobile?22:16):zoom<13?(mobile?12:9):5;
  }
  private mcAdaptiveWebcamV464(m: any): void {
    // Webcam-only mode returns early from applyDensity; still use the same camera pictogram.
    if(m.getLayer('webcam-labels')&&m.hasImage('mc-camera-v795')){
      if(m.getLayoutProperty('webcam-labels','icon-image')!=='mc-camera-v795')m.setLayoutProperty('webcam-labels','icon-image','mc-camera-v795');
      if(m.getLayoutProperty('webcam-labels','text-field')!=='')m.setLayoutProperty('webcam-labels','text-field','');
    }
    const refresh = () => {
      if(this.disposed || this.map !== m) return;
      const layer = m.getLayer('webcam-clusters');
      if(!layer || typeof layer.source !== 'string') return;
      const source = m.getSource(layer.source);
      if(!source || typeof source.setClusterOptions !== 'function') return;
      const zoom = m.getZoom();
      const radius = this.webcamClusterRadiusV757(zoom); // MC V757
      if(this.mcAdaptiveWebcamRadiiV464.get(source) === radius) return;
      // Preserve clustering of nearby/coincident coordinates.
      source.setClusterOptions({cluster:true, clusterRadius:radius, clusterMaxZoom:13});
      this.mcAdaptiveWebcamRadiiV464.set(source, radius);
    };
    if(!this.mcAdaptiveWebcamMapsV464.has(m)){
      this.mcAdaptiveWebcamMapsV464.add(m);
      m.on('zoomend', refresh);
    }
    refresh();
  }
  private syncRadarDockV662(){
    const fullscreen=this.full&&this.primaryModeV32==='radar';
    const primary=this.primaryModeV32==='radar';
    this.radarV32?.setEmbeddedDockV658(primary,primary,false);
  }
  // MC V717: mobile viewport mode avoids the browser's native fullscreen toast.
  mobileImmersiveV717=false;
  mobileCreditsOpenV717=false;
  mobileCreditsHtmlV717='';
  private mobileFitPendingV717=false;
  private mobileOrientationV717=false;
  private mobileRotateTimerV717?:ReturnType<typeof setTimeout>;
  private mobileReturnV717?:{map?:GLMap;camera?:{center:[number,number];zoom:number;pitch:number;bearing:number};expanded:boolean;x:number;y:number;focus:HTMLElement|null};
  private mobileRestoreV717?:{map?:GLMap;camera?:{center:[number,number];zoom:number;pitch:number;bearing:number};expanded:boolean;x:number;y:number;focus:HTMLElement|null};

  private scheduleMobileOverviewV799(force=false){
    if(!this.isMobileUiV798()||!this.mapReady||!this.map||this.tilted||
      (this.primaryModeV32!=='meteo'&&this.primaryModeV32!=='webcam')||(!force&&this.map.getZoom()>6.2))return;
    const m=this.map;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed||this.map!==m||!this.mapReady||this.tilted||(!force&&m.getZoom()>6.2)||
        (this.primaryModeV32!=='meteo'&&this.primaryModeV32!=='webcam'))return;
      m.resize();
      const c=m.getContainer();
      if(c.clientWidth<40||c.clientHeight<40)return;
      const pad=Math.max(8,Math.min(24,Math.round(Math.min(c.clientWidth,c.clientHeight)*.045)));
      m.fitBounds([[6.5,35.6],[18.7,47.3]],{padding:pad,pitch:0,bearing:0,duration:0});
    }));
  }
  private fitMobileRadarV717(){
    const m=this.map;
    if(!this.mobileImmersiveV717||!this.mobileFitPendingV717||!m||!this.mapReady)return;
    if(this.primaryModeV32!=='radar'){
      this.mobileFitPendingV717=false;
      this.scheduleMobileOverviewV799();
      return;
    }
    const c=m.getContainer();
    if(c.clientWidth<40||c.clientHeight<40)return;
    this.mobileFitPendingV717=false;
    const pad=Math.max(8,Math.min(32,Math.floor(Math.min(c.clientWidth,c.clientHeight)*.09)));
    m.fitBounds(this.primaryModeV32==='radar'?this.radarBoundsV509():[[6.5,35.6],[18.7,47.3]],{padding:window.matchMedia('(orientation:portrait)').matches?8:pad,pitch:0,bearing:0,duration:0});
    this.tilted=false;
  }
  private mobileViewportV717=()=>{
    if(!this.mobileImmersiveV717)return;
    const vv=window.visualViewport,style=this.shell.nativeElement.style;
    if(vv){
      style.setProperty('--mc717-vw',vv.width+'px');style.setProperty('--mc717-vh',vv.height+'px');
      style.setProperty('--mc717-top',vv.offsetTop+'px');style.setProperty('--mc717-left',vv.offsetLeft+'px');
      style.setProperty('--mc717-ui',String(Math.max(1,Math.min(2.8,1/(vv.scale||1)))));
    }
  };
  private mobileResizeV717=()=>{
    if(!this.mobileImmersiveV717)return;
    this.mobileViewportV717();
    const landscape=window.matchMedia('(orientation:landscape)').matches;
    if(landscape===this.mobileOrientationV717)return;
    this.mobileOrientationV717=landscape;
    clearTimeout(this.mobileRotateTimerV717);
    this.mobileRotateTimerV717=setTimeout(()=>{
      if(!this.mobileImmersiveV717||this.disposed)return;
      this.mobileFitPendingV717=true;
      this.resizeImmersive();
    },180);
  };
  private mobileEscapeV717=(event:KeyboardEvent)=>{
    if(event.key!=='Escape'||!this.mobileImmersiveV717||this.photoOpen||event.defaultPrevented)return;
    if(this.mobileCreditsOpenV717){this.mobileCreditsOpenV717=false;this.update();}
    else this.stopMobileImmersiveV717();
    event.preventDefault();
  };
  toggleMobileCreditsV717(){
    this.mobileCreditsOpenV717=!this.mobileCreditsOpenV717;
    if(this.mobileCreditsOpenV717){
      // Reuse MapLibre's rendered source attribution, including current sources.
      const content=this.mapHost.nativeElement.querySelector('.maplibregl-ctrl-attrib-inner')?.innerHTML;
      this.mobileCreditsHtmlV717=content||'<a target="_blank" rel="noopener noreferrer" href="https://radar.protezionecivile.it/">Radar-DPC · CC BY-SA</a> | <a target="_blank" rel="noopener noreferrer" href="https://openfreemap.org/">OpenFreeMap</a> | <a target="_blank" rel="noopener noreferrer" href="https://openmaptiles.org/">© OpenMapTiles</a> | <a target="_blank" rel="noopener noreferrer" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> | <a target="_blank" rel="noopener noreferrer" href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">Mapzen / Tilezen terrain</a>';
    }
    this.update();
  }
  private startMobileImmersiveV717(){
    const m=this.map;
    const center=m?.getCenter();
    this.mobileReturnV717={map:m,camera:m&&center?{center:[center.lng,center.lat],zoom:m.getZoom(),pitch:m.getPitch(),bearing:m.getBearing()}:undefined,
      expanded:this.embeddedExpandedV530,x:window.scrollX,y:window.scrollY,focus:document.activeElement instanceof HTMLElement?document.activeElement:null};
    this.mobileRestoreV717=undefined;this.mobileImmersiveV717=true;this.mobileFitPendingV717=true;this.mobileCreditsOpenV717=false;
    this.mobileOrientationV717=window.matchMedia('(orientation:landscape)').matches;
    this.full=true;
    // Manual popover uses the top layer without requesting native fullscreen.
    // Keep the existing component/MapLibre DOM mounted; old browsers use CSS fallback.
    const host=this.shell.nativeElement;
    if(typeof host.showPopover==='function'){
      try{host.setAttribute('popover','manual');host.showPopover();}
      catch{host.removeAttribute('popover');}
    }
    window.addEventListener('resize',this.mobileResizeV717);
    window.visualViewport?.addEventListener('resize',this.mobileViewportV717);
    window.visualViewport?.addEventListener('scroll',this.mobileViewportV717);
    document.addEventListener('keydown',this.mobileEscapeV717);
    this.resizeImmersive();
  }
  private stopMobileImmersiveV717(destroying=false){
    if(!this.mobileImmersiveV717)return;
    this.mobileImmersiveV717=false;this.mobileFitPendingV717=false;this.mobileCreditsOpenV717=false;this.full=false;
    clearTimeout(this.mobileRotateTimerV717);
    window.removeEventListener('resize',this.mobileResizeV717);
    window.visualViewport?.removeEventListener('resize',this.mobileViewportV717);
    window.visualViewport?.removeEventListener('scroll',this.mobileViewportV717);
    document.removeEventListener('keydown',this.mobileEscapeV717);
    const host=this.shell.nativeElement;
    for(const key of ['--mc717-vw','--mc717-vh','--mc717-top','--mc717-left','--mc717-ui'])host.style.removeProperty(key);
    if(host.hasAttribute('popover')){
      try{host.hidePopover();}catch{}
      host.removeAttribute('popover');
    }
    const saved=this.mobileReturnV717;this.mobileReturnV717=undefined;
    this.syncImmersiveRoot(false);
    if(!destroying){
      if(saved&&this.embeddedRadarV509&&this.primaryModeV32==='radar'&&!this.overlayStationsV32&&!this.overlayWebcamV32){
        this.embeddedExpandedV530=saved.expanded;
        this.radarV32?.setEmbeddedExpandedV530(saved.expanded);
      }
      this.mobileRestoreV717=saved;
      this.resizeImmersive();
    }
  }

  // MC V833: fit the national overview only while it is still the default camera.
  private defaultItalyOverviewV833=true;
  private italyOverviewEpochV833=0;
  private desktopItalyOverviewAllowedV833(){
    return typeof window!=='undefined'&&!this.isMobileUiV798()&&!this.embeddedRadarV509&&!this.isStationsEmbedV517&&
      (this.primaryModeV32==='meteo'||this.primaryModeV32==='webcam'||this.primaryModeV32==='interpolate');
  }
  private scheduleItalyOverviewV833(force=false){
    const m=this.map;
    if(!m||!this.mapReady||!this.desktopItalyOverviewAllowedV833()||(!force&&(!this.defaultItalyOverviewV833||this.selected||this.nearbyCenterV71||this.region||this.tilted)))return;
    const epoch=++this.italyOverviewEpochV833;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed||this.map!==m||!this.mapReady||epoch!==this.italyOverviewEpochV833||!this.desktopItalyOverviewAllowedV833()||
        (!force&&(!this.defaultItalyOverviewV833||this.selected||this.nearbyCenterV71||this.region||this.tilted)))return;
      this.syncSidebarWidthV788?.();m.resize();
      const el=m.getContainer(),w=el.clientWidth,h=el.clientHeight;
      if(w<80||h<80)return;
      const rect=el.getBoundingClientRect();
      let overlap=0;
      if(this.panelOpen&&rect.width>0){
        const panel=this.shell.nativeElement.querySelector<HTMLElement>('.mc-geo-side:not([hidden])');
        if(panel){
          const p=panel.getBoundingClientRect();
          if(p.width>0&&p.height>0&&p.top<rect.bottom&&p.bottom>rect.top)
            overlap=Math.max(0,Math.min(rect.right,p.right)-Math.max(rect.left,p.left))*w/rect.width;
        }
      }
      overlap=Math.min(overlap,Math.max(0,w-80));
      const pad=Math.max(8,Math.min(20,Math.round(Math.min(w-overlap,h)*.028)));
      // Mainland, Sicily, Sardinia and the southern islands; no crop behind the side list.
      m.fitBounds([[6.58,35.43],[18.60,47.13]],{padding:{top:pad,bottom:pad,left:pad,right:pad+overlap},pitch:0,bearing:0,duration:0});
      this.tilted=false;
    }));
  }
  private desktopRadarFittedV771=false;
  private fitDesktopRadarV771(){
    if(!this.full){this.desktopRadarFittedV771=false;return;}
    if(this.desktopRadarFittedV771||this.mobileImmersiveV717||this.embeddedRadarV509||this.primaryModeV32!=='radar'||!this.desktopListV729()||!this.mapReady)return;
    const m=this.map;if(!m)return;
    const c=m.getContainer();if(c.clientWidth<40||c.clientHeight<40)return;
    this.desktopRadarFittedV771=true;
    m.fitBounds([[6.60,35.45],[18.55,47.12]],{padding:18,pitch:0,bearing:0,duration:0});
    this.tilted=false;
  }
  private resizeImmersive(){
    this.syncImmersiveRoot(this.full);this.syncRadarDockV662();this.update();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(this.disposed)return;
      this.mobileViewportV717();
      this.syncMobileUiV766();this.map?.resize();
      this.fitMobileRadarV717();
      this.fitDesktopRadarV771();
      const saved=this.mobileRestoreV717;
      if(saved&&!this.full){
        this.mobileRestoreV717=undefined;
        if(saved.camera&&saved.map===this.map){this.map?.jumpTo(saved.camera);this.tilted=saved.camera.pitch>0;}
        window.scrollTo(saved.x,saved.y);
        if(saved.focus?.isConnected)saved.focus.focus({preventScroll:true});
      }
      this.applyDensity();
    }));
  }
  private onFull=()=>{
    if(this.mobileImmersiveV717)return;
    const nativeFull=document.fullscreenElement===this.shell.nativeElement;
    if(nativeFull!==this.full)this.mobileCreditsOpenV717=false;
    if(!nativeFull&&this.full&&(this.photoOpen||Date.now()-this.photoClosedAt<1500)){
      // Native Escape cannot be cancelled reliably. Preserve immersive layout in the viewport.
      if(this.photoOpen)this.closePhoto();
      this.full=true;
    }else{this.full=nativeFull;}
    this.resizeImmersive();this.scheduleItalyOverviewV833();
  };
  private desktopListV729(){return typeof window!=='undefined'&&window.matchMedia('(min-width:1026px) and (hover:hover) and (pointer:fine)').matches;}
  async fullscreen(){
    this.mobileCreditsOpenV717=false;
    if(!this.full&&(this.primaryModeV32==='meteo'||this.primaryModeV32==='webcam')&&!this.embeddedRadarV509){this.panelOpen=true;this.update();}
    if(!this.full){this.mobileSearchV724=false;if(window.matchMedia('(pointer:coarse), (max-width:767px)').matches)this.coverageOpen=false;}
    if(this.mobileImmersiveV717){this.stopMobileImmersiveV717();return;}
    if(!this.full&&this.isMobileUiV798()){
      this.compactControlsV56=false;this.ensureMapStartedV40();this.photoClosedAt=0;if(this.photoOpen)this.closePhoto();
      this.startMobileImmersiveV717();return;
    }
    if(this.embeddedRadarV509&&!this.full)this.embeddedExpandedV530=true;this.compactControlsV56=false;this.ensureMapStartedV40();this.photoClosedAt=0;if(this.photoOpen)this.closePhoto();this.photoClosedAt=0;try{if(document.fullscreenElement===this.shell.nativeElement)await document.exitFullscreen();else if(this.full){this.full=false;this.map?.resize();}else if(document.fullscreenEnabled&&this.shell.nativeElement.requestFullscreen){await this.shell.nativeElement.requestFullscreen();this.full=document.fullscreenElement===this.shell.nativeElement;}else {this.full=!this.full;this.map?.resize();}}catch{this.full=document.fullscreenElement===this.shell.nativeElement||!this.full;this.map?.resize();}this.resizeImmersive();}
  ngOnDestroy(){this.clearMapRecoveryV806();if(typeof window!=='undefined'){window.removeEventListener('resize',this.syncMobileUiV766);window.visualViewport?.removeEventListener('resize',this.syncMobileUiV766);}this.stopMobileImmersiveV717(true);this.clearSpiderV101();this.clearNearbyV71();this.cancelInterpolationV70();if(this.searchTimerV41!==undefined)clearTimeout(this.searchTimerV41);if(this.hoverFrameV401!==null)cancelAnimationFrame(this.hoverFrameV401);this.clearStartupV40();if(this.densityFrameV40!==null){cancelAnimationFrame(this.densityFrameV40);this.densityFrameV40=null;}this.sidebarPresetV791=undefined;this.syncSidebarWidthV788=undefined;this.sidebarHandleV480?.remove();this.syncImmersiveRoot(false);this.disposed=true;if(this.timer)clearInterval(this.timer);if(this.dayTimerV789!==undefined)clearTimeout(this.dayTimerV789);if(typeof document!=='undefined')document.removeEventListener('visibilitychange',this.checkDayV789);if(typeof document!=='undefined')document.removeEventListener('fullscreenchange',this.onFull);this.resize?.disconnect();this.map?.remove();}
}
