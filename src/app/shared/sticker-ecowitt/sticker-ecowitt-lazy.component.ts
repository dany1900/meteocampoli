import {
  afterNextRender, ChangeDetectionStrategy, Component, ElementRef,
  OnDestroy, ViewChild, ViewContainerRef, inject, signal
} from '@angular/core';

@Component({
  selector: 'app-sticker-ecowitt-lazy',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!ready()) {
      <div class="mc-sticker-loader" role="status" aria-live="polite">
        <strong>Caricamento dati meteo</strong>
        @if (failed()) {
          <span>Impossibile caricare le stazioni.</span>
          <button type="button" (click)="load()">Riprova</button>
        } @else {
          <span>Connessione alle stazioni Ecowitt...</span>
        }
        <strong>METEO CAMPOLI</strong>
      </div>
    }
    <ng-template #target></ng-template>
  `,
  styles: [`
    :host { display:block;width:100%;min-width:0; }
    .mc-sticker-loader {
      display:flex; flex-direction:column; align-items:center;
      justify-content:center; width:100%; min-height:125px;
      gap:6px; padding:12px; margin:6px 0 10px; box-sizing:border-box;
      background:linear-gradient(140deg,#074b79 0%,#043150 44%,#00162d 100%);
      border:2px solid #37dfff; border-radius:10px; color:white;
      font-family:Arial,Helvetica,sans-serif; text-align:center;
    }
    .mc-sticker-loader button { min-height:44px;color:#102333;background:#e8faff;border-radius:6px; }
    @media (max-width:1025px) and (orientation:portrait) {
      .mc-sticker-loader {min-height:100px;padding:8px;gap:4px;border-width:1px;border-radius:7px;}
    }
  `]
})
export class StickerEcowittLazyComponent implements OnDestroy {
  @ViewChild('target', {read: ViewContainerRef, static: true})
  private target!: ViewContainerRef;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly ready = signal(false);
  readonly failed = signal(false);
  private observer?: IntersectionObserver;
  private destroyed = false;
  private loading = false;

  constructor() {
    afterNextRender(() => {
      if (this.destroyed) return;
      if (typeof IntersectionObserver === 'undefined') {
        void this.load();
        return;
      }
      this.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.observer?.disconnect();
          void this.load();
        }
      }, { rootMargin: '150px 0px' });
      this.observer.observe(this.host.nativeElement);
    });
  }

  async load(): Promise<void> {
    if (this.destroyed || this.loading || this.ready()) return;
    this.loading = true;
    this.failed.set(false);
    this.observer?.disconnect();
    try {
      const { StickerEcowittComponent } = await import('./sticker-ecowitt.component');
      if (this.destroyed) return;
      this.target.createComponent(StickerEcowittComponent);
      this.ready.set(true);
    } catch {
      if (!this.destroyed) this.failed.set(true);
    } finally {
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
  }
}
