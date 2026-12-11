
import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy
} from '@angular/core';

export interface MeteoPanelProvincia {
  valore?: string;
  codice?: string;
  nome: string;
  numero: number;
}

export interface MeteoPanelRegione {
  nome: string;
  numero?: number;
}

export interface MeteoPanelOpzione {
  valore: string;
  etichetta: string;
}

export interface MeteoPanelConteggio {
  nome: string;
  numero: number;
}

@Component({
  selector: 'app-stazioni-meteo-panel',

  standalone: false,

  templateUrl: './stazioni-meteo-panel.component.html',

  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: [
    './stazioni-meteo-panel.component.css'
  ]
})
export class StazioniMeteoPanelComponent {

  /* =====================================================
     CONFIGURAZIONE FILTRI
     ===================================================== */

  @Input() mostraFiltroProvincia = true;

  @Input() mostraFiltroRegione = false;

  @Input() mostraFiltroRete = false;

  @Input() placeholderRicerca =
    'Nome, comune, provincia o codice';

  @Input() reteFissa = '';

  /* =====================================================
     VALORI FILTRI
     ===================================================== */

  @Input() ricercaStazione = '';

  @Input() provinciaSelezionata = 'Tutte';

  @Input() regioneSelezionata = 'Tutte';

  @Input() reteSelezionata = 'Tutte';

  @Input() soloRecenti = true;

  @Input() sogliaMinuti = 120;

  @Input() ordinamento = 'quota-desc';

  /* =====================================================
     OPZIONI DISPONIBILI

     Province:
     - valore
     - codice

     Regioni:
     - stringhe
     - oggetti con nome e numero
     ===================================================== */

  @Input() provinceDisponibili:
    MeteoPanelProvincia[] = [];

  @Input() regioniDisponibili:
    (string | MeteoPanelRegione)[] = [];

  @Input() retiDisponibili:
    MeteoPanelOpzione[] = [];

  @Input() ordinamenti:
    MeteoPanelOpzione[] = [];

  /* =====================================================
     RIEPILOGO
     ===================================================== */

  @Input() mostraRiepilogo = true;

  @Input() totaleStazioni = 0;

  @Input() totaleRegioni: number | null = null;

  @Input() numeroStazioniFiltrate = 0;

  @Input() numeroRecenti = 0;

  @Input() conteggiRete:
    MeteoPanelConteggio[] = [];

  @Input() testoRiepilogo = '';

  @Input() provinciaTesto = '';

  @Input() regioneTesto = '';

  @Input() ordinamentoTesto = '';

  @Input() aggiornamentoTesto = '';

  @Input() caricamento = false;

  /* =====================================================
     EVENTI VERSO IL COMPONENTE PADRE
     ===================================================== */

  @Output() ricercaChange =
    new EventEmitter<string>();

  @Output() provinciaChange =
    new EventEmitter<string>();

  @Output() regioneChange =
    new EventEmitter<string>();

  @Output() reteChange =
    new EventEmitter<string>();

  @Output() soloRecentiChange =
    new EventEmitter<boolean>();

  @Output() ordinamentoChange =
    new EventEmitter<string>();

  @Output() resetFiltri =
    new EventEmitter<void>();

  @Output() aggiornaDati =
    new EventEmitter<void>();

  /* =====================================================
     ETICHETTA RETE
     ===================================================== */

  get reteTesto(): string {

    if (this.reteFissa) {

      return this.reteFissa;

    }

    if (this.reteSelezionata === 'Tutte') {

      return 'Tutte le reti';

    }

    const rete = this.retiDisponibili.find(
      r => r.valore === this.reteSelezionata
    );

    return rete?.etichetta ||
      this.reteSelezionata;

  }

  /* =====================================================
     ETICHETTA PROVINCIA
     ===================================================== */

  get provinciaVisualizzata(): string {

    if (this.provinciaSelezionata === 'Tutte') {

      return 'Tutte le province';

    }

    if (this.provinciaTesto) {

      return this.provinciaTesto;

    }

    const provincia = this.provinceDisponibili.find(
      p => this.valoreProvincia(p) ===
        this.provinciaSelezionata
    );

    return provincia?.nome ||
      this.provinciaSelezionata;

  }

  /* =====================================================
     ETICHETTA REGIONE
     ===================================================== */

  get regioneVisualizzata(): string {

    if (this.regioneSelezionata === 'Tutte') {

      return 'Tutte le regioni';

    }

    return this.regioneTesto ||
      this.regioneSelezionata;

  }

  /* =====================================================
     NORMALIZZAZIONE PROVINCE
     ===================================================== */

  valoreProvincia(
    provincia: MeteoPanelProvincia
  ): string {

    return provincia.valore ??
      provincia.codice ??
      provincia.nome;

  }

  /* =====================================================
     NORMALIZZAZIONE REGIONI
     ===================================================== */

  valoreRegione(
    regione: string | MeteoPanelRegione
  ): string {

    if (typeof regione === 'string') {

      return regione;

    }

    return regione.nome;

  }

  etichettaRegione(
    regione: string | MeteoPanelRegione
  ): string {

    if (typeof regione === 'string') {

      return regione;

    }

    if (typeof regione.numero === 'number') {

      return regione.nome +
        ' (' + regione.numero + ')';

    }

    return regione.nome;

  }

  /* =====================================================
     TRACK BY - VERSIONE CORRETTA

     Arrow function per mantenere il contesto this
     durante l'esecuzione da parte di Angular.
     ===================================================== */

  readonly trackProvincia = (
    _index: number,
    provincia: MeteoPanelProvincia
  ): string => {

    return this.valoreProvincia(provincia);

  };

  readonly trackRegione = (
    _index: number,
    regione: string | MeteoPanelRegione
  ): string => {

    return this.valoreRegione(regione);

  };

  readonly trackOpzione = (
    _index: number,
    opzione: MeteoPanelOpzione
  ): string => {

    return opzione.valore;

  };

  readonly trackConteggio = (
    _index: number,
    rete: MeteoPanelConteggio
  ): string => {

    return rete.nome;

  };

}
