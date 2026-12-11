import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { Component, ElementRef, OnChanges, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { UtiliyService } from '../../service/utiliy.service';

@Component({
    selector: 'tab-stazioni',
    templateUrl: './tab-stazioni.component.html',
    styleUrls: ['./tab-stazioni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabStazioniComponent implements OnInit, OnChanges, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  id = 0;
  paramTab = '';
  pathGlobale = '';
  pathGenerale = '/stazioni-meteo/generale';
  pathLazio = '/stazioni-meteo/lazio';
  pathAbruzzo = '/stazioni-meteo/abruzzo';
  pathMolise = '/stazioni-meteo/molise';
  pathUmbria = '/stazioni-meteo/umbria';
  pathMarche = '/stazioni-meteo/marche';
  pathToscana = '/stazioni-meteo/toscana';
  pathNordEst = '/stazioni-meteo/nord-est';
  pathNordOvest = '/stazioni-meteo/nord-ovest';
  pathEmiliaRomagna = '/stazioni-meteo/emilia-romagna';
  pathCampania = '/stazioni-meteo/campania';
  pathCalabria = '/stazioni-meteo/calabria';
  pathPuglia = '/stazioni-meteo/puglia';
  pathBasilicata = '/stazioni-meteo/basilicata';
  pathSicilia = '/stazioni-meteo/sicilia';
  pathSardegna = '/stazioni-meteo/sardegna';
  pathReteMeteo = '/stazioni-meteo/rete-meteo';
  isNord = false;

  private routerSubscription: Subscription;

  constructor(
    private router: Router,
    private myElement: ElementRef,
    public utility: UtiliyService
  ) {
    this.sincronizzaTab(this.utility.currentTabPath(this.router));
  }

  private get configurazioneTab(): Array<{ path: string; id: number; titolo: string }> {
    return [
      { path: this.pathGenerale, id: 0, titolo: 'Stazioni Meteo Italia' },
      { path: this.pathLazio, id: 1, titolo: 'Stazioni Meteo Lazio' },
      { path: this.pathAbruzzo, id: 1, titolo: 'Stazioni Meteo Abruzzo' },
      { path: this.pathMolise, id: 1, titolo: 'Stazioni Meteo Molise' },
      { path: this.pathUmbria, id: 1, titolo: 'Stazioni Meteo Umbria' },
      { path: this.pathMarche, id: 1, titolo: 'Stazioni Meteo Marche' },
      { path: this.pathToscana, id: 1, titolo: 'Stazioni Meteo Toscana' },
      { path: this.pathNordEst, id: 2, titolo: 'Stazioni Meteo Nord Est' },
      { path: this.pathNordOvest, id: 2, titolo: 'Stazioni Meteo Nord Ovest' },
      { path: this.pathEmiliaRomagna, id: 2, titolo: 'Stazioni Meteo Emilia Romagna' },
      { path: this.pathCampania, id: 3, titolo: 'Stazioni Meteo Campania' },
      { path: this.pathCalabria, id: 3, titolo: 'Stazioni Meteo Calabria' },
      { path: this.pathPuglia, id: 3, titolo: 'Stazioni Meteo Puglia' },
      { path: this.pathBasilicata, id: 3, titolo: 'Stazioni Meteo Basilicata' },
      { path: this.pathSardegna, id: 4, titolo: 'Stazioni Meteo Sardegna' },
      { path: this.pathSicilia, id: 4, titolo: 'Stazioni Meteo Sicilia' },
      { path: this.pathReteMeteo, id: 5, titolo: 'Mappa Stazioni Meteo Italia' }
    ];
  }

  private pulisciUrl(url: string): string {
    return url.split('?')[0].split('#')[0].replace(/\/+$/, '');
  }

  private sincronizzaTab(url: string): boolean {
    const percorso = this.pulisciUrl(url);
    const tab = this.configurazioneTab.find(t => t.path === percorso);
    if (!tab) { return false; }
    this.id = tab.id;
    this.paramTab = tab.path;
    this.pathGlobale = tab.path;
    this.isNord = tab.id === 2;
    this.utility.titleMatTab = tab.titolo;
    return true;
  }

  ngOnInit(): void {
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe(event => {
        this.mcZonelessCdr.markForCheck();
      this.sincronizzaTab(event.urlAfterRedirects);
    });

    if (!this.sincronizzaTab(this.utility.currentTabPath(this.router))) {
      this.sincronizzaTab(this.pathGenerale);
      this.router.navigateByUrl(this.pathGenerale, { replaceUrl: true });
    }

    // Mantiene lo scroll iniziale, includendo il titolo sopra i tab.
    const el = this.myElement.nativeElement.querySelector('.mc-navigation-panel');
    this.utility.scrollIntoView(el);
  }

  ngOnChanges(): void {}

  tabSelectionChanged(event: number): void {
    const percorsi = [
      this.pathGenerale,
      this.pathLazio,
      this.pathNordEst,
      this.pathCampania,
      this.pathSardegna,
      this.pathReteMeteo
    ];
    const percorso = percorsi[event];
    if (!percorso || event === this.id) { return; }

    // Aggiorna subito il titolo e l'indice, senza attendere la navigazione.
    this.sincronizzaTab(percorso);
    if (this.pulisciUrl(this.router.url) !== percorso) {
      this.router.navigateByUrl(percorso).then(eseguita => {
        if (!eseguita) { this.sincronizzaTab(this.router.url); }
      }).catch(() => this.sincronizzaTab(this.router.url));
    }
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) { this.routerSubscription.unsubscribe(); }
  }
}
