import {NgModule, OnInit} from '@angular/core';
import {RouterModule, Routes} from '@angular/router';
import {PageErrorComponent} from './page-error/page-error.component';

export const routes: Routes = [
  {path: '', redirectTo: '/dati-attuali', pathMatch: 'full'},
  // V9.42: rotte autonome prima dei moduli contenitori. URL invariati.
  {path: 'stazioni-meteo/monitoraggio-mare', pathMatch: 'full', loadComponent: () => import('./stazioni-meteo/monitoraggio-mare/monitoraggio-mare.component').then(m => m.MonitoraggioMareComponent)},
  {path: 'webcam/immagini', pathMatch: 'full', loadComponent: () => import('./webcam/immagini/immagini.component').then(m => m.ImmaginiComponent)},
  {path: 'riepilogo/temperature-mare', pathMatch: 'full', loadComponent: () => import('./riepilogo/temperature-mare/temperature-mare.component').then(m => m.TemperatureMareComponent)},
  {path: 'riepilogo/anomalie', pathMatch: 'full', loadComponent: () => import('./riepilogo/anomalie/anomalie.component').then(m => m.AnomalieComponent)},
  {path: 'riepilogo/neve-montagna', pathMatch: 'full', loadComponent: () => import('./riepilogo/neve-montagna/neve-montagna.component').then(m => m.NeveMontagnaComponent)},
  {path: 'dati-attuali/radio-sondaggi', pathMatch: 'full', loadChildren: () => import('./dati-attuali/radio-sondaggi/radio-sondaggi.module').then(m => m.RadioSondaggiModule), data: {title: 'RadioSondaggi - Meteo Campoli'}},
  {path: 'dati-attuali/incendi', pathMatch: 'full', loadChildren: () => import('./dati-attuali/incendi/incendi.module').then(m => m.IncendiModule), data: {title: 'Mappa Incendi Live - Meteo Campoli'}},
  {path: 'dati-attuali/qualita-aria', pathMatch: 'full', loadChildren: () => import('./dati-attuali/qualita-aria/qualita-aria.module').then(m => m.QualitaAriaModule), data: {title: 'Qualità Aria - Meteo Campoli'}},
  // tslint:disable-next-line:max-line-length
  {
    path: 'cumulus-site',
    loadChildren: () => import(`./cumulus-site/cumulus-site.module`).then(m => m.CumulusSiteModule),
    runGuardsAndResolvers: 'always'
  },
  {
    path: 'dati-attuali',
    loadChildren: () => import(`./dati-attuali/dati-attuali.module`).then(m => m.DatiAttualiModule),
    runGuardsAndResolvers: 'always'
  },
  {path: 'riepilogo', loadChildren: () => import(`./riepilogo/riepilogo.module`).then(m => m.RiepilogoModule)},
  {path: 'stazioni-meteo', loadChildren: () => import(`./stazioni-meteo/stazioni-meteo.module`).then(m => m.StazioniMeteoModule)},
  {path: 'previsioni', loadChildren: () => import(`./previsioni/previsioni.module`).then(m => m.PrevisioniModule)},
  {
    path: 'satellite',
    loadChildren: () => import(`./satellite/satellite.module`).then(m => m.SatelliteModule),
    runGuardsAndResolvers: 'always'
  },
  {path: 'webcam', loadChildren: () => import(`./webcam/webcam.module`).then(m => m.WebCamModule)},
  {path: 'terremoti', loadChildren: () => import(`./terremoti/terremoti.module`).then(m => m.TerremotiModule)},
  // Fase 11E: articoli autonomi, senza caricare il modulo Info.
  {path: 'info/curiosita/ondata-caldo-2017', pathMatch: 'full', loadComponent: () => import('./info/articoli/curiosita/ondata-caldo-2017/ondata-caldo-2017.component').then(m => m.OndataCaldo2017Component), data: {
              title: 'Articoli - Ondata Caldo 2017 - Meteo Campoli',
              breadcrumb: 'ondata-caldo'
  }},
  {path: 'info/articoli/meteo/inquinamento-rimedi', pathMatch: 'full', loadComponent: () => import('./info/articoli/meteo/inquinamento-rimedi/inquinamento-rimedi.component').then(m => m.InquinamentoRimediComponent), data: {
              title: 'Articoli - Inquinamento Aria - Meteo Campoli',
              breadcrumb: 'inquinamento-rimedi'
  }},
  {path: 'info/articoli/meteo/rosa-venti', pathMatch: 'full', loadComponent: () => import('./info/articoli/meteo/rosa-venti/rosa-venti.component').then(m => m.RosaVentiComponent), data: {
              title: 'Articoli - Rosa dei Venti - Meteo Campoli',
              breadcrumb: 'rosa-venti'
  }},
  {path: 'info/articoli/meteo/stratwarming', pathMatch: 'full', loadComponent: () => import('./info/articoli/meteo/stratwarming/stratwarming.component').then(m => m.StratwarmingComponent), data: {
              title: 'Articoli - Stratwarming - Meteo Campoli',
              breadcrumb: 'stratwarming'
  }},
  {path: 'info/articoli/meteo/atmosfera', pathMatch: 'full', loadComponent: () => import('./info/articoli/meteo/atmosfera/atmosfera.component').then(m => m.AtmosferaComponent), data: {
              title: 'Articoli - Atmosfera - Meteo Campoli',
              breadcrumb: 'atmosfera'
  }},
  {path: 'info/articoli/meteo/vortice-polare', pathMatch: 'full', loadComponent: () => import('./info/articoli/meteo/vortice-polare/vortice-polare.component').then(m => m.VorticePolareComponent), data: {
              title: 'Articoli - Vortice Polare - Meteo Campoli',
              breadcrumb: 'vortice-polare'
  }},
  {path: 'info/articoli/giardinaggio/ulivo', pathMatch: 'full', loadComponent: () => import('./info/articoli/giardinaggio/ulivo/ulivo.component').then(m => m.UlivoComponent), data: {
              title: 'Articoli - Ulivo - Meteo Campoli',
              breadcrumb: 'ulivo'
  }},
  {path: 'info/articoli/giardinaggio/vite', pathMatch: 'full', loadComponent: () => import('./info/articoli/giardinaggio/vite/vite.component').then(m => m.ViteComponent), data: {
              title: 'Articoli - Vite - Meteo Campoli',
              breadcrumb: 'vite'
  }},
  {path: 'info/articoli/giardinaggio/pesco', pathMatch: 'full', loadComponent: () => import('./info/articoli/giardinaggio/pesco/pesco.component').then(m => m.PescoComponent), data: {
              title: 'Articoli - Pesco - Meteo Campoli',
              breadcrumb: 'pesco'
  }},
  {path: 'info/articoli/giardinaggio/nocciolo', pathMatch: 'full', loadComponent: () => import('./info/articoli/giardinaggio/nocciolo/nocciolo.component').then(m => m.NoccioloComponent), data: {
              title: 'Articoli - Nocciolo - Meteo Campoli',
              breadcrumb: 'nocciolo'
  }},
  {path: 'info/articoli/giardinaggio/albicocco', pathMatch: 'full', loadComponent: () => import('./info/articoli/giardinaggio/albicocco/albicocco.component').then(m => m.AlbicoccoComponent), data: {
              title: 'Articoli - Albicocco - Meteo Campoli',
              breadcrumb: 'albicocco'
  }},
  {path: 'info', loadChildren: () => import(`./info/info.module`).then(m => m.InfoModule)},
  {path: 'index.htm', redirectTo: '/dati-attuali', pathMatch: 'full'},
  {path: 'riepilogo.htm', redirectTo: '/riepilogo', pathMatch: 'full'},
  {path: 'temperature-meteonetwork.html', redirectTo: '/stazioni-meteo/generale', pathMatch: 'full'},
  {path: 'temperature.htm', redirectTo: '/stazioni-meteo/generale', pathMatch: 'full'},
  {path: 'lazio.html', redirectTo: '/stazioni-meteo/lazio', pathMatch: 'full'},
  {path: 'abruzzo.html', redirectTo: '/stazioni-meteo/abruzzo', pathMatch: 'full'},
  {path: 'molise.html', redirectTo: '/stazioni-meteo/molise', pathMatch: 'full'},
  {path: 'stazioni-meteo/umbria-marche', redirectTo: '/stazioni-meteo/umbria', pathMatch: 'full'},
  {path: 'stazioni-meteo/sud-italia', redirectTo: '/stazioni-meteo/campania', pathMatch: 'full'},
  {path: 'retemeteo.html', redirectTo: '/stazioni-meteo/rete-meteo', pathMatch: 'full'},
  {path: 'thisyear.htm', redirectTo: '/previsioni', pathMatch: 'full'},
  {path: 'images.htm', redirectTo: '/webcam/immagini', pathMatch: 'full'},
  {path: 'webcam.htm', redirectTo: '/webcam/montagna/lazio', pathMatch: 'full'},
  {path: 'webcam1.htm', redirectTo: '/webcam/limitrofe', pathMatch: 'full'},
  {path: 'webcam-lazio.html', redirectTo: '/webcam/montagna/lazio', pathMatch: 'full'},
  {path: 'webcam-abruzzo.html', redirectTo: '/webcam/montagna/abruzzo', pathMatch: 'full'},
  {path: 'webcam-umbro-marchigiane.html', redirectTo: '/webcam/montagna/umbria', pathMatch: 'full'},
  {path: 'webcam-molise.html', redirectTo: '/webcam/montagna/molise', pathMatch: 'full'},
  {path: 'webcam/montagna/isole', redirectTo: '/webcam/montagna/sardegna', pathMatch: 'full'},
  {path: 'webcam/nord-italia', redirectTo: '/webcam/montagna/nord-est', pathMatch: 'full'},
  {path: 'webcam/sud-italia', redirectTo: '/webcam/montagna/sud-italia', pathMatch: 'full'},
  {path: 'satellite.htm', redirectTo: '/satellite/generale', pathMatch: 'full'},
  {path: 'satellite-protezione-civile.html', redirectTo: '/satellite/italia', pathMatch: 'full'},
  {path: 'satellite-centro.html', redirectTo: '/satellite/centro-italia', pathMatch: 'full'},
  {path: 'satelliteCentro.html', redirectTo: '/satellite/centro-italia', pathMatch: 'full'},
  {path: 'satellite-nord.html', redirectTo: '/satellite/nord-italia', pathMatch: 'full'},
  {path: 'satellite-sud.html', redirectTo: '/satellite/sud-italia', pathMatch: 'full'},
  {path: 'satellite/isole', redirectTo: '/satellite/sardegna', pathMatch: 'full'},
  {path: 'terremoti.html', redirectTo: '/terremoti/italia', pathMatch: 'full'},
  {path: 'terremoti-italia.html', redirectTo: '/terremoti/italia', pathMatch: 'full'},
  {path: 'terremoti-mondo.html', redirectTo: '/terremoti/mondo', pathMatch: 'full'},
  {path: 'infos.htm', redirectTo: '/info/curiosita', pathMatch: 'full'},
  {path: 'effemeridi.htm', redirectTo: '/info/effemeridi', pathMatch: 'full'},
  {path: 'sole-monitoraggio.html', redirectTo: '/info/effemeridi', pathMatch: 'full'},
  {path: 'ondata-caldo-2017.html', redirectTo: 'info/curiosita/ondata-caldo-2017', pathMatch: 'full'},
  {path: '**', component: PageErrorComponent}

];

@NgModule({
  imports: [RouterModule.forRoot(routes, {onSameUrlNavigation: 'ignore', initialNavigation: 'enabledNonBlocking'})],
  exports: [RouterModule]
})

export class AppRoutingModule implements OnInit {


  constructor() {
  }

  ngOnInit() {
  }
}
