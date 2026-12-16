import { MC_MENU_GROUPS } from './menu-data-v51';
import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import {Component, ElementRef, HostListener, OnDestroy, OnInit, ChangeDetectionStrategy} from '@angular/core';
import {NavigationStart, Router} from '@angular/router';
import {Subscription} from 'rxjs';

@Component({
    selector: 'app-menu',
    templateUrl: './menu.component.html',
    styleUrls: ['./menu.component.css'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: false
})
export class MenuComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  readonly menuGroups = MC_MENU_GROUPS;
  openIndex = -1;
  private navigation?: Subscription;
  private mcOutsideListeningV58 = false;

  constructor(private host: ElementRef<HTMLElement>, private router: Router) {}

  ngOnInit(): void {
    this.navigation = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) { this.close(); }
    });
  }

  toggle(index: number): void {
    if (this.openIndex === index) { this.close(); return; }
    this.openIndex = index;
    if (!this.mcOutsideListeningV58) {
      this.host.nativeElement.ownerDocument.addEventListener('click', this.onDocumentClick, true);
      this.mcOutsideListeningV58 = true;
    }
  }

  private mcRemoveOutsideV58(): void {
    if (!this.mcOutsideListeningV58) return;
    this.host.nativeElement.ownerDocument.removeEventListener('click', this.onDocumentClick, true);
    this.mcOutsideListeningV58 = false;
  }

  close(): void {
    this.mcRemoveOutsideV58();
    if (this.openIndex === -1) { return; }
    this.openIndex = -1;
    this.mcZonelessCdr.markForCheck();
  }

  closeOnLink(event: MouseEvent): void {
    const target = event.target as Element | null;
    if (target && typeof target.closest === 'function' && target.closest('a')) { this.close(); }
  }

  onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (next && !this.host.nativeElement.contains(next)) { this.close(); }
  }

  private readonly onDocumentClick = (event: MouseEvent): void => {
    if (this.openIndex === -1) { return; }
    const target = event.target as Node | null;
    if (target && !this.host.nativeElement.contains(target)) { this.close(); }
  };

  @HostListener('keydown.escape', ['$event'])
  onEscape(event: KeyboardEvent): void {
    if (this.openIndex === -1) { return; }
    const trigger = this.host.nativeElement.querySelector<HTMLElement>('.btn-group-vertical.open > .btn-puldown');
    this.close();
    trigger?.focus();
    event.preventDefault();
    event.stopPropagation();
  }

  ngOnDestroy(): void { this.mcRemoveOutsideV58(); this.navigation?.unsubscribe(); }
}
