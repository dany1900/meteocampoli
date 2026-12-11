
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-stazioni-meteo-status',

  standalone: false,

  templateUrl: './stazioni-meteo-status.component.html',

  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./stazioni-meteo-status.component.css']
})
export class StazioniMeteoStatusComponent {

  /* =====================================================
     STATO DELLE STAZIONI
     ===================================================== */

  @Input() errore: string | null = '';

  @Input() cacheObsoleta = false;

  @Input() locale = false;

  @Input() caricamento = false;

  @Input() rispostaRicevuta = false;

  @Input() numeroStazioni = 0;

  /* =====================================================
     FILTRO TEMPORALE
     ===================================================== */

  @Input() soloRecenti = false;

  @Input() sogliaMinuti = 180;

  @Input() mostraAvvisoFiltroTemporale = true;

  @Input() mostraAvvisoRilieviDatati = true;

  /* =====================================================
     CONFIGURAZIONE VISIBILITA
     ===================================================== */

  @Input() mostraErrore = true;

  @Input() mostraCacheObsoleta = true;

  @Input() mostraLocale = true;

  @Input() mostraNessunRisultato = true;

  /* =====================================================
     TITOLI
     ===================================================== */

  @Input() titoloCache = 'Cache precedente';

  @Input() titoloLocale = 'Modalità locale';

  @Input() titoloFiltroTemporale = 'Filtro temporale attivo';

  @Input() titoloRilieviDatati =
    'Possibili rilevazioni non aggiornate';

  /* =====================================================
     MESSAGGI
     ===================================================== */

  @Input() messaggioCache =
    'Dati salvati in precedenza. Controlla l’orario del rilievo.';

  @Input() messaggioLocale =
    'Snapshot di test: i dati potrebbero non essere in tempo reale.';

  @Input() messaggioNessunRisultato =
    'Nessuna stazione corrisponde ai filtri selezionati.';

  @Input() messaggioFiltroTemporale =
    'Alcune stazioni potrebbero non comparire a causa del filtro temporale.';

  @Input() messaggioRilieviDatati =
    'Sono incluse stazioni con rilevazioni datate. ' +
    'Controlla l’orario riportato sugli sticker.';

  /* =====================================================
     VISIBILITA ERRORI
     ===================================================== */

  get visualizzaErrore(): boolean {

    return this.mostraErrore &&
      !!this.errore;

  }

  /* =====================================================
     CACHE

     Il flag rimane disponibile per compatibilita
     con gli HTML regionali.

     Non viene piu mostrato un avviso separato.
     ===================================================== */

  get visualizzaCache(): boolean {

    return false;

  }

  /* =====================================================
     MODALITA LOCALE
     ===================================================== */

  get visualizzaLocale(): boolean {

    return this.mostraLocale &&
      this.locale;

  }

  /* =====================================================
     FILTRO TEMPORALE ATTIVO
     ===================================================== */

  get visualizzaFiltroTemporale(): boolean {

    return this.mostraAvvisoFiltroTemporale &&
      this.soloRecenti;

  }

  /* =====================================================
     FILTRO TEMPORALE DISATTIVATO

     Avvisa della possibile presenza di dati datati,
     indipendentemente dallo stato della cache.
     ===================================================== */

  get visualizzaRilieviDatati(): boolean {

    return this.mostraAvvisoRilieviDatati &&
      !this.soloRecenti &&
      this.rispostaRicevuta &&
      !this.caricamento &&
      !this.errore &&
      this.numeroStazioni > 0;

  }

  /* =====================================================
     NESSUN RISULTATO
     ===================================================== */

  get visualizzaNessunRisultato(): boolean {

    return this.mostraNessunRisultato &&
      this.rispostaRicevuta &&
      !this.caricamento &&
      !this.errore &&
      this.numeroStazioni === 0;

  }

}
