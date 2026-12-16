import {
  Component, OnInit, OnDestroy, Inject, PLATFORM_ID, DOCUMENT,
  ChangeDetectionStrategy, ChangeDetectorRef, NgZone
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'mc-back-to-top',
  templateUrl: './back-to-top.component.html',
  styleUrls: ['./back-to-top.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class BackToTopComponent implements OnInit, OnDestroy {
  visibile = false;
  private readonly isBrowser: boolean;
  private browserWindow: Window | null = null;
  private readonly onScroll = (): void => this.controllaScroll();

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject(DOCUMENT) private document: Document,
    private zone: NgZone,
    private cdr: ChangeDetectorRef
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;
    this.browserWindow = this.document.defaultView;
    if (!this.browserWindow) return;
    this.zone.runOutsideAngular(() => {
      this.browserWindow?.addEventListener('scroll', this.onScroll, {passive: true});
      this.controllaScroll();
    });
  }

  controllaScroll(): void {
    if (!this.browserWindow) return;
    const next = this.browserWindow.scrollY > 350;
    if (next === this.visibile) return;
    this.zone.run(() => {
      this.visibile = next;
      this.cdr.markForCheck();
    });
  }

  tornaSu(): void {
    if (!this.browserWindow) return;
    const movimentoRidotto = this.browserWindow.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.browserWindow.scrollTo({top: 0, behavior: movimentoRidotto ? 'auto' : 'smooth'});
  }

  ngOnDestroy(): void {
    this.browserWindow?.removeEventListener('scroll', this.onScroll);
  }
}
