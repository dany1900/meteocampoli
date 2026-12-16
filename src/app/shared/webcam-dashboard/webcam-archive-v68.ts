// MC_WEBCAM_ARCHIVE_V68: selezione nazionale condivisa, ID originali preservati.
import type { WebcamDashboardItem } from './webcam-dashboard.component';
export const webcamSources: Record<string, () => Promise<WebcamDashboardItem[]>> = {
  'nord-est': () => import('../../webcam/webcam-nord-italia/webcam-nord-est/webcam-nord-est.component').then(m => m.archivioAggregabile()),
  'nord-ovest': () => import('../../webcam/webcam-nord-italia/webcam-nord-ovest/webcam-nord-ovest.component').then(m => m.archivioAggregabile()),
  'emilia-romagna': () => import('../../webcam/webcam-nord-italia/webcam-emilia-romagna/webcam-emilia-romagna.component').then(m => m.archivioAggregabile()),
  'lazio': () => import('../../webcam/webcam-centro-italia/webcam-lazio/webcam-lazio.component').then(m => m.archivioAggregabile()),
  'abruzzo': () => import('../../webcam/webcam-centro-italia/webcam-abruzzo/webcam-abruzzo.component').then(m => m.archivioAggregabile()),
  'molise': () => import('../../webcam/webcam-centro-italia/webcam-molise/webcam-molise.component').then(m => m.archivioAggregabile()),
  'umbria': () => import('../../webcam/webcam-centro-italia/webcam-umbria/webcam-umbria.component').then(m => m.archivioAggregabile()),
  'marche': () => import('../../webcam/webcam-centro-italia/webcam-marche/webcam-marche.component').then(m => m.archivioAggregabile()),
  'toscana': () => import('../../webcam/webcam-centro-italia/webcam-toscana/webcam-toscana.component').then(m => m.archivioAggregabile()),
  'campania': () => import('../../webcam/webcam-sud-italia/webcam-campania/webcam-campania.component').then(m => m.archivioAggregabile()),
  'calabria': () => import('../../webcam/webcam-sud-italia/webcam-calabria/webcam-calabria.component').then(m => m.archivioAggregabile()),
  'puglia': () => import('../../webcam/webcam-sud-italia/webcam-puglia/webcam-puglia.component').then(m => m.archivioAggregabile()),
  'basilicata': () => import('../../webcam/webcam-sud-italia/webcam-basilicata/webcam-basilicata.component').then(m => m.archivioAggregabile()),
  'sardegna': () => import('../../webcam/webcam-isole/webcam-sardegna/webcam-sardegna.component').then(m => m.archivioAggregabile()),
  'sicilia': () => import('../../webcam/webcam-isole/webcam-sicilia/webcam-sicilia.component').then(m => m.archivioAggregabile()),
  'limitrofe': () => import('../../webcam/webcam-centro-italia/webcam-limitrofe/webcamLimitrofe.component').then(m => m.archivioAggregabile()),
};

export type GruppoWebcamV68 = {region: string; items: WebcamDashboardItem[]};
export function selezionaWebcamItaliaV68(gruppi: readonly GruppoWebcamV68[], https: boolean) {
  const ids = new Set<string>();
  const entries: {region:string; item:WebcamDashboardItem}[] = [];
  const esclusi: {region:string; id:string; motivo:string}[] = [];
  const feeds = new Map<string,{id:string;region:string;nome:string}[]>();
  // MC_WEBCAM_AUDIT_V83: explicit alias; never merge by name alone.
  const originalForca = gruppi.some(g => g.items.some(w => w.id==='10' && w.fonte==='www.meteoregionelazio.it' && !!w.immagine?.includes('/webcams/forca_acero/')));
  const candidates = new Map<string,{id:string;region:string;nome:string}[]>();
  // MC_WEBCAM_V84: verified aliases with the same Windy camera ID.
  const aliasesV84 = [{old:'3',keep:'lazio-fr-11',windy:'1744033633',path:'/gmarconi/webcam.php'},{old:'4',keep:'lazio-fr-12',windy:'1758543237',path:'/valledicomino/webcam.php'}];
  const activeAliasesV84=aliasesV84.filter(a=>gruppi.some(g=>g.region==='lazio'&&g.items.some(w=>w.id===a.keep&&w.windyId===a.windy&&!!w.immagine?.startsWith('https://webcamsrc.visitsandonatovaldicomino.it'+a.path)&&!w.storica)));
  const windyGroupsV84=new Map<string,{id:string;region:string;nome:string;fonte:string;immagine:string;streamUrl:string;windyId:string;quota:unknown}[]>();
  for(const g of gruppi)for(const w of g.items){
    if(!w.windyId)continue;
    const rows=windyGroupsV84.get(w.windyId)||[];
    rows.push({id:w.id,region:g.region,nome:w.luogo,fonte:w.fonte,immagine:w.immagine||'',streamUrl:w.streamUrl||'',windyId:w.windyId,quota:w.quota});
    windyGroupsV84.set(w.windyId,rows);
  }
  const arpinoHttps=gruppi.some(g=>g.items.some(w=>w.id==='8'&&w.luogo==='ARPINO (FR)'&&w.immagine==='https://sre.altervista.org/webcam/webcam.php'));
  for (const gruppo of gruppi) {
    for (const item of gruppo.items) {
      const aliasV84=activeAliasesV84.find(a=>gruppo.region==='limitrofe'&&item.id===a.old&&item.windyId===a.windy&&!item.storica&&!item.streamUrl);
      if(aliasV84){esclusi.push({region:gruppo.region,id:item.id,motivo:'V84: alias Windy della camera '+aliasV84.keep});continue;}
      if(originalForca && item.id==='lazio-fr-01' && item.windyId==='1576777052'){
        esclusi.push({region:gruppo.region,id:item.id,motivo:'Forca d Acero: alias Windy della camera ID 10'});
        continue;
      }
      if(arpinoHttps&&item.id==='lazio-fr-14'&&item.luogo==='ARPINO (FR)'&&item.immagine==='http://sre.altervista.org/webcam/webcam.php'){
        esclusi.push({region:gruppo.region,id:item.id,motivo:'Arpino: alias HTTP del feed HTTPS ID 8'});
        continue;
      }
      if (https && ['lazio','abruzzo'].includes(gruppo.region) && item.immagine?.startsWith('http://')) {
        esclusi.push({region:gruppo.region,id:item.id,motivo:'HTTP escluso come nell’archivio nazionale'});
        continue;
      }
      if (ids.has(item.id)) {
        esclusi.push({region:gruppo.region,id:item.id,motivo:'ID duplicato'});
        continue;
      }
      // Tutti gli identificativi multimediali devono coincidere: anteprima comune con stream diverso
      // non è un duplicato. Mantiene l'ID del primo record, già usato dalla mappa.
      const feed = item.immagine || item.streamUrl || item.windyId
        ? JSON.stringify([item.immagine||'',item.streamUrl||'',item.windyId||'',!!item.storica]) : '';
      const records=feed ? feeds.get(feed)||[] : [];
      if(feed){
        records.push({id:item.id,region:gruppo.region,nome:item.luogo});
        feeds.set(feed,records);
      }
      ids.add(item.id);
      if(records.length>1){
        esclusi.push({region:gruppo.region,id:item.id,motivo:'Feed identico a '+records[0].id});
        continue;
      }
      // Report only: identical normalized name and altitude do not prove identical views.
      const nameKey=item.luogo.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
      if(nameKey){
        const key=nameKey+'|'+String(item.quota);
        const rows=candidates.get(key)||[];
        rows.push({id:item.id,region:gruppo.region,nome:item.luogo});
        candidates.set(key,rows);
      }
      entries.push({region:gruppo.region,item});
    }
  }
  return {entries,esclusi,feedDaVerificare:[...feeds.values(),...candidates.values(),...windyGroupsV84.values()].filter(r=>r.length>1)};
}
