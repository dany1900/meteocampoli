import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {Component, OnInit, OnDestroy, ChangeDetectionStrategy} from '@angular/core';
import {ActivatedRoute, Router, NavigationEnd} from '@angular/router';
import {Subject} from 'rxjs';
import {filter, takeUntil} from 'rxjs/operators';
import {UtiliyService} from '../../service/utiliy.service';
@Component({
    selector: 'tab-dati', templateUrl: './tab-dati.component.html', styleUrls: ['./tab-dati.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabDatiComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  id = 0;
  readonly paths = ['/dati-attuali', '/dati-attuali/stazione-prato', '/dati-attuali/cicerone', '/dati-attuali/san-pancrazio'];
  readonly titles = ['Via Treo', 'Località Prato', 'Cicerone', 'San Pancrazio'];
  readonly labels = ['VIA TREO', 'LOCALITÀ PRATO', 'CICERONE', 'S. PANCRAZIO'];
  private destroy$ = new Subject<void>();
  constructor(private router: Router, public utility: UtiliyService, private route: ActivatedRoute) {
    const path = '/' + this.route.snapshot.pathFromRoot.flatMap(snapshot => snapshot.url.map(segment => segment.path)).join('/');
    this.impostaIndice(path);
  }
  ngOnInit(): void {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd), takeUntil(this.destroy$)).subscribe(() => { this.mcZonelessCdr.markForCheck(); return this.sincronizza(); });
  }
  private sincronizza(): void {
    const path = this.router.url.split(/[?#]/)[0].replace(/\/$/, '');
    this.impostaIndice(path);
  }
  private impostaIndice(path: string): void {
    const index = this.paths.indexOf(path);
    this.id = index < 0 ? 0 : index;
    this.utility.titleMatTab = 'Stazione Meteo ' + this.titles[this.id] + ' - Monitoraggio Meteo';
  }
  tabSelectionChanged(event: number): void {
    if (this.paths[event] && event !== this.id) this.router.navigateByUrl(this.paths[event]);
  }
  tabSelectionTabs(event: number): void { this.tabSelectionChanged(event); }
  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }
}
