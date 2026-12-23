import {Inject, Injectable, NgZone, PLATFORM_ID} from '@angular/core';
import {isPlatformBrowser} from '@angular/common';
import {Route, Router} from '@angular/router';

/** Warm up code only: no route activation, HTTP meteo requests or SSR work. */
@Injectable({providedIn: 'root'})
export class NavigationWarmupService {
  private readonly browser: boolean;
  private readonly warmed = new Set<Route>();
  private timer = 0;
  private idleTimer = 0;
  private inFlight = false;
  private attempts = 0;
  private candidate = '';
  private stopped = false;
  private idleHandle = 0;
  private hintIdleHandle = 0;

  constructor(private router: Router, private zone: NgZone, @Inject(PLATFORM_ID) platformId: object) {
    this.browser = isPlatformBrowser(platformId);
  }

  private connectionAllowsPrefetch(idle: boolean): boolean {
    if (!this.browser || this.stopped || document.hidden || !navigator.onLine) { return false; }
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
    if (connection?.saveData || (connection?.effectiveType && connection.effectiveType !== '4g')) { return false; }
    // Do not compile speculative bundles on resource-constrained devices.
    const capacity = navigator as Navigator & {deviceMemory?: number};
    if (idle && ((navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
        (typeof capacity.deviceMemory === 'number' && capacity.deviceMemory <= 4))) { return false; }
    // Without a network signal, only explicit hover/focus is used.
    return !idle || connection?.effectiveType === '4g';
  }

  private routeFor(path: string): Route | undefined {
    const clean = path.split(/[?#]/)[0].replace(/^\/+|\/+$/g, '');
    return this.router.config.find(route => !!route.path && (route.loadChildren || route.loadComponent) &&
      (clean === route.path || (route.pathMatch !== 'full' && clean.startsWith(route.path + '/'))));
  }

  hint(path: string): void {
    if (!this.browser || path === this.candidate ||
        window.matchMedia('(hover: none) and (pointer: coarse)').matches) { return; }
    this.cancelHint();
    this.candidate = path;
    this.zone.runOutsideAngular(() => {
      this.timer = window.setTimeout(() => {
        this.timer = 0;
        if (typeof window.requestIdleCallback === 'function') {
          this.hintIdleHandle = window.requestIdleCallback(() => {
            this.hintIdleHandle = 0;
            if (this.candidate === path) this.warm(path, false);
          });
        } else if (this.candidate === path) {
          this.warm(path, false);
        }
      }, 200);
    });
  }

  cancelHint(): void {
    if (!this.browser) { return; }
    if (this.timer) { window.clearTimeout(this.timer); }
    this.timer = 0;
    if (this.hintIdleHandle && typeof window.cancelIdleCallback === 'function') {
      window.cancelIdleCallback(this.hintIdleHandle);
    }
    this.hintIdleHandle = 0;
    this.candidate = '';
  }

  /** A single small shell, well after initial render; never preload all modules. */
  scheduleIdle(): void {
    if (!this.browser || !this.connectionAllowsPrefetch(true) || this.idleTimer || window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(max-width: 1025px) and (orientation: portrait)").matches) { return; }
    this.zone.runOutsideAngular(() => {
      this.idleTimer = window.setTimeout(() => {
        this.idleTimer = 0;
        if (typeof window.requestIdleCallback === 'function') {
          this.idleHandle = window.requestIdleCallback(() => { this.idleHandle = 0; this.warm('/stazioni-meteo/generale', true); });
        } else {
          this.warm('/stazioni-meteo/generale', true);
        }
      }, 20000);
    });
  }

  markVisited(path: string): void {
    const route = this.routeFor(path);
    if (route) { this.warmed.add(route); }
  }

  private warm(path: string, idle: boolean): void {
    if (!this.connectionAllowsPrefetch(idle) || this.inFlight || this.attempts >= 3 || this.router.getCurrentNavigation()) { return; }
    const route = this.routeFor(path);
    if (!route || this.warmed.has(route)) { return; }
    const load = (route.loadChildren || route.loadComponent) as (() => Promise<unknown>) | undefined;
    if (!load) { return; }
    this.inFlight = true;
    this.attempts++;
    // These callbacks in app-routing.module are plain dynamic-import promises.
    // Webpack shares in-flight and resolved imports with normal Router navigation.
    Promise.resolve().then(() => load()).then(() => { this.warmed.add(route); })
      .catch(() => { /* An actual navigation can retry a failed speculative import. */ })
      .finally(() => { this.inFlight = false; });
  }

  cancelIdle(): void {
    if (this.browser && this.idleHandle && typeof window.cancelIdleCallback === 'function') { window.cancelIdleCallback(this.idleHandle); }
    this.idleHandle = 0;
    if (this.browser && this.idleTimer) { window.clearTimeout(this.idleTimer); }
    this.idleTimer = 0;
  }

  destroy(): void {
    this.stopped = true;
    this.cancelHint();
    this.cancelIdle();
  }
}
