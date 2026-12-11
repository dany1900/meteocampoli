import { NgZone } from '@angular/core';
import { Observable, timer } from 'rxjs';

/** A recurring scheduler must not keep Angular permanently unstable.
 * Deliver each tick inside Angular, preserving existing HTTP callbacks,
 * error handling and change detection. Unsubscribe still cancels the timer.
 */
export function mcPeriodicTimer(zone: NgZone, due: number, period: number): Observable<number> {
  return new Observable<number>(subscriber => {
    const subscription = zone.runOutsideAngular(() => timer(due, period).subscribe({
      next: value => zone.run(() => subscriber.next(value)),
      error: error => zone.run(() => subscriber.error(error)),
      complete: () => zone.run(() => subscriber.complete())
    }));
    return () => zone.runOutsideAngular(() => subscription.unsubscribe());
  });
}

/** Preserve the native interval handle and the caller's existing cleanup. */
export function mcPeriodicInterval(zone: NgZone, callback: () => void, period: number): ReturnType<typeof setInterval> {
  return zone.runOutsideAngular(() => setInterval(() => zone.run(callback), period));
}
