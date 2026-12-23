
import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy
} from '@angular/core';

import { Observable } from 'rxjs';

import {
  StazioneMeteoSticker
} from '../sticker-meteo.model';

import {
  ModalitaSticker,
  StickerMeteoViewService
} from '../sticker-meteo-view.service';

@Component({
  selector: 'app-sticker-meteo-list',

  standalone: false,

  templateUrl: './sticker-meteo-list.component.html',

  styleUrls: [
    './sticker-meteo-list.component.css'
  ],

  changeDetection: ChangeDetectionStrategy.OnPush
})
export class StickerMeteoListComponent {

  /* =====================================================
     DATI STAZIONI
     ===================================================== */

  @Input() stazioni: StazioneMeteoSticker[] = [];

  @Input() sogliaMinuti = 60;

  @Input() mostraSelettore = true;

  @Input() trackByStazione:
    ((index: number, stazione: StazioneMeteoSticker) => any)
    | null = null;

  /* =====================================================
     PAGINAZIONE CENTRALIZZATA
     ===================================================== */

  @Input() mostraPaginazione = true;

  @Input() totaleStazioni = 0;

  @Input() limiteVisualizzazione = 100;

  @Input() dimensionePagina = 100;

  @Input() mostraConteggioPaginazione = true;

  @Output() mostraAltre =
    new EventEmitter<void>();

  /* =====================================================
     MODALITA GRAFICA CONDIVISA
     ===================================================== */

  readonly modalita$: Observable<ModalitaSticker>;

  constructor(
    private viewService: StickerMeteoViewService
  ) {

    this.modalita$ = this.viewService.modalita$;

  }

  /* =====================================================
     CAMBIO MODALITA
     ===================================================== */

  cambiaModalita(modalita: ModalitaSticker): void {

    this.viewService.cambiaModalita(modalita);

  }

  /* =====================================================
     PAGINAZIONE
     ===================================================== */

  get paginazioneVisibile(): boolean {

    return this.mostraPaginazione &&
      this.totaleStazioni > this.limiteVisualizzazione;

  }

  get numeroStazioniVisualizzate(): number {

    return this.stazioni.length;

  }

  get numeroStazioniRimanenti(): number {

    return Math.max(
      0,
      this.totaleStazioni - this.numeroStazioniVisualizzate
    );

  }

  get numeroProssimeStazioni(): number {

    return Math.min(
      this.dimensionePagina,
      this.numeroStazioniRimanenti
    );

  }

  get percentualeVisualizzazione(): number {

    if (this.totaleStazioni <= 0) {

      return 0;

    }

    return Math.min(
      100,
      Math.round(
        this.numeroStazioniVisualizzate /
        this.totaleStazioni * 100
      )
    );

  }

  caricaAltreStazioni(): void {

    if (!this.paginazioneVisibile) {

      return;

    }

    this.mostraAltre.emit();

  }

  /* =====================================================
     TRACK BY STAZIONE
     ===================================================== */

  trackStazione = (
    index: number,
    stazione: StazioneMeteoSticker
  ): any => {

    if (this.trackByStazione) {

      return this.trackByStazione(
        index,
        stazione
      );

    }

    return stazione;

  };

}
