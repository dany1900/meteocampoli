import { forkJoin, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { afterNextRender, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { caricaStazioniEcowitt } from '../../shared/sticker-meteo/ecowitt-stazioni.adapter';
import {Component, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {SEOService} from '../../service/seoservice.service';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'stazioni-rete-meteo',
    templateUrl: './stazioni-rete-meteo.component.html',
    styleUrls: ['./stazioni-rete-meteo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class StazioniReteMeteoComponent implements OnInit {

  private readonly httpV509=inject(HttpClient);
  private readonly destroyV509=inject(DestroyRef);
  localV509=[{name:'Via Treo',key:'treo'},{name:'Località Prato',key:'prato'},{name:'Cicerone',key:'cicerone'},{name:'San Pancrazio',key:'pancrazio'}];
  localReadingsV509:Record<string,{temp:string;time:string;rain:string;recent:boolean}>={};
  localLoadingV509=true;
  private formatTimeV517(raw: string | null | undefined): string {
    const date = new Date(raw || '');
    return Number.isFinite(date.getTime()) ? date.toLocaleString('it-IT', {timeZone:'Europe/Rome', day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit'}) : 'Orario non disponibile';
  }
  private rainV531(value:unknown):string {
    if(value==null||String(value).trim()==='')return '—';
    const n=Number(String(value).replace(/\s*mm$/i,'').trim().replace(',','.'));
    return Number.isFinite(n)&&n>=0?n.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1})+' mm':'—';
  }
  private loadLocalV509(){
    const lazio = (station: string) => this.httpV509.get<{rilevazione?:string; misure?:{temp?:{valore:number|null;ora?:string};pioggia?:{valore:number|null;ora?:string}}}>('/assets/php/stazioni-lazio-attuali.php?stazione='+encodeURIComponent(station)+'&ngsw-bypass=1').pipe(timeout(15000),catchError(()=>of(null)));
    forkJoin({ecowitt:caricaStazioniEcowitt(this.httpV509).pipe(catchError(()=>of(null))), cicerone:lazio('cicerone'), pancrazio:lazio('san-pancrazio')}).pipe(takeUntilDestroyed(this.destroyV509)).subscribe(r=>{
      for(const item of this.localV509){
        if(item.key==='cicerone'||item.key==='pancrazio'){
          const data=r[item.key]; const temp=data?.misure?.temp; const raw=temp?.ora||data?.rilevazione;
          if(typeof temp?.valore==='number' && Number.isFinite(temp.valore)){
            const age=(Date.now()-Date.parse(raw||''))/60000;
            this.localReadingsV509[item.key]={temp:temp.valore.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:1})+' °C',time:this.formatTimeV517(raw),rain:this.rainV531(data?.misure?.pioggia?.valore),recent:Number.isFinite(age)&&age>=-5&&age<=60};
          }
        }else{
          const station=r.ecowitt?.stazioni.find(s=>String(s.nome||'').toLowerCase().includes(item.key));
          if(station && !r.ecowitt?.cacheObsoleta && station.temperaturaC!=null && String(station.temperaturaC).trim()!==''){
            this.localReadingsV509[item.key]={temp:String(station.temperaturaC).replace(/\s*°C?$/i,'')+' °C',time:this.formatTimeV517(String(station.rilevazione||'')),rain:this.rainV531(station.pioggiaOggiMm),recent:Math.abs(Date.now()-Date.parse(String(station.rilevazione||'')))<=3600000};
          }
        }
      }
      this.localLoadingV509=false;
    });
  }
  imageLoader = true;
  title: string;
  description: string;
  keywords: string;
  ogUrl: string;
  ogImage: string;

  constructor(private seo: SEOService, protected router: Router, public utilityService: UtiliyService) {
    afterNextRender(()=>this.loadLocalV509());
    this.title = 'Stazioni Rete Meteo - Dati - Meteo Campoli';
    this.description = 'Tutte le stazioni meteo italiane visualizzabili. Mappa del sito Rete Meteo direttamente incorporata nella pagina web. Possibilita di accedere a tutti i dati in tempo reale.';
    this.keywords = 'temperature rete meteo,rete meteo meteo campoli, temperature meteo campoli, stazioni meteo nazionali, stazioni meteo nazionai meteo campoli, mappa stazioni meteo campoli';
    this.ogUrl = 'www.meteocampoli.altervista.org/stazioni-meteo/rete-meteo';
    this.ogImage = '';
    this.seo.updateMetaInfo(this.title, this.description, this.keywords, this.ogUrl, this.ogImage);
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit() {
    this.utilityService.scrollToSpecifyPosition();
  }

  onIframeLoad(): void {
    this.imageLoader = false;
  }
}
