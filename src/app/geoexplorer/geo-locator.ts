export type GeoTown={nome:string;provincia:string;regione:string;lat:number;lng:number};
export type GeoHit={lat:number;lng:number;approx:boolean;region?:string;province?:string;method:string};
export const geoNorm=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export const geoRegion=(v:unknown)=>{const n=geoNorm(v);return /^(trentinoaltoadige|trentino|sudtirol|altoadige)/.test(n)?'trentinoaltoadige':n.startsWith('valledaosta')?'valledaosta':n.startsWith('friuliveneziagiulia')?'friuliveneziagiulia':n;};
const words=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().match(/[a-z0-9]+/g)||[];
const numeric=(v:unknown)=>typeof v==='number'?v:typeof v==='string'&&v.trim()?Number(v.trim().replace(',','.')):NaN;
export const geoValid=(lat:unknown,lng:unknown)=>{const a=numeric(lat),b=numeric(lng);return Number.isFinite(a)&&Number.isFinite(b)&&a>=35&&a<=48&&b>=5&&b<=20;};
export function geoKey(kind:string,id:string,name:string,source:string,region='',province='',comune=''){return JSON.stringify([kind,id,geoNorm(name),geoNorm(source),geoRegion(region),geoNorm(province),geoNorm(comune)]);}
const provinceAliases:Record<string,string>={aquila:'aq',laquila:'aq',bolzano:'bz',bozen:'bz',trento:'tn',roma:'rm',romacapitale:'rm',forlicesena:'fc',reggioemilia:'re',reggionellemilia:'re',reggiocalabria:'rc',monzabrianza:'mb',monzaedellabrianza:'mb',verbaniocusioossola:'vb',verbanocusioossola:'vb',pesarourbino:'pu',pesaroeurbino:'pu',sudsardegna:'su'};
export class GeoLocator {
  private names=new Map<string,GeoTown[]>(); private regions=new Set<string>(); private provinces=new Set<string>();
  private memo=new Map<string,GeoHit|null>();
  constructor(towns:GeoTown[]){this.addTownsV40(towns);}
  // MC_GEO_INDEX_V40
  addTownsV40(towns:GeoTown[]){for(const t of towns){if(!geoValid(t.lat,t.lng))continue;this.regions.add(geoRegion(t.regione));this.provinces.add(geoNorm(t.provincia));const aliases=new Set([t.nome,...String(t.nome).split(/\s*\/\s*|\s+-\s+/), ...(geoNorm(t.nome)==='reggionellemilia'?['Reggio Emilia']:geoNorm(t.nome)==='reggiodicalabria'?['Reggio Calabria']:[])]);for(const alias of aliases){const n=geoNorm(alias);if(!n)continue;const list=this.names.get(n)||[];if(!list.includes(t))list.push(t);this.names.set(n,list);}}}
  direct(raw:any):GeoHit|null {
    const coords=raw?.coordinates, geo=raw?.geometry;
    const pairs=[[raw?.latitudine,raw?.longitudine],[raw?.latitude,raw?.longitude],[raw?.lat,raw?.lon??raw?.lng??raw?.long],[raw?.Latitudine,raw?.Longitudine],[raw?.LAT,raw?.LON??raw?.LNG],[raw?.Lat,raw?.Lon??raw?.Lng],[raw?.LATITUDINE,raw?.LONGITUDINE],[raw?.lat,raw?.longitude],[raw?.latitude,raw?.lng??raw?.lon],[coords?.latitude,coords?.longitude],[coords?.lat,coords?.lng??coords?.lon],[raw?.location?.latitude,raw?.location?.longitude],[raw?.location?.lat,raw?.location?.lng??raw?.location?.lon],[geo?.type==='Point'?geo.coordinates?.[1]:undefined,geo?.type==='Point'?geo.coordinates?.[0]:undefined]];
    for(const [a,b] of pairs)if(geoValid(a,b))return {lat:numeric(a),lng:numeric(b),approx:false,method:'fonte'};
    // ItaliaMeteo identifiers appear to encode coordinates at 1e5 scale.
    // Keep inferred coordinates explicitly approximate until producer is verified.
    const id=typeof raw?.id==='string'?raw.id:'';
    const encoded=/^italiameteo-[a-z0-9][a-z0-9-]*-(\d{7})-(\d{6,7})$/i.exec(id);
    if(encoded){const lat=Number(encoded[1])/100000,lng=Number(encoded[2])/100000;if(geoValid(lat,lng))return {lat,lng,approx:true,method:'id-italiameteo-inferito'};}
    return null;
  }
  resolve(raw:any,name:string,region:string,province?:string,comune?:string):GeoHit|null {
    const direct=this.direct(raw);if(direct)return direct;
    const suffix=name.match(/\(([A-Z]{2})\)\s*$/i)?.[1];
    let pr=geoNorm(province||raw?.siglaProvincia||raw?.prov||suffix);pr=provinceAliases[pr]||pr;if(!this.provinces.has(pr)){const s=geoNorm(suffix);pr=this.provinces.has(s)?s:'';}
    let reg=geoRegion(region);if(!this.regions.has(reg))reg='';
    const municipal=String(comune||raw?.municipality||raw?.municipio||raw?.city||raw?.Comune||raw?.COMUNE||'');
    const clean=name.replace(/\([A-Z]{2}\)\s*$/i,'');
    const key=JSON.stringify([clean,municipal,pr,reg]);if(this.memo.has(key))return this.memo.get(key)!;
    const exact=(v:unknown)=> (this.names.get(geoNorm(v))||[]).filter(t=>(!pr||geoNorm(t.provincia)===pr)&&(!reg||geoRegion(t.regione)===reg));
    const hit=(t:GeoTown,method:string):GeoHit=>({lat:numeric(t.lat),lng:numeric(t.lng),approx:true,region:t.regione,province:t.provincia,method});
    let result:GeoHit|null=null;
    for(const [value,method] of [[municipal,'comune'],[clean,'nome']]){const matches=exact(value);if(matches.length===1){result=hit(matches[0],method);break;}}
    // Search whole words only, with geographic context; never guess among conflicting towns.
    if(!result&&pr&&!municipal){const tokens=words(clean);for(let end=Math.min(tokens.length,9);end>0;end--){const phrase=tokens.slice(0,end).join('');if(phrase.length<3)continue;const matches=exact(phrase);if(matches.length===1){if(phrase.length<5){const alternatives=new Set<GeoTown>();for(let a=end;a<tokens.length;a++){for(let b=a+1;b<=Math.min(tokens.length,a+9);b++){const part=tokens.slice(a,b).join('');if(part.length<3)continue;for(const t of exact(part))if(t!==matches[0])alternatives.add(t);}}if(alternatives.size)break; if(matches[0].nome==='Bari'&&tokens.slice(end).includes('mola'))break;}result=hit(matches[0],'prefisso-provincia');break;}if(matches.length>1)break;}}
    if(!result&&(pr||reg)&&!municipal){const w=words(clean);const candidates=new Map<GeoTown,number>();for(let start=0;start<w.length&&start<24;start++){for(let end=Math.min(w.length,start+9);end>start;end--){const phrase=w.slice(start,end).join('');if(phrase.length<5)continue;for(const t of exact(phrase)){const score=phrase.length;candidates.set(t,Math.max(score,candidates.get(t)||0));}}}const sorted=[...candidates].sort((a,b)=>b[1]-a[1]);if(sorted.length===1)result=hit(sorted[0][0],'toponimo');}
    if(this.memo.size>20000)this.memo.clear();this.memo.set(key,result);return result;
  }
}
