import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {Component, ElementRef, HostListener, OnDestroy, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {NavigationStart, Router} from '@angular/router';
import {Subscription} from 'rxjs';

@Component({
    selector: 'app-menu',
    templateUrl: './menu.component.html',
    styleUrls: ['./menu.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MenuComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  openIndex = -1;
  private navigation?: Subscription;

  constructor(private host: ElementRef<HTMLElement>, private router: Router) {}

  ngOnInit(): void {
    this.navigation = this.router.events.subscribe(event => {
        this.mcZonelessCdr.markForCheck();
      if (event instanceof NavigationStart) { this.close(); }
    });
  }

  toggle(index: number): void {
    this.openIndex = this.openIndex === index ? -1 : index;
  }

  close(): void { this.openIndex = -1; }

  closeOnLink(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target && typeof target.closest === 'function' && target.closest('a')) { this.close(); }
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) { this.close(); }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (this.openIndex === -1) { return; }
    const target = event.target as Node | null;
    if (target && !this.host.nativeElement.contains(target)) { this.close(); }
  }

  @HostListener('keydown.escape', ['$event'])
  onEscape(event: KeyboardEvent): void {
    if (this.openIndex === -1) { return; }
    const trigger = this.host.nativeElement.querySelector<HTMLElement>('.btn-group-vertical.open > .btn-puldown');
    this.close();
    trigger?.focus();
    event.preventDefault();
    event.stopPropagation();
  }

  ngOnDestroy(): void { this.navigation?.unsubscribe(); }
}
