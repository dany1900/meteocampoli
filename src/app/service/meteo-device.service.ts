import { DOCUMENT, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Lightweight phone detection; CSS remains responsible for responsive layout. */
@Injectable({ providedIn: 'root' })
export class MeteoDeviceService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);

  isMobile(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const navigator = this.document.defaultView?.navigator;
    if (!navigator) {
      return false;
    }

    const ua = navigator.userAgent || '';
    // Tablets (including iPadOS desktop-style user agents) are not phones.
    if (/iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua) ||
        (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ||
        (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
      return false;
    }

    return /iPhone|iPod|Windows Phone|IEMobile|BlackBerry|BB10|Opera Mini|Opera Mobi|webOS|Mobile/i.test(ua);
  }
}
