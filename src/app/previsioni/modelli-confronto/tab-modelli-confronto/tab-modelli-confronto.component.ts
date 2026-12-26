import {Component, ElementRef, Input, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {UtiliyService} from '../../../service/utiliy.service';
import {ModelliCostants} from '../../../shared/constants/stazioni-meteo.constants';

@Component({
    selector: 'tab-modelli-confronto',
    templateUrl: './tab-modelli-confronto.component.html',
    styleUrls: ['./tab-modelli-confronto.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabModelliConfrontoComponent implements OnInit {

  lammaView = false;
  lammaModel = 'all';
  readonly lammaOptions = [{id:'wrf',label:'WRF IFS',path:'/previsioni/lamma/wrf-ifs'},{id:'gfs',label:'MOLOCH GFS',path:'/previsioni/lamma/moloch-gfs'},{id:'ifs',label:'MOLOCH IFS',path:'/previsioni/lamma/moloch-ifs'},{id:'all',label:'TUTTI',path:'/previsioni/lamma'}];
  id: number;
  pathGFS500Hpa = '/previsioni/gfs/500Hpa';
  pathECMWF500Hpa = '/previsioni/ecmwf/500Hpa';
  pathGEM500Hpa = '/previsioni/gem/500Hpa';
  pathGFS850Hpa = '/previsioni/gfs/850Hpa';
  pathECMWF850Hpa = '/previsioni/ecmwf/850Hpa';
  pathGEM850Hpa = '/previsioni/gem/850Hpa';
  pathGFSPrecipitazioni = '/previsioni/gfs/precipitazioni';
  pathECMWFPrecipitazioni = '/previsioni/ecmwf/precipitazioni';
  pathGEMPrecipitazioni = '/previsioni/gem/precipitazioni';
  @Input() path;
  ModelliCostants: ModelliCostants;
  modelloGFS = ModelliCostants.GFS;
  modelloECMWF = ModelliCostants.ECMWF;
  modelloGEM = ModelliCostants.GEM;

  constructor(private myElement: ElementRef, protected router: Router, public utility: UtiliyService, private route: ActivatedRoute) {
    this.lammaView = this.route.snapshot.data['lamma'] === true;
    if (this.lammaView) { this.lammaModel = this.route.snapshot.data['lammaModel'] || 'all'; this.id = 0; this.utility.titleMatTab = 'LAMMA · Modelli ad alta risoluzione'; return; }
    let paramTab: any;
    paramTab = this.utility.currentTabPath(this.router);
    switch (paramTab) {
      case this.pathGFS500Hpa:
        this.utility.titleMatTab = 'GFS Temperature 500Hpa - Modelli Meteo ';
        this.id = 0;
        break;
      case this.pathGFS850Hpa:
        this.utility.titleMatTab = 'GFS Temperature 850Hpa - Modelli Meteo ';
        this.id = 0;
        break;
      case this.pathGFSPrecipitazioni:
        this.utility.titleMatTab = 'GFS Precipitazioni - Modelli Meteo ';
        this.id = 0;
        break;
      case this.pathECMWF500Hpa:
        this.utility.titleMatTab = 'ECMWF Temperature 500Hpa - Modelli Meteo ';
        this.id = 1;
        break;
      case this.pathECMWF850Hpa:
        this.utility.titleMatTab = 'ECMWF Temperature 850Hpa - Modelli Meteo ';
        this.id = 1;
        break;
      case this.pathECMWFPrecipitazioni:
        this.utility.titleMatTab = 'ECMWF Precipitazioni - Modelli Meteo ';
        this.id = 1;
        break;
      case this.pathGEM500Hpa:
        this.utility.titleMatTab = 'GEM Temperature 500Hpa - Modelli Meteo ';
        this.id = 2;
        break;
      case this.pathGEM850Hpa:
        this.utility.titleMatTab = 'GEM Temperature 850Hpa - Modelli Meteo ';
        this.id = 2;
        break;
      case this.pathGEMPrecipitazioni:
        this.utility.titleMatTab = 'GEM Precipitazioni - Modelli Meteo ';
        this.id = 2;
        break;
      default:
        this.id = 0;
        break;
    }
    this.tabSelectionChanged(this.id, paramTab);
  }

  get lammaTitle(): string { return this.lammaModel === 'all' ? 'LAMMA · Modelli ad alta risoluzione' : 'LAMMA · ' + (this.lammaOptions.find(m => m.id === this.lammaModel)?.label || ''); }

  ngOnInit() {
    const el = this.myElement.nativeElement.querySelector('mat-tab-group');
    if (el) this.utility.scrollIntoView(el);
  }

  tabSelectionChanged(event, paramTab?: string) {
    if (this.lammaView) return;
    if (event === 0 && !paramTab) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GFS 500Hpa';
      this.utility.navigateTab(this.router, this.pathGFS500Hpa);
    } else if (event === 1 && !paramTab) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - ECMWF 500Hpa';
      this.utility.navigateTab(this.router, this.pathECMWF500Hpa);
    } else if (event === 2 && !paramTab) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GEM 500Hpa';
      this.utility.navigateTab(this.router, this.pathGEM500Hpa);
    }
    if (event === 0 && this.path === this.pathGFS500Hpa) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GFS 500Hpa';
      this.utility.navigateTab(this.router, this.pathGFS500Hpa);
    } else if (event === 0 && this.path === this.pathGFS850Hpa) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - ECMWF 500Hpa';
      this.utility.navigateTab(this.router, this.pathGFS850Hpa);
    } else if (event === 0 && this.path === this.pathGFSPrecipitazioni) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GEM 500Hpa';
      this.utility.navigateTab(this.router, this.pathGFSPrecipitazioni);
    }  if (event === 1 && this.path === this.pathGFS850Hpa) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GFS 850Hpa';
      this.utility.navigateTab(this.router, this.pathGFS850Hpa);
    } else if (event === 1 && this.path === this.pathECMWF850Hpa) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - ECMWF 850Hpa';
      this.utility.navigateTab(this.router, this.pathECMWF850Hpa);
    } else if (event === 1 && this.path === this.pathGEM850Hpa) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GEM 850Hpa';
      this.utility.navigateTab(this.router, this.pathGEM850Hpa);
    } if (event === 2 && this.path === this.pathGFSPrecipitazioni) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GFS Precipitazioni';
      this.utility.navigateTab(this.router, this.pathGFSPrecipitazioni);
    } else if (event === 2 && this.path === this.pathECMWFPrecipitazioni) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - ECMWF Precipitazioni';
      this.utility.navigateTab(this.router, this.pathECMWFPrecipitazioni);
    } else if (event === 2 && this.path === this.pathGEMPrecipitazioni) {
      this.utility.titleMatTab = 'Previsione Modelli Meteo - GEM Precipitazioni';
      this.utility.navigateTab(this.router, this.pathGEMPrecipitazioni);
    }
  }
}
