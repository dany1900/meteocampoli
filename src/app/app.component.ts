import { scrollToHeading, cancelHeadingScroll } from './service/navigation-scroll';

import {
  Component,
  Inject,
  OnInit,
  OnDestroy,
  NgZone,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ApplicationRef,
  ChangeDetectorRef,
  inject,
  isDevMode
} from '@angular/core';

import {
  isPlatformBrowser,
  ViewportScroller
} from '@angular/common';

import {Router, NavigationStart, NavigationEnd, NavigationCancel, NavigationError, RouteConfigLoadStart, RouteConfigLoadEnd, Route} from '@angular/router';
import {Subscription, filter, take} from 'rxjs';
import {SEOService} from './service/seoservice.service';
import {UtiliyService} from './service/utiliy.service';
import {NavigationWarmupService} from './service/navigation-warmup.service';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class AppComponent implements OnInit, OnDestroy {

  private stopTitleFit?: () => void;
  private navSub?: Subscription;

  private installTitleFit(): void {
    this.zone.runOutsideAngular(() => {
      const media = window.matchMedia('(max-width: 600px)');
      const saved = new Map<HTMLElement, Array<[string, string, string]>>();
      const props = ['font-size', 'white-space', 'overflow-wrap', 'word-break'];
      let frame = 0;
      const selector = '.header-macro-section, .title-micro-section, h2.mc-content-title, h3.mc-content-title, h2.mc-section-title, h3.mc-section-title, h2.mc-panel-title, h3.mc-panel-title, .mc-sat-card-title, .mc-fc-group-title, .mc-models-section-title';
      const measured = new WeakMap<HTMLElement, {width: number; text: string}>();
      const restore = (el: HTMLElement) => {
        for (const [name, value, priority] of saved.get(el) || []) {
          if (value) el.style.setProperty(name, value, priority); else el.style.removeProperty(name);
        }
        saved.delete(el);
        measured.delete(el);
      };
      const fit = () => {
        frame = 0;
        for (const el of saved.keys()) if (!media.matches || !el.isConnected) restore(el);
        if (!media.matches) return;
        for (const el of document.querySelectorAll<HTMLElement>(selector)) {
          const width = el.clientWidth;
          const text = el.textContent || '';
          if (!width || !text.trim()) continue;
          const previous = measured.get(el);
          if (previous?.width === width && previous.text === text) continue;
          // Measure the original typography on each resize, not the previous fitted size.
          if (saved.has(el)) restore(el);
          const originalSize = parseFloat(getComputedStyle(el).fontSize);
          if (!Number.isFinite(originalSize) || originalSize <= 0) continue;
          saved.set(el, props.map(name => [name, el.style.getPropertyValue(name), el.style.getPropertyPriority(name)]));
          el.style.setProperty('white-space', 'nowrap', 'important');
          el.style.setProperty('overflow-wrap', 'normal', 'important');
          el.style.setProperty('word-break', 'normal', 'important');
          measured.set(el, {width: el.clientWidth, text});
          if (el.scrollWidth <= el.clientWidth) continue;
          let lo = 1, hi = originalSize;
          while (hi - lo > 0.25) {
            const mid = (lo + hi) / 2;
            el.style.setProperty('font-size', `${mid}px`, 'important');
            if (el.scrollWidth <= el.clientWidth) lo = mid; else hi = mid;
          }
          el.style.setProperty('font-size', `${lo}px`, 'important');
        }
      };
      const schedule = () => { if (!frame) frame = window.requestAnimationFrame(fit); };
      const relevant = (node: Node): boolean => {
        const el = node instanceof Element ? node : node.parentElement;
        return !!el && (!!el.closest(selector) || !!el.querySelector(selector));
      };
      const observer = new MutationObserver(records => {
        if (!media.matches) return;
        if (records.some(record => {
          const el = record.target instanceof Element ? record.target : record.target.parentElement;
          return !!el?.closest(selector) || Array.from(record.addedNodes).some(relevant) || Array.from(record.removedNodes).some(relevant);
        })) schedule();
      });
      const invalidate = () => {
        for (const el of saved.keys()) measured.delete(el);
        schedule();
      };
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
      window.addEventListener('resize', invalidate);
      document.fonts?.addEventListener('loadingdone', invalidate);
      schedule();
      this.stopTitleFit = () => {
        observer.disconnect(); window.removeEventListener('resize', invalidate);
        document.fonts?.removeEventListener('loadingdone', invalidate);
        if (frame) window.cancelAnimationFrame(frame);
        for (const el of saved.keys()) restore(el);
      };
    });
  }

  private stabilitySub?: Subscription;
  private adPlacementSub?: Subscription;
  private adPlacementTimer?: number;
  private readonly mcAppRef = inject(ApplicationRef);
  private readonly mcCdr = inject(ChangeDetectorRef);
  private frame = 0;
  private lastId = 0;
  private restoreId: number | null = null;
  private readonly positions = new Map<number, [number, number]>();
  private lastPath = '';
  private oldRestoration: ScrollRestoration = 'auto';
  private navigating = false;
  private pendingScroll = false;
  private pendingUserIntent = false;
  private initialNavigationCompleted = false;
  private progressTimer = 0;
  private activeNavigationId = 0;
  private navStartedAt = 0;
  private navTarget = '';
  private scrollRetries = 0;
  private debugNavigation = false;
  private destroyed = false;
  private readonly routeLoadTimes = new Map<Route, number>();

  private readonly onMenuHint = (event: Event): void => {
    if ('pointerType' in event && (event as PointerEvent).pointerType !== 'mouse') { return; }
    const target = event.target as Element | null;
    const link = target?.closest?.('app-menu a[href], .mc-station-nav a[href]') as HTMLAnchorElement | null;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) { return; }
    if (event.type === 'focusin' && !link.matches(':focus-visible')) { return; }
    // pointerover bubbles from children; only hint when entering the link.
    const from = (event as MouseEvent).relatedTarget;
    if (event.type === 'pointerover' && from instanceof Node && link.contains(from)) return;
    if (link.origin === window.location.origin && !link.hash && this.normalizePath(link.pathname) !== this.lastPath) {
      this.warmup.hint(link.pathname);
    }
  };

  private readonly onMenuLeave = (event: MouseEvent | FocusEvent): void => {
    const from = (event.target as Element | null)?.closest?.('app-menu a[href], .mc-station-nav a[href]');
    if (!from) { return; }
    const to = event.relatedTarget as Node | null;
    if (!(to instanceof Node) || !from.contains(to)) { this.warmup.cancelHint(); }
  };

  // Capture before the Material tab / RouterLink changes route. A genuine
  // click remains pending across nested or same-URL Angular navigations.
  private readonly onNavigationClick = (event: MouseEvent): void => {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    const target = event.target as Element | null;
    if (!target?.closest) { return; }
    if (target.closest('[role="tab"], .mc-station-nav a[href]')) {
      this.requestUserNavigation();
      return;
    }
    const link = target.closest('a[href]') as HTMLAnchorElement | null;
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) { return; }
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) { return; }
    if (link.origin !== window.location.origin || link.hash) { return; }
    const mapRoute = /^\/mappa-meteo(?:\/|$)/.test(link.pathname);
    const explore = mapRoute && (link.matches('.mc-ob-cta, .ob345-feature, .mc-ob-feature') ||
      /esplora/i.test(link.getAttribute('aria-label') || '') || /esplora/i.test(link.textContent || ''));
    if (explore) {
      // The portal banners are ordinary href links. Keep their crawlable URLs
      // but navigate in Angular so title alignment works also on same URL.
      event.preventDefault();
      event.stopPropagation();
      this.requestUserNavigation();
      this.zone.run(() => {
        void this.router.navigateByUrl(link.pathname + link.search).catch(error =>
          console.warn('[Meteo Campoli] Navigazione mappa', error));
      });
      return;
    }
    if ((link.closest('app-menu') || mapRoute) &&
        /^\/(dati-attuali|riepilogo|stazioni-meteo|previsioni|satellite|webcam|terremoti|info|cumulus-site|mappa-meteo)(\/|$)/.test(link.pathname)) {
      this.requestUserNavigation();
    }
  };

  private readonly onTabKeydown = (event: KeyboardEvent): void => {
    const target = event.target as Element | null;
    if (event.isTrusted && !event.repeat && !event.defaultPrevented &&
        !event.ctrlKey && !event.metaKey && !event.altKey &&
        (event.key === 'Enter' || event.key === ' ') && target?.closest?.('[role="tab"]')) {
      this.requestUserNavigation();
    }
  };

  data: any;

  isMobile = false;
  adsPlacementReady = false;

  constructor(
    private seo: SEOService,
    private router: Router,
    private zone: NgZone,
    private scroll: ViewportScroller,
    public utilityService: UtiliyService,
    private warmup: NavigationWarmupService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
  }

  ngOnInit(): void {
    this.seo.initialize();
    if (!isPlatformBrowser(this.platformId)) { return; }
    this.installTitleFit();
    // Development-only check before enabling hydration in the next phase.
    if (isDevMode()) {
      this.stabilitySub = this.mcAppRef.isStable.pipe(
        filter(stable => stable), take(1)
      ).subscribe(() => console.info('[Meteo Campoli] ApplicationRef.isStable = true'));
    }

    try { this.debugNavigation = sessionStorage.getItem('mc-nav-debug') === '1'; } catch { /* optional diagnostics */ }
    this.oldRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    this.lastPath = this.normalizePath(this.router.url);
    this.initialNavigationCompleted = this.router.navigated && !this.router.getCurrentNavigation();
    this.lastId = this.initialNavigationCompleted ? (window.history.state?.navigationId || 0) : 0;
    // Both positions exist in SSR HTML; CSS reserves only the visible slot.
    // Enable exactly one advertising slot after the first stable browser render.
    this.adPlacementSub = this.mcAppRef.isStable.pipe(
      filter(stable => stable), take(1)
    ).subscribe(() => {
      this.zone.runOutsideAngular(() => {
        this.adPlacementTimer = window.setTimeout(() => {
          if (this.destroyed) { return; }
          this.zone.run(() => {
            this.isMobile = window.matchMedia('(max-width: 767px), (hover: none) and (pointer: coarse)').matches;
            this.adsPlacementReady = true;
            this.mcCdr.markForCheck();
          });
        }, 3000);
      });
    });

    this.navSub = this.router.events.subscribe(event => {
      if (event instanceof RouteConfigLoadStart) {
        if (this.debugNavigation) { this.routeLoadTimes.set(event.route, performance.now()); }
      } else if (event instanceof RouteConfigLoadEnd) {
        if (this.debugNavigation) {
          const start = this.routeLoadTimes.get(event.route);
          if (start !== undefined) {
            console.debug('[Meteo Campoli lazy route]', event.route.path, Math.round(performance.now() - start) + ' ms');
            this.routeLoadTimes.delete(event.route);
          }
        }
      } else if (event instanceof NavigationStart) {
        cancelHeadingScroll();
        this.navigating = true;
        this.warmup.cancelHint();
        this.warmup.cancelIdle();
        this.activeNavigationId = event.id;
        this.navStartedAt = performance.now();
        this.navTarget = event.url;
        this.startProgress();
        this.cancelScheduledScroll();
        if (this.lastId) {
          this.positions.set(this.lastId, this.scroll.getScrollPosition());
          if (this.positions.size > 100) {
            const first = this.positions.keys().next();
            if (!first.done) { this.positions.delete(first.value); }
          }
        }
        if (event.navigationTrigger === 'popstate') {
          this.restoreId = event.restoredState?.navigationId ?? null;
          this.pendingUserIntent = false;
          this.pendingScroll = false;
          this.utilityService.setEcowittNavigationPath('');
        } else if (this.normalizePath(event.url) !== this.lastPath) {
          this.utilityService.setEcowittNavigationPath('');
        }
      } else if (event instanceof NavigationEnd) {
        this.navigating = false;
        this.stopProgress();
        this.logNavigation('end', event.id);
        this.warmup.markVisited(event.urlAfterRedirects);
        if (!this.initialNavigationCompleted) { this.warmup.scheduleIdle(); }
        const path = this.normalizePath(event.urlAfterRedirects);
        const firstNavigation = !this.initialNavigationCompleted;
        const changed = path !== this.lastPath;
        this.initialNavigationCompleted = true;
        this.lastId = event.id;
        this.lastPath = path;
        if (event.urlAfterRedirects.includes('#') && this.restoreId === null) {
          this.pendingScroll = false;
          this.pendingUserIntent = false;
          return;
        }
        // Preserve the click origin; programmatic navigation defaults to the title.
        // Other direct URLs retain their initial position.
        if ((!firstNavigation && changed) || (firstNavigation && path.startsWith('/webcam/'))) {
          this.scrollRetries = 0;
          this.pendingScroll = true;
        }
        this.scheduleScroll();
      } else if (event instanceof NavigationCancel) {
        if (event.id !== this.activeNavigationId) { return; }
        this.navigating = false;
        this.stopProgress();
        this.logNavigation('cancel', event.id);
        // Redirect / nested navigation can immediately start a new navigation.
        // Retain the request until the final successful NavigationEnd.
        this.scheduleScroll();
      } else if (event instanceof NavigationError) {
        if (event.id !== this.activeNavigationId) { return; }
        this.navigating = false;
        this.stopProgress();
        this.logNavigation('error', event.id);
        this.pendingScroll = false;
        this.pendingUserIntent = false;
        this.restoreId = null;
        this.cancelScheduledScroll();
      }
    });

    this.zone.runOutsideAngular(() => {
      document.addEventListener('click', this.onNavigationClick, true);
      document.addEventListener('keydown', this.onTabKeydown, true);
      // Touch-only devices never speculate on hover. Avoid document-wide
      // pointer/focus work where these hints cannot be used.
      if (!window.matchMedia('(hover: none) and (pointer: coarse)').matches) {
        document.addEventListener('pointerover', this.onMenuHint, true);
        document.addEventListener('pointerout', this.onMenuLeave, true);
        document.addEventListener('focusin', this.onMenuHint, true);
        document.addEventListener('focusout', this.onMenuLeave, true);
      }
    });

    if (this.initialNavigationCompleted) {
      this.warmup.markVisited(this.lastPath);
      this.warmup.scheduleIdle();
    }
    if (this.initialNavigationCompleted && this.lastPath.startsWith('/webcam/') && !this.router.url.includes('#')) {
      this.pendingScroll = true;
      this.scheduleScroll();
    }
  }

  private normalizePath(url: string): string {
    return url.split(/[?#]/)[0].replace(/\/$/, '') || '/';
  }

  private requestUserNavigation(): void {
    cancelHeadingScroll();
    this.restoreId = null;
    this.pendingScroll = true;
    this.pendingUserIntent = true;
    this.scrollRetries = 0;
    // Also covers clicking the tab or menu item already selected.
    this.scheduleScroll();
  }

  private cancelScheduledScroll(): void {
    if (this.frame) { cancelAnimationFrame(this.frame); this.frame = 0; }
  }

  private scheduleScroll(): void {
    if (this.navigating || (!this.pendingScroll && this.restoreId === null)) { return; }
    this.zone.runOutsideAngular(() => {
      this.cancelScheduledScroll();
      // Wait until lazy route and Material tab views have been rendered.
      this.frame = requestAnimationFrame(() => {
        this.frame = requestAnimationFrame(() => {
          this.frame = 0;
          if (this.navigating) { return; }
          if (this.router.getCurrentNavigation()) { this.scheduleScroll(); return; }
          if (this.restoreId !== null) {
            const position = this.positions.get(this.restoreId) || [0, 0];
            this.restoreId = null;
            this.pendingScroll = false;
            this.pendingUserIntent = false;
            cancelHeadingScroll();
            this.scroll.scrollToPosition(position);
            return;
          }
          if (!this.pendingScroll) { return; }
          const userIntent = this.pendingUserIntent;
          this.pendingScroll = false;
          this.pendingUserIntent = false;
          if (userIntent) {
            const path = this.normalizePath(this.router.url);
            // Replay only to the station that actually won the navigation.
            if (path === '/dati-attuali' || path === '/dati-attuali/stazione-prato') {
              this.utilityService.setEcowittNavigationPath(path);
            }
          }
          const destination = this.findRouteTitle();
          if (destination) {
            if (this.debugNavigation) {
              console.debug('[Meteo Campoli scroll]', 'title', destination.id || destination.className);
            }
              scrollToHeading(destination, false);
          } else if (++this.scrollRetries <= 60) {
            // Some lazy views are attached one or more frames after NavigationEnd.
            this.pendingScroll = true;
            this.pendingUserIntent = userIntent;
            this.scheduleScroll();
          } else {
              scrollToHeading(document.getElementById('mc-route-start'), false);
          }

        });
      });
    });
  }

  private findRouteTitle(): HTMLElement | undefined {
    const anchor = document.getElementById('mc-route-start');
    const content = document.getElementById('main-content');
    if (!anchor || !content) { return undefined; }
    const geoHeadings = /^\/mappa-meteo(?:\/|$)/.test(this.normalizePath(this.router.url))
      ? Array.from(content.querySelectorAll<HTMLElement>('mc-geoexplorer h1')) : [];
    const headings = [...geoHeadings, ...Array.from(content.querySelectorAll<HTMLElement>('.header-macro-section, h1, .mc-seo-h1'))];
    for (let i = 0; i < headings.length; i++) {
      const heading = headings[i];
      if ((anchor.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 &&
          !!heading.textContent?.trim() && heading.getClientRects().length > 0 && !heading.closest('[aria-hidden="true"], [inert], [hidden]') && getComputedStyle(heading).visibility === 'visible') return heading;
    }
    return undefined;
  }

  private startProgress(): void {
    this.stopProgress();
    if (!this.initialNavigationCompleted) { return; }
    this.zone.runOutsideAngular(() => {
      this.progressTimer = window.setTimeout(() => {
        if (this.navigating && !this.destroyed) {
          document.getElementById('mc-nav-progress')?.classList.add('mc-nav-progress--active');
        }
      }, 80);
    });
  }

  private stopProgress(): void {
    if (this.progressTimer) { window.clearTimeout(this.progressTimer); this.progressTimer = 0; }
    document.getElementById('mc-nav-progress')?.classList.remove('mc-nav-progress--active');
  }

  private logNavigation(status: string, id: number): void {
    if (this.debugNavigation && this.activeNavigationId === id) {
      console.debug('[Meteo Campoli navigazione]', status, this.navTarget, Math.round(performance.now() - this.navStartedAt) + ' ms');
    }
  }

  ngOnDestroy(): void {
    this.stopTitleFit?.();
    this.destroyed = true;
    this.navSub?.unsubscribe();
    this.stabilitySub?.unsubscribe();
    this.adPlacementSub?.unsubscribe();
    if (isPlatformBrowser(this.platformId)) {
      if (this.adPlacementTimer !== undefined) { window.clearTimeout(this.adPlacementTimer); }
      document.removeEventListener('click', this.onNavigationClick, true);
      document.removeEventListener('keydown', this.onTabKeydown, true);
      document.removeEventListener('pointerover', this.onMenuHint, true);
      document.removeEventListener('pointerout', this.onMenuLeave, true);
      document.removeEventListener('focusin', this.onMenuHint, true);
      document.removeEventListener('focusout', this.onMenuLeave, true);
      cancelHeadingScroll();
      this.stopProgress();
      this.warmup.destroy();
      this.cancelScheduledScroll();
      window.history.scrollRestoration = this.oldRestoration;
    }
  }
}
