import { Directive, ElementRef, HostListener, OnDestroy, Input } from '@angular/core';

@Directive({
    selector: 'img[mcImageZoom]',
    standalone: false
})
export class ImageZoomDirective implements OnDestroy {
  @Input() mcImageZoom = '';
  private dialog: HTMLDialogElement | null = null;
  private cleanup: (() => void) | null = null;

  constructor(private element: ElementRef<HTMLImageElement>) {}

  @HostListener('click') open(): void {
    if (this.dialog || typeof document === 'undefined') { return; }
    const source = this.element.nativeElement;
    if (!source.naturalWidth || !source.currentSrc) { return; }
    const dialog = document.createElement('dialog');
    if (typeof dialog.showModal !== 'function') { return; }
    dialog.className = 'mc-image-viewer';
    dialog.setAttribute('aria-label', this.mcImageZoom || source.alt || 'Visualizzatore immagine');
    dialog.innerHTML = '<header class="mc-iv-toolbar"><strong class="mc-iv-title"></strong><button type="button" data-action="minus" aria-label="Riduci zoom">−</button><output aria-live="polite">100%</output><button type="button" data-action="plus" aria-label="Aumenta zoom">+</button><button type="button" data-action="reset" aria-label="Ripristina zoom">↺</button><button type="button" data-action="close" aria-label="Chiudi">×</button></header><div class="mc-iv-stage"><img draggable="false"></div><footer>Rotellina o due dita per ingrandire · Trascina per spostarti · ESC per chiudere</footer>';
    const stage = dialog.querySelector('.mc-iv-stage') as HTMLElement;
    const img = dialog.querySelector('img') as HTMLImageElement;
    const output = dialog.querySelector('output') as HTMLOutputElement;
    (dialog.querySelector('.mc-iv-title') as HTMLElement).textContent = this.mcImageZoom || source.alt || 'Immagine';
    img.alt = source.alt;
    img.src = source.currentSrc;
    let scale = 1, x = 0, y = 0;
    const pointers = new Map<number, {x: number; y: number}>();
    const render = () => {
      const maxX = Math.max(0, (img.clientWidth * scale - stage.clientWidth) / 2);
      const maxY = Math.max(0, (img.clientHeight * scale - stage.clientHeight) / 2);
      x = Math.max(-maxX, Math.min(maxX, x));
      y = Math.max(-maxY, Math.min(maxY, y));
      img.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      output.textContent = Math.round(scale * 100) + '%';
      stage.style.cursor = scale > 1 ? 'grab' : 'zoom-in';
    };
    // Adatta il dialog al viewport effettivo, anche con zoom CSS globale.
    const fit = () => {
      const rect = dialog.getBoundingClientRect();
      const effectiveZoom = dialog.offsetWidth > 0 ? rect.width / dialog.offsetWidth : 1;
      if (effectiveZoom > 0) {
        dialog.style.setProperty('width', Math.floor(window.innerWidth * .98 / effectiveZoom) + 'px', 'important');
        dialog.style.setProperty('height', Math.floor(window.innerHeight * .97 / effectiveZoom) + 'px', 'important');
      }
      const w = img.naturalWidth || source.naturalWidth;
      const h = img.naturalHeight || source.naturalHeight;
      if (w && h && stage.clientWidth && stage.clientHeight) {
        const factor = Math.min(stage.clientWidth / w, stage.clientHeight / h);
        img.style.setProperty('--mc-fit-width', Math.floor(w * factor) + 'px');
        img.style.setProperty('--mc-fit-height', Math.floor(h * factor) + 'px');
      }
      render();
    };
    const localPoint = (clientX: number, clientY: number) => {
      const rect = stage.getBoundingClientRect();
      return { x: (clientX - rect.left) * stage.clientWidth / (rect.width || 1),
        y: (clientY - rect.top) * stage.clientHeight / (rect.height || 1) };
    };
    const zoom = (value: number, cx = stage.clientWidth / 2, cy = stage.clientHeight / 2) => {
      const next = Math.max(1, Math.min(5, value));
      const ratio = next / scale;
      x = (cx - stage.clientWidth / 2) * (1 - ratio) + x * ratio;
      y = (cy - stage.clientHeight / 2) * (1 - ratio) + y * ratio;
      scale = next;
      render();
    };
    const distance = () => {
      const p = Array.from(pointers.values());
      return p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
    };
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      const p = localPoint(e.clientX, e.clientY);
      zoom(scale * Math.exp(-e.deltaY * .002), p.x, p.y);
    }, { passive: false });
    stage.addEventListener('pointerdown', e => {
      if (pointers.size >= 2 || (e.pointerType === 'mouse' && e.button !== 0)) { return; }
      pointers.set(e.pointerId, localPoint(e.clientX, e.clientY));
      stage.setPointerCapture(e.pointerId);
    });
    stage.addEventListener('pointermove', e => {
      const old = pointers.get(e.pointerId);
      if (!old) { return; }
      const before = distance();
      pointers.set(e.pointerId, localPoint(e.clientX, e.clientY));
      if (pointers.size === 2 && before > 0) {
        const p = Array.from(pointers.values());
        zoom(scale * distance() / before, (p[0].x + p[1].x) / 2, (p[0].y + p[1].y) / 2);
      } else if (pointers.size === 1 && scale > 1) {
        const p = localPoint(e.clientX, e.clientY);
        x += p.x - old.x; y += p.y - old.y; render();
      }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
      stage.addEventListener(type, e => pointers.delete((e as PointerEvent).pointerId));
    });
    dialog.addEventListener('click', e => {
      const action = (e.target as HTMLElement).closest('button')?.getAttribute('data-action');
      if (action === 'plus') { zoom(scale + .25); }
      if (action === 'minus') { zoom(scale - .25); }
      if (action === 'reset') { scale = 1; x = y = 0; render(); }
      if (action === 'close' || e.target === dialog) { this.close(); }
    });
    dialog.addEventListener('cancel', e => { e.preventDefault(); this.close(); });
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    this.dialog = dialog;
    this.cleanup = () => {
      window.removeEventListener('resize', fit);
      img.removeEventListener('load', fit);
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) { previousFocus.focus({preventScroll: true}); }
    };
    document.body.appendChild(dialog);
    try { dialog.showModal(); } catch { this.close(); return; }
    document.body.style.overflow = 'hidden';
    window.addEventListener('resize', fit);
    img.addEventListener('load', fit);
    fit();
  }

  @HostListener('keydown.enter', ['$event'])
  @HostListener('keydown.space', ['$event'])
  keyboardOpen(event: KeyboardEvent): void { event.preventDefault(); this.open(); }

  private close(): void {
    const dialog = this.dialog;
    this.dialog = null;
    if (dialog) { if (dialog.open) { dialog.close(); } dialog.remove(); }
    if (this.cleanup) { this.cleanup(); this.cleanup = null; }
  }

  ngOnDestroy(): void { this.close(); }
}
