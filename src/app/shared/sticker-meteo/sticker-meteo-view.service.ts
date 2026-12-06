import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type ModalitaSticker =
  'classica' | 'compatta' | 'confronto';

@Injectable({
  providedIn: 'root'
})
export class StickerMeteoViewService {

  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  private readonly storageKey =
    'meteocampoli-sticker-modalita-v3';

  private readonly modalitaPredefinita: ModalitaSticker =
    'compatta';

  private readonly modalitaSubject =
    new BehaviorSubject<ModalitaSticker>(
      this.leggiPreferenza()
    );

  readonly modalita$ =
    this.modalitaSubject.asObservable();

  get modalita(): ModalitaSticker {

    return this.modalitaSubject.value;

  }

  cambiaModalita(modalita: ModalitaSticker): void {

    if (!this.modalitaValida(modalita)) {
      return;
    }

    if (this.modalitaSubject.value !== modalita) {

      this.modalitaSubject.next(modalita);

    }

    if (!this.mcIsBrowser) { return; }
    try {

      localStorage.setItem(
        this.storageKey,
        modalita
      );

    } catch {
      // Storage non disponibile.
    }

  }

  private modalitaValida(
    valore: unknown
  ): valore is ModalitaSticker {

    return valore === 'classica' ||
      valore === 'compatta' ||
      valore === 'confronto';

  }

  private leggiPreferenza(): ModalitaSticker {
    if (!this.mcIsBrowser) { return this.modalitaPredefinita; }

    try {

      const valore = localStorage.getItem(
        this.storageKey
      );

      if (this.modalitaValida(valore)) {

        return valore;

      }

    } catch {
      // Utilizza la modalità predefinita.
    }

    return this.modalitaPredefinita;

  }

  ripristinaModalitaPredefinita(): void {

    this.cambiaModalita(
      this.modalitaPredefinita
    );

  }

}
