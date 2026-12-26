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
          <span class="mc-v27-spinner" aria-hidden="true"></span>
          <span>Connessione alle stazioni Ecowitt...</span>
        }
        <strong>METEO CAMPOLI</strong>
      </div>
    }
    <ng-template #target></ng-template>
  `,
  styles: [`
    :host { display:block;width:100%;min-width:0;container-type:inline-size; --mc-v27-sticker-height:clamp(100px, calc(29cqw + 12px), 480px); }
    .mc-sticker-loader {
      display:flex; flex-direction:column; align-items:center;
      justify-content:center; width:100%; min-height:var(--mc-v27-sticker-height);
      gap:6px; padding:12px; margin:7px 0 10px; box-sizing:border-box;
      background:linear-gradient(140deg,#074b79 0%,#043150 44%,#00162d 100%);
      border:2px solid #37dfff; border-radius:10px; color:white;
      font-family:Arial,Helvetica,sans-serif; text-align:center;
    }
    .mc-v27-spinner { width:20px;height:20px;border:2px solid #ffffff30;border-top-color:#65eaff;border-radius:50%;animation:mcV27Spin .9s linear infinite;flex:none; }
    @keyframes mcV27Spin { to { transform:rotate(360deg); } }
    @media (prefers-reduced-motion:reduce) { .mc-v27-spinner { animation:none; } }
    .mc-sticker-loader button { min-height:44px;color:#102333;background:#e8faff;border-radius:6px; }
    @media (max-width:600px) {
      .mc-sticker-loader {padding:4px;gap:2px;border-width:1px;border-radius:7px;font-size:11px;line-height:1.1;}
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
      // MC V27: bounded near-viewport preload.
      const win = this.host.nativeElement.ownerDocument.defaultView;
      const mobile = win?.matchMedia('(max-width: 1000px), (max-width: 1025px) and (orientation: portrait), (pointer: coarse)').matches ?? false;
      this.observer = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          this.observer?.disconnect();
          void this.load();
        }
      }, { rootMargin: mobile ? '180px 0px' : '250px 0px' });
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
