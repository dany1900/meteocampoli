import {Component, Input, ChangeDetectionStrategy} from '@angular/core';
import {Router} from '@angular/router';
import {UtiliyService} from '../../service/utiliy.service';

@Component({
    selector: 'tab-nord-webcam',
    templateUrl: './tab-nord-webcam.component.html',
    styleUrls: ['./tab-nord-webcam.component.css'],
    styles: [`
    :host {
      display: block;
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
    }
    .mc-nord-nav {
      width: 100%;
      max-width: 100%;
      min-width: 0;
      box-sizing: border-box;
      margin: 0 auto 12px;
      padding: 8px;
      border: 1px solid #648da7;
      border-radius: 8px;
      background: linear-gradient(145deg, #24566f, #173b53);
      container-type: inline-size;
      container-name: mc-nord;
    }
    .mc-nord-grid {
      display: grid;
      grid-template-columns: minmax(0,.78fr) minmax(0,1.07fr) minmax(0,1.16fr) minmax(0,1.34fr) minmax(0,1.14fr) minmax(0,.91fr) minmax(0,.90fr) minmax(0,1fr) minmax(0,.91fr);
      gap: 5px;
      width: 100%;
      min-width: 0;
    }
    :host .mc-nord-nav .mc-nord-link {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      min-width: 0;
      max-width: 100%;
      min-height: 76px;
      padding: 7px 3px 10px;
      margin: 0;
      border: 1px solid #648da7;
      border-radius: 6px;
      background: linear-gradient(145deg,#2c5770,#1d4158);
      color: #e4f3fc !important;
      text-align: center;
      text-decoration: none !important;
      font-family: inherit;
      font-size: clamp(11px,1.85cqi,20px);
      font-weight: 700;
      letter-spacing: 0;
      line-height: 1.15;
      cursor: pointer;
    }
    :host .mc-nord-nav .mc-nord-link span {
      min-width: 0;
      max-width: 100%;
      font: inherit;
      white-space: normal;
      overflow-wrap: anywhere;
    }
    :host .mc-nord-nav .mc-nord-link.mc-nord-attivo {
      background: linear-gradient(145deg,#266580,#1b526c);
      border-color: #54d9ff;
      color: #ecfcff !important;
      box-shadow: inset 0 0 0 2px #123b4f;
    }
    .mc-nord-attivo::after {
      content: '';
      position: absolute;
      bottom: 5px;
      left: 18%;
      right: 18%;
      height: 3px;
      border-radius: 3px;
      background: #54e5ff;
      box-shadow: 0 0 6px #37dfff;
      pointer-events: none;
    }
    :host .mc-nord-nav .mc-nord-link:focus-visible {
      outline: 2px solid #e1fbff;
      outline-offset: -4px;
    }
    @media (hover:hover) {
      :host .mc-nord-nav .mc-nord-link:hover { border-color:#84d5f0; }
    }
    /* Container width, not viewport width: works with nested layouts and CSS zoom. */
    @container mc-nord (max-width: 619px) {
      .mc-nord-grid { display: flex; flex-wrap: wrap; gap: 4px; }
      :host .mc-nord-nav .mc-nord-link {
        flex: 1 1 calc((100% - 16px) / 5);
        min-height: 56px;
        padding: 6px 3px 9px;
        font-size: clamp(11px,2.5cqi,16px);
      }
    }
    @container mc-nord (max-width: 439px) {
      :host .mc-nord-nav .mc-nord-link {
        flex: 1 1 calc((100% - 8px) / 3);
        min-height: 48px;
        font-size: clamp(10px,3.55cqi,15px);
      }
    }
    @container mc-nord (max-width: 225px) {
      :host .mc-nord-nav .mc-nord-link { flex-basis: calc((100% - 4px) / 2); }
    }
    @supports not (container-type: inline-size) {
      .mc-nord-grid { display:flex; flex-wrap:wrap; }
      :host .mc-nord-nav .mc-nord-link { flex:1 1 85px; font-size:13px; }
    }

`],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class TabNordWebcamComponent {

  // MC_REGIONI_NORD_V34
  // MC_NORD_NO_SCROLL_V34_1
  readonly etichette = ['TUTTE', 'V. AOSTA', 'PIEMONTE', 'LOMBARDIA', 'TRENTINO', 'VENETO', 'FRIULI', 'LIGURIA', 'EMILIA'];
  id = 0;
  @Input() path;
  readonly tabs = [
  {
    "path": "/webcam/montagna/tutte-nord",
    "titolo": "Webcam Nord Italia"
  },
  {
    "path": "/webcam/montagna/valle-daosta",
    "titolo": "Webcam Valle d’Aosta"
  },
  {
    "path": "/webcam/montagna/piemonte",
    "titolo": "Webcam Piemonte"
  },
  {
    "path": "/webcam/montagna/lombardia",
    "titolo": "Webcam Lombardia"
  },
  {
    "path": "/webcam/montagna/trentino-alto-adige",
    "titolo": "Webcam Trentino-Alto Adige"
  },
  {
    "path": "/webcam/montagna/veneto",
    "titolo": "Webcam Veneto"
  },
  {
    "path": "/webcam/montagna/friuli-venezia-giulia",
    "titolo": "Webcam Friuli-Venezia Giulia"
  },
  {
    "path": "/webcam/montagna/liguria",
    "titolo": "Webcam Liguria"
  },
  {
    "path": "/webcam/montagna/emilia-romagna",
    "titolo": "Webcam Emilia-Romagna"
  }
];
  constructor(protected router: Router, public utility: UtiliyService) {
    const current = this.utility.currentTabPath(this.router);
    this.id = Math.max(0, this.tabs.findIndex(tab => tab.path === current));
  }

  // Ordinary links remain discoverable and work with keyboard, Ctrl-click and new tabs.
  selezionaRegione(event: MouseEvent, index: number): void {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    this.tabSelectionChanged(index);
  }

  tabSelectionChanged(event: number): void {
    if (event === this.id || !this.tabs[event]) return;
    this.id = event;
    this.utility.titleMatTab = this.tabs[event].titolo;
    this.utility.navigateTab(this.router, this.tabs[event].path);
  }
}
