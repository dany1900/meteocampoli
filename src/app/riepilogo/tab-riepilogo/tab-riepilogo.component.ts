import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { Component, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { UtiliyService } from '../../service/utiliy.service';

@Component({
    selector: 'tab-riepilogo',
    templateUrl: './tab-riepilogo.component.html',
    styleUrls: ['./tab-riepilogo.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabRiepilogoComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  id = 0;
  pathStazioneTreo = '/riepilogo';
  pathStazionePrato = '/riepilogo/stazione-prato';
  pathStazioneCicerone = '/riepilogo/stazione-cicerone';
  pathStazioneSanPancrazio = '/riepilogo/stazione-san-pancrazio';
  paramTab: string;
  pathGlobale: string;
  private routerSubscription: Subscription;

  constructor(private router: Router, public utility: UtiliyService) {
    this.sincronizzaTab(this.utility.currentTabPath(this.router));
  }
  private get configurazioneTab() {
    return [
      {path: this.pathStazioneTreo, titolo: 'Archivio Meteo – Via Treo'},
      {path: this.pathStazionePrato, titolo: 'Archivio Meteo – Loc. Prato'},
      {path: this.pathStazioneCicerone, titolo: 'Archivio Meteo – Cicerone'},
      {path: this.pathStazioneSanPancrazio, titolo: 'Archivio Meteo – San Pancrazio'}
    ];
  }
  ngOnInit(): void {
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(event => {
        this.mcZonelessCdr.markForCheck();
      const percorso = event.urlAfterRedirects.split('?')[0].split('#')[0];
      if (this.configurazioneTab.some(tab => tab.path === percorso)) {
        this.sincronizzaTab(percorso);
      }
    });
  }
  private sincronizzaTab(url: string): void {
    this.paramTab = url.split('?')[0].split('#')[0];
    const indice = this.configurazioneTab.findIndex(tab => tab.path === this.paramTab);
    this.id = indice >= 0 ? indice : 0;
    const tab = this.configurazioneTab[this.id];
    this.pathGlobale = tab.path;
    this.utility.titleMatTab = tab.titolo;
  }
  tabSelectionChanged(event: number): void {
    const tab = this.configurazioneTab[event];
    if (!tab) { return; }
    this.id = event;
    this.paramTab = tab.path;
    this.pathGlobale = tab.path;
    this.utility.titleMatTab = tab.titolo;
    if (this.router.url !== tab.path) { this.router.navigateByUrl(tab.path); }
  }
  tabSelectionTabs(event: number): void { this.tabSelectionChanged(event); }
  ngOnDestroy(): void { if (this.routerSubscription) { this.routerSubscription.unsubscribe(); } }
}
