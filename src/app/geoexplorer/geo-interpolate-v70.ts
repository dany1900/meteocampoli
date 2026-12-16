/** Meteo Campoli V70. Superficie indicativa IDW: nessun modello/previsione. */
export type InterpPointV70 = { lat:number; lng:number; value:number };
export type BoundsV70 = { west:number; south:number; east:number; north:number };
export type StopV70 = { value:number; color:string };
export type RasterV70 = { width:number; height:number; rgba:Uint8ClampedArray; bounds:BoundsV70; pixels:number; stations:number };
const D2R=Math.PI/180;
const ITALY:BoundsV70={west:6.5,south:35.4,east:18.8,north:47.2};
// Geometria Natural Earth 1:110m (dominio pubblico), scala nazionale indicativa.
// La maschera non rappresenta una costa di precisione, né tutte le isole minori.
const LAND_V70: number[][][] = [[[10.4427,46.89355],[11.04856,46.75136],[11.16483,46.94158],[12.15309,47.11539],[12.37649,46.76756],[13.80648,46.50931],[13.69811,46.01678],[13.93763,45.59102],[13.14161,45.73669],[12.32858,45.38178],[12.38387,44.88537],[12.26145,44.60048],[12.58924,44.09137],[13.52691,43.58773],[14.02982,42.76101],[15.14257,41.95514],[15.92619,41.96132],[16.1699,41.74029],[15.88935,41.54108],[16.785,41.17961],[17.51917,40.87714],[18.37669,40.35562],[18.48025,40.16887],[18.29339,39.81077],[17.73838,40.27767],[16.8696,40.44223],[16.44874,39.7954],[17.17149,39.4247],[17.05284,38.90287],[16.63509,38.84357],[16.10096,37.9859],[15.68409,37.90885],[15.68796,38.21459],[15.89198,38.75094],[16.10933,38.96455],[15.71881,39.54407],[15.41361,40.04836],[14.9985,40.17295],[14.70327,40.60455],[14.06067,40.78635],[13.62799,41.18829],[12.88808,41.25309],[12.10668,41.70453],[11.19191,42.35543],[10.51195,42.93146],[10.20003,43.92001],[9.70249,44.03628],[8.88895,44.36634],[8.42856,44.23123],[7.85077,43.76715],[7.43518,43.69384],[7.5496,44.1279],[7.00756,44.25477],[6.74996,45.02852],[7.09665,45.3331],[6.80236,45.70858],[6.84359,45.99115],[7.27385,45.77695],[7.75599,45.82449],[8.31663,46.16364],[8.48995,46.00515],[8.96631,46.03693],[9.18288,46.44021],[9.92284,46.3149],[10.36338,46.48357],[10.4427,46.89355]],[[14.76125,38.14387],[15.52038,38.23116],[15.16024,37.44405],[15.3099,37.13422],[15.09999,36.61999],[14.33523,36.99663],[13.82673,37.10453],[12.431,37.61295],[12.57094,38.12638],[13.74116,38.03497],[14.76125,38.14387]],[[8.70999,40.89998],[9.21001,41.20999],[9.80998,40.50001],[9.66952,39.17738],[9.21482,39.24047],[8.80694,38.90662],[8.4283,39.17185],[8.38825,40.37831],[8.16,40.95001],[8.70999,40.89998]]];
export function landV70(lng:number,lat:number):boolean {
  for(const ring of LAND_V70){
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[i],b=ring[j];
      if((a[1]>lat)!==(b[1]>lat) && lng < (b[0]-a[0])*(lat-a[1])/(b[1]-a[1])+a[0])inside=!inside;
    }
    if(inside)return true;
  }
  return false;
}
export function metricRadiusV70(metric:string):number {
  return metric==='pioggiaOggiMm'||metric==='rainRateMmH'?38:
    metric==='ventoKmh'||metric==='rafficaMassimaOggiKmh'?40:
    metric==='umiditaPct'?55:65;
}
export function validValueV70(metric:string,n:number):boolean {
  if(!Number.isFinite(n))return false;
  if(['temperaturaC','minimaC','massimaC'].includes(metric))return n>=-70&&n<=65;
  if(metric==='umiditaPct')return n>=0&&n<=100;
  if(metric==='pressioneHpa')return n>=870&&n<=1100;
  if(metric==='ventoKmh'||metric==='rafficaMassimaOggiKmh')return n>=0&&n<=350;
  if(metric==='pioggiaOggiMm'||metric==='rainRateMmH')return n>=0&&n<=1500;
  return false;
}
const mercY=(lat:number)=>Math.log(Math.tan(Math.PI/4+lat*D2R/2));
const invMercY=(y:number)=>(2*Math.atan(Math.exp(y))-Math.PI/2)/D2R;
function rgb(hex:string):[number,number,number]{
  const n=Number.parseInt(hex.replace('#',''),16);return Number.isFinite(n)?[(n>>16)&255,(n>>8)&255,n&255]:[86,140,165];
}
export function colorV70(n:number,stops:StopV70[]):[number,number,number]{
  if(!stops.length)return [86,140,165];
  if(n<=stops[0].value)return rgb(stops[0].color);
  for(let i=1;i<stops.length;i++)if(n<=stops[i].value){
    const a=stops[i-1],b=stops[i],u=(n-a.value)/(b.value-a.value),x=rgb(a.color),y=rgb(b.color);
    return [Math.round(x[0]+u*(y[0]-x[0])),Math.round(x[1]+u*(y[1]-x[1])),Math.round(x[2]+u*(y[2]-x[2]))];
  }
  return rgb(stops[stops.length-1].color);
}
/** Colloca una sola osservazione media per gruppo di coordinate quasi coincidenti. */
function indexV70(points:InterpPointV70[],metric:string){
  const unique=new Map<string,{lat:number;lng:number;sum:number;n:number}>();
  for(const p of points){
    if(!Number.isFinite(p.lat)||!Number.isFinite(p.lng)||p.lat<34||p.lat>49||p.lng<4||p.lng>21||!validValueV70(metric,p.value))continue;
    const k=`${Math.round(p.lat*1000)}:${Math.round(p.lng*1000)}`;
    const a=unique.get(k);if(a){a.sum+=p.value;a.n++;}else unique.set(k,{lat:p.lat,lng:p.lng,sum:p.value,n:1});
  }
  const buckets=new Map<string,InterpPointV70[]>();
  const step=.5;
  for(const p of unique.values()){
    const v={lat:p.lat,lng:p.lng,value:p.sum/p.n},key=`${Math.floor(p.lat/step)}:${Math.floor(p.lng/step)}`;
    const arr=buckets.get(key)||[];arr.push(v);buckets.set(key,arr);
  }
  return {buckets,step,count:unique.size};
}
type Nearby={d2:number;value:number;dx:number;dy:number};
function sampleV70(index:ReturnType<typeof indexV70>,lat:number,lng:number,radius:number):{value:number;alpha:number}|null{
  const ky=111.195,kx=ky*Math.cos(lat*D2R),ry=radius/ky,rx=radius/kx,r2=radius*radius;
  const a=Math.floor((lat-ry)/index.step),b=Math.floor((lat+ry)/index.step);
  const c=Math.floor((lng-rx)/index.step),d=Math.floor((lng+rx)/index.step);
  const nearest:Nearby[]=[];
  for(let iy=a;iy<=b;iy++)for(let ix=c;ix<=d;ix++){
    const list=index.buckets.get(`${iy}:${ix}`);if(!list)continue;
    for(const p of list){
      const dx=(p.lng-lng)*kx,dy=(p.lat-lat)*ky,d2=dx*dx+dy*dy;
      if(d2>r2||(nearest.length===8&&d2>=nearest[7].d2))continue;
      const point={d2,value:p.value,dx,dy};let i=nearest.length;
      while(i>0&&nearest[i-1].d2>d2)i--;
      nearest.splice(i,0,point);if(nearest.length>8)nearest.pop();
    }
  }
  if(nearest.length<3||nearest[0].d2>(radius*.55)**2)return null;
  // Non estendere il colore lontano dal supporto: almeno tre osservazioni e
  // copertura direzionale non eccessivamente unilaterale (tolleranza 25 gradi).
  if(nearest[0].d2>.04){
    const ang=nearest.map(p=>Math.atan2(p.dy,p.dx)).sort((x,y)=>x-y);
    let gap=ang[0]+2*Math.PI-ang[ang.length-1];
    for(let i=1;i<ang.length;i++)gap=Math.max(gap,ang[i]-ang[i-1]);
    if(gap>205*D2R)return null;
  }
  let sum=0,w=0;
  for(const p of nearest){const q=1/Math.max(.04,p.d2);sum+=q*p.value;w+=q;}
  const fade=Math.max(0,Math.min(1,(radius*.55-Math.sqrt(nearest[0].d2))/(radius*.20)));
  return {value:nearest[0].d2<.0001?nearest[0].value:sum/w,alpha:Math.round(245*fade)};
}
export function estimateV70(points:InterpPointV70[],metric:string,lat:number,lng:number):number|null {
  return sampleV70(indexV70(points,metric),lat,lng,metricRadiusV70(metric))?.value??null;
}
/** Coordinate Mercator per evitare deformazioni in latitudine nel raster MapLibre.
 * Si cede periodicamente il main thread; i calcoli annullati non producono raster. */
export async function renderV70(points:InterpPointV70[],metric:string,viewport:BoundsV70,stops:StopV70[],mobile:boolean,zoom:number,cancelled:()=>boolean):Promise<RasterV70|null>{
  if(cancelled())return null;
  const margin=.03;
  const bounds={west:Math.max(ITALY.west,viewport.west-margin),east:Math.min(ITALY.east,viewport.east+margin),south:Math.max(ITALY.south,viewport.south-margin),north:Math.min(ITALY.north,viewport.north+margin)};
  if(!Object.values(bounds).every(Number.isFinite)||bounds.east-bounds.west<.001||bounds.north-bounds.south<.001)return null;
  const index=indexV70(points,metric);if(index.count<3)return null;
  const north=mercY(bounds.north),south=mercY(bounds.south);
  const dx=(bounds.east-bounds.west)*D2R,dy=north-south;
  const cap=mobile?240:360;
  // Il dettaglio grafico non rappresenta un aumento di risoluzione osservativa.
  const longest=Math.max(dx,dy),maxDim=Math.min(cap,Math.max(zoom>=9?96:70,Math.ceil(longest/D2R*32)));
  const width=Math.max(12,Math.round(maxDim*dx/longest)),height=Math.max(12,Math.round(maxDim*dy/longest));
  const rgba=new Uint8ClampedArray(width*height*4),radius=metricRadiusV70(metric);
  let pixels=0,start=performance.now();
  for(let y=0;y<height;y++){
    if(cancelled())return null;
    const lat=invMercY(north-(y+.5)/height*(north-south));
    for(let x=0;x<width;x++){
      const lng=bounds.west+(x+.5)/width*(bounds.east-bounds.west);
      if(!landV70(lng,lat))continue;
      const p=sampleV70(index,lat,lng,radius);if(!p||p.alpha<=0)continue;
      const c=colorV70(p.value,stops),i=(y*width+x)*4;
      rgba[i]=c[0];rgba[i+1]=c[1];rgba[i+2]=c[2];rgba[i+3]=p.alpha;pixels++;
    }
    if(performance.now()-start>10){await new Promise<void>(resolve=>setTimeout(resolve,0));start=performance.now();}
  }
  return cancelled()||!pixels?null:{width,height,rgba,bounds,pixels,stations:index.count};
}
