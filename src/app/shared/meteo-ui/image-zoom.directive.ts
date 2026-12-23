import { CSP_NONCE, Directive, ElementRef, HostListener, OnDestroy, Input, inject, NgZone } from '@angular/core';
import type { ImageZoomViewer } from './image-zoom-viewer';

@Directive({
    selector: 'img[mcImageZoom]',
    standalone: false
})
export class ImageZoomDirective implements OnDestroy {
  @Input() mcImageZoom = '';
  private viewer: ImageZoomViewer | null = null;
  private loading = false;
  private destroyed = false;
  private readonly nonce = inject(CSP_NONCE, {optional: true});
  private readonly zone = inject(NgZone);

  constructor(private readonly element: ElementRef<HTMLImageElement>) {}

  @HostListener('click') open(): void {
    const source = this.element.nativeElement;
    if (this.destroyed || this.loading || typeof document === 'undefined' || !source.naturalWidth || !source.currentSrc) return;
    if (this.viewer) {
      this.viewer.label = this.mcImageZoom;
      this.zone.runOutsideAngular(() => this.viewer?.open());
      return;
    }
    this.loading = true;
    this.zone.runOutsideAngular(() => {
      import('./image-zoom-viewer').then(({ImageZoomViewer}) => {
        if (this.destroyed || !source.isConnected) return;
        this.viewer = new ImageZoomViewer(source, this.mcImageZoom, this.nonce);
        this.viewer.open();
      }).catch(error => {
        this.viewer?.close();
        this.viewer = null;
        console.warn('[Meteo Campoli] Visualizzatore non disponibile; riprovare.', error);
      }).finally(() => { this.loading = false; });
    });
  }

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  keyboardOpen(event: KeyboardEvent): void { event.preventDefault(); this.open(); }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.viewer?.close();
    this.viewer = null;
  }
}
