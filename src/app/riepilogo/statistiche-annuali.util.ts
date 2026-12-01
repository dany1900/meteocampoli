/** Aggregazione annuale condivisa: una sola riga per giorno, nessuna somma di cumulati annuali. */
export type StazioneAnnuale = 'prato' | 'cicerone' | 'san-pancrazio';
export interface GiornoAnnuale {
  data: string;
  tempMin?: number; tempMax?: number; tempMedia?: number;
  ventoMax?: number; pressioneMin?: number; pressioneMax?: number;
  umiditaMin?: number; umiditaMax?: number; pioggia?: number; pioggiaAnno?: number;
  peso: number; parziale: boolean;
}
export function numeroAnnuale(v: any): number | undefined {
  if (v === null || v === undefined || String(v).trim() === '') return undefined;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : undefined;
}
export function dataRoma(d: Date): string {
  const p = new Intl.DateTimeFormat('sv-SE', {timeZone:'Europe/Rome', year:'numeric', month:'2-digit', day:'2-digit'}).format(d);
  return p;
}
function giornoCSV(raw: any): { giorno: string; ts: number } | null {
  const s = String(raw ?? '').trim();
  // Date locali prive di offset: conservare il giorno civile scritto nel CSV.
  const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  if (m) {
    const ts = Date.UTC(+m[1], +m[2]-1, +m[3], +m[4], +m[5], +(m[6] || 0));
    const d = new Date(ts);
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2]-1 || d.getUTCDate() !== +m[3] || +m[4]>23 || +m[5]>59 || +(m[6]||0)>59) return null;
    return {giorno: `${m[1]}-${m[2].padStart(2,'0')}-${m[3].padStart(2,'0')}`, ts};
  }
  const d = new Date(s);
  return Number.isFinite(d.getTime()) ? {giorno:dataRoma(d), ts:d.getTime()} : null;
}
function valori(a: any[], k: string): number[] {
  return a.map(x => numeroAnnuale(x[k])).filter((x): x is number => x !== undefined);
}
function estremo(v: number[], max = false): number | undefined {
  return v.length ? v.reduce((a,b) => max ? Math.max(a,b) : Math.min(a,b)) : undefined;
}
function somma(v: number[]): number | undefined { return v.length ? v.reduce((a,b)=>a+b,0) : undefined; }
function fmt(v: number | undefined, digits = 1): string { return v === undefined || !Number.isFinite(v) ? null : v.toFixed(digits); }
function giorniAttesi(anno: number, oggi: string): string[] {
  const out: string[] = [];
  for(let t = Date.UTC(anno,0,1); t < Date.UTC(anno+1,0,1); t+=86400000) {
    const d = new Date(t).toISOString().slice(0,10);
    if(d > oggi) break;
    out.push(d);
  }
  return out;
}
function durataGiorno(data: string): number {
  // DST europeo: calcola il cambio di offset tra i due mezzogiorni UTC adiacenti.
  const t = Date.parse(data+'T00:00:00Z');
  const hour = (x:number) => Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Rome',hour:'2-digit',hourCycle:'h23'}).format(new Date(x)));
  return (24 - (hour(t+86400000)-hour(t)))*3600;
}
export function giorniCSVAnnuali(rows: any[], anno: number, stazione: StazioneAnnuale,
                                 pressione: (x:number)=>number, oggi: string): GiornoAnnuale[] {
  const prato = stazione === 'prato';
  const cicerone = stazione === 'cicerone';
  const tempKey = prato ? 'Temperatura esterna(℃)' : cicerone ? 'Valle del Rio - Temperatura Aria - 51436 (°C)' : 'Campoli Appennino - Temperatura Aria - 18350 (°C)';
  const rainKey = prato ? 'Piog. Giorno(mm)' : cicerone ? 'Valle del Rio - Pioggia Cumulata - 51438 (mm)' : 'Campoli Appennino - Pioggia Cumulata - 18349 (mm)';
  const urKey = prato ? 'Umidità esterna(%)' : cicerone ? 'Valle del Rio - Umidità Relativa - 51437 (%)' : '';
  const groups = new Map<string, Map<number, any>>();
  rows.forEach(r => {
    const d = giornoCSV(prato ? r.ora : r.Orario);
    if (!d || d.giorno.slice(0,4)!==String(anno) || d.giorno>oggi) return;
    if (!groups.has(d.giorno)) groups.set(d.giorno,new Map());
    groups.get(d.giorno).set(d.ts,r);
  });
  let prevCum: number | undefined;
  let prevDay = '';
  return Array.from(groups.keys()).sort().map(data => {
    const entries = Array.from(groups.get(data).entries()).sort((a,b)=>a[0]-b[0]);
    const a = entries.map(e=>e[1]);
    const temp = valori(a,tempKey).filter(v=>v>=-90 && (prato ? v<=65 : v<43));
    const ur = urKey ? valori(a,urKey).filter(v=>v>=0&&v<=100) : [];
    const rain = valori(a,rainKey).filter(v=>v>=0);
    const wind = prato ? valori(a,'Raffica(km/h)').filter(v=>v>=0) : [];
    const press = prato ? valori(a,'Pressione ass.(hpa)').map(pressione).filter(Number.isFinite) : [];
    const steps = new Map<number,number>();
    for(let i=1;i<entries.length;i++) {
      const dt=(entries[i][0]-entries[i-1][0])/1000;
      if(dt>0 && dt<=3600) steps.set(dt,(steps.get(dt)||0)+1);
    }
    const cadence = Array.from(steps.entries()).sort((x,y)=>y[1]-x[1] || x[0]-y[0])[0]?.[0];
    const peso = temp.length ? (cadence ? Math.min(1,temp.length*cadence/durataGiorno(data)) : Math.min(1,temp.length/96)) : 0;
    let pioggia: number | undefined;
    if (prato) pioggia=estremo(rain,true);
    else if(rain.length) {
      // Il CSV annuale regionale contiene il cumulato (come nel vecchio loader).
      // Non attribuire a un giorno la pioggia di un intervallo con giorni assenti.
      const adjacent=prevDay && Date.parse(data)-Date.parse(prevDay)===86400000;
      if (data.endsWith('-01-01')) pioggia=rain[rain.length-1];
      else if(adjacent && prevCum!==undefined) {
        // Un reset del cumulato non va trattato come pioggia negativa.
        let last=prevCum, total=0;
        rain.forEach(v=>{total+=v>=last?v-last:v;last=v;});
        pioggia=total;
      }
      prevCum=rain[rain.length-1]; prevDay=data;
    }
    const annual=prato?valori(a,'Pioggia annuale(mm)').filter(v=>v>=0):rain;
    return {data,tempMin:estremo(temp),tempMax:estremo(temp,true),tempMedia:temp.length?somma(temp)/temp.length:undefined,
      ventoMax:estremo(wind,true),pressioneMin:estremo(press),pressioneMax:estremo(press,true),
      umiditaMin:estremo(ur),umiditaMax:estremo(ur,true),pioggia,pioggiaAnno:annual.length?annual[annual.length-1]:undefined,
      peso,parziale:data===oggi || peso<0.98 || pioggia===undefined};
  });
}
export function giornoApiAnnuale(r:any, oggi:string): GiornoAnnuale {
  const g: GiornoAnnuale={data:String(r.data),peso:0,parziale:!!r.provvisorio};
  ['tempMin','tempMax','tempMedia','ventoMax','pressioneMin','pressioneMax','umiditaMin','umiditaMax','pioggia','pioggiaAnno'].forEach(k=>(g as any)[k]=numeroAnnuale(r[k]));
  const n=numeroAnnuale(r.campioni), expected=numeroAnnuale(r.campioniAttesi);
  g.peso=n!==undefined && expected>0 ? Math.min(1,n/expected) : g.tempMedia===undefined?0:1;
  g.parziale=g.parziale || g.data===oggi || !expected || g.peso<0.98 || g.pioggia===undefined || r.estremiUfficiali===false ||
    !!(r.campioniParametri && Object.keys(r.campioniParametri).some(k=>Number(r.campioniParametri[k])<expected));
  return g;
}
export function riepilogoAnnuale(anno:number, giorni:GiornoAnnuale[], oggi:string, prato=false, rainOverride?:number): any {
  const a=giorni.slice().sort((x,y)=>x.data.localeCompare(y.data));
  if(!a.length) return null;
  const v=(k:string)=>valori(a,k);
  const medi=a.filter(g=>Number.isFinite(g.tempMedia) && Number.isFinite(g.peso) && g.peso>0);
  const peso=medi.reduce((s,g)=>s+g.peso,0);
  const ultimo=a.filter(g=>g.pioggiaAnno!==undefined).pop();
  // Il cumulato annuale della stazione include già i mesi CSV: mai aggiungerli di nuovo.
  // Se il contatore non arriva all'ultima giornata con pioggia, usa i totali giornalieri disponibili.
  const ultimaPioggia=a.filter(g=>g.pioggia!==undefined).pop();
  const cumulato=prato && ultimo && (!ultimaPioggia || ultimo.data>=ultimaPioggia.data) ? ultimo.pioggiaAnno : undefined;
  const parziale=anno===Number(oggi.slice(0,4)) || a.length<giorniAttesi(anno,oggi).length || a.some(g=>g.parziale || !Number.isFinite(g.tempMin) || !Number.isFinite(g.tempMax) || !Number.isFinite(g.tempMedia) || !Number.isFinite(g.pioggia));
  return {anno:String(anno)+(parziale?'*':''),tempMin:fmt(estremo(v('tempMin'))),tempMax:fmt(estremo(v('tempMax'),true)),
    tempMedia:fmt(peso?medi.reduce((s,g)=>s+g.tempMedia*g.peso,0)/peso:undefined),ventoMax:fmt(estremo(v('ventoMax'),true)),
    pressioneMin:fmt(estremo(v('pressioneMin'))),pressioneMax:fmt(estremo(v('pressioneMax'),true)),
    umiditaMin:fmt(estremo(v('umiditaMin')),0),umiditaMax:fmt(estremo(v('umiditaMax'),true),0),
    pioggiaMaxEvento:fmt(estremo(v('pioggia'),true)),pioggiaGiornalieraMax:fmt(estremo(v('pioggia'),true)),
    pioggia:fmt(rainOverride!==undefined?rainOverride:cumulato!==undefined?cumulato:somma(v('pioggia')))};
}
export async function caricaAnnualiMisti(config:{stazione:StazioneAnnuale; attivo:boolean; dalMese:number;
  leggiCsv:(anno:number)=>Promise<any[]>; leggiApi:(anno:number,mese:number)=>Promise<any>;
  pressione:(x:number)=>number; storici:any[]}):Promise<{righe:any[];nota:string}> {
  const oggi=dataRoma(new Date()); const current=Number(oggi.slice(0,4));
  const start=Math.min(current,2026,Math.floor(config.dalMese/100));
  const out=new Map<number,any>(); config.storici.forEach(r=>out.set(parseInt(r.anno,10),r));
  const problemi:string[]=[];
  for(let anno=start;anno<=current;anno++) {
    let csv:any[]=[]; try {csv=await config.leggiCsv(anno);} catch { /* API può bastare */ }
    const map=new Map<string,GiornoAnnuale>();
    const giorniCsv = giorniCSVAnnuali(csv||[],anno,config.stazione,config.pressione,oggi);
    giorniCsv.forEach(g=>map.set(g.data,g));
    if(config.attivo) {
      const months=Array.from({length:anno===current?Number(oggi.slice(5,7)):12},(_,i)=>i+1).filter(m=>anno*100+m>=config.dalMese);
      for(let i=0;i<months.length;i+=3) {
        await Promise.all(months.slice(i,i+3).map(async mese=>{
          try {
            const res=await config.leggiApi(anno,mese);
            if(res?.success!==true || !Array.isArray(res.giornalieri)) throw Error('risposta');
            const prefix=`${anno}-${String(mese).padStart(2,'0')}-`;
            const seen=new Set<string>();
            res.giornalieri.forEach(r=>{
              if(typeof r.data!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.data)||!r.data.startsWith(prefix)||r.data>oggi) return;
              const g=giornoApiAnnuale(r,oggi); seen.add(g.data);
              // Prato: Ecowitt prioritario dal mese configurato; Lazio: CSV chiusi prioritari come nel mensile.
              if(config.stazione==='prato'||!map.has(g.data)||g.data===oggi) map.set(g.data,g);
            });
            if(giorniAttesi(anno,oggi).some(d=>d.startsWith(prefix)&&!seen.has(d)&&!map.has(d))) problemi.push(`${anno}-${mese}`);
          } catch { problemi.push(`${anno}-${mese}`); }
        }));
      }
    }
    let rainOverride: number | undefined;
    if(config.stazione!=='prato') {
      // Mantiene la semantica del vecchio CSV annuale regionale: ultimo cumulato
      // del periodo CSV, più i soli totali dei giorni successivi alla soglia.
      // Non sommare due cumulati annuali o il medesimo giorno due volte.
      const periodo = (g:GiornoAnnuale) => Number(g.data.slice(0,7).replace('-',''));
      const prima=giorniCsv.filter(g=>(!config.attivo || periodo(g)<config.dalMese) && g.pioggiaAnno!==undefined).pop();
      const dopo=Array.from(map.values()).filter(g=>config.attivo && periodo(g)>=config.dalMese && g.pioggia!==undefined);
      if(prima || dopo.length) rainOverride=(prima?.pioggiaAnno ?? 0)+dopo.reduce((sum,g)=>sum+g.pioggia,0);
    }
    const row=riepilogoAnnuale(anno,Array.from(map.values()),oggi,config.stazione==='prato',rainOverride);
    if(row) out.set(anno,row); else problemi.push(String(anno));
  }
  return {righe:Array.from(out.values()).sort((a,b)=>parseInt(b.anno,10)-parseInt(a.anno,10)),
    nota:'* Anno in corso o dati parziali. Media ponderata per copertura giornaliera (stimata).'+(problemi.length?' Archivio non completo o non raggiungibile per alcuni periodi.':'')};
}
