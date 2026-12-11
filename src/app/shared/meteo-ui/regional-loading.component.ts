import {Component, EventEmitter, Input, Output, ChangeDetectionStrategy} from '@angular/core';


@Component({
    selector: 'mc-regional-loading',
    imports: [],
    template: `
    <div class="mc-region-loading" role="status" aria-live="polite">
      @if (!failed) {
        <span>Caricamento della pagina meteo…</span>
      }
      @if (failed) {
        <span>Impossibile caricare questa sezione. Riprova oppure aggiorna la pagina.</span>
        <button type="button" (click)="retry.emit()">Riprova</button>
      }
    </div>
    `,
    changeDetection: ChangeDetectionStrategy.Eager,
    styles: [`
    :host { display: block; }
    .mc-region-loading { padding: 18px 12px; margin: 8px 0; text-align: center; color: inherit; font-weight: 700; }
    button { display: inline-block; margin: 8px; padding: 6px 12px; color: #174967; background: #e6f4fb; border: 1px solid #78b9d8; border-radius: 6px; cursor: pointer; }
  `]
})
export class RegionalLoadingComponent {
  @Input() failed = false;
  @Output() retry = new EventEmitter<void>();
}
