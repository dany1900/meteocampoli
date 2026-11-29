import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { StazioneMeteoSticker } from './sticker-meteo.model';
import { METEONETWORK_STAZIONI } from './meteonetwork-stazioni.mapping';

@Component({
  selector: 'app-sticker-meteo',
  templateUrl: './sticker-meteo.component.html',
  styleUrls: ['./sticker-meteo.component.css']
})
export class StickerMeteoComponent implements OnChanges {
  @Input() stazione: StazioneMeteoSticker | null = null;
  @Input() sogliaMinuti = 60;

  recente = false;

  ngOnChanges(_changes: SimpleChanges): void {
    const s = this.stazione;
    if (!s) { this.recente = false; return; }
    if (typeof s.recente === 'boolean') { this.recente = s.recente; return; }
    const t = s.rilevazione ? Date.parse(s.rilevazione) : NaN;
    const minuti = (Date.now() - t) / 60000;
    this.recente = Number.isFinite(minuti) && minuti >= -5 && minuti <= this.sogliaMinuti;
  }

  datoPresente(valore: number | null | undefined): boolean {
    return typeof valore === 'number' && Number.isFinite(valore);
  }

  numero(valore: number | null | undefined, unita: string, decimali = 1): string {
    if (valore == null || !Number.isFinite(valore)) { return 'N/D'; }
    return valore.toLocaleString('it-IT', {
      minimumFractionDigits: decimali, maximumFractionDigits: decimali
    }) + ' ' + unita;
  }

  temperatura(valore: number | null | undefined): string {
    if (valore == null || !Number.isFinite(valore)) { return 'N/D'; }
    return (valore > 0 ? '+' : '') + this.numero(valore, '°C', 1);
  }

  centimetri(valore: number | null | undefined): string {
    if (valore == null || !Number.isFinite(valore)) { return 'N/D'; }
    return String(valore).replace('.', ',') + ' cm';
  }

  dataTesto(s: StazioneMeteoSticker): string {
    if (!s.rilevazione) { return s.rilevazioneTesto || 'N/D'; }
    const t = Date.parse(s.rilevazione);
    if (!Number.isFinite(t)) { return s.rilevazioneTesto || 'N/D'; }
    return new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(t);
  }

  /** Etichetta della fonte per dataset regionali. */
  fonteMeteo(s: StazioneMeteoSticker): string {
    const dati = s as StazioneMeteoSticker & { rete?: string };
    const rete = String(dati.rete || '').trim().toLowerCase();
    if (rete === 'dpcn' || rete.startsWith('dpcn-')) return 'Protezione Civile';
    const fonte = String(s.fonte || '').trim();
    if (/^italiameteo\s+(lazio|umbria|marche|molise|campania)$/i.test(fonte) ||
      /^protezione civile\b/i.test(fonte)) return 'Protezione Civile';
    return fonte || 'N/D';
  }

  /** Identifica la stazione MeteoNetwork tramite codice stabile. */
  private infoMeteoNetwork(s: StazioneMeteoSticker): readonly [string, string] | null {
    const dati = s as StazioneMeteoSticker & {
      rete?: string;
      codiceStazione?: string;
    };
    // Non applicare la mappatura a stazioni appartenenti ad altre reti.
    if (dati.rete && dati.rete.toLowerCase() !== 'mnw') { return null; }
    if (!dati.rete && (s.fonte || '').toLowerCase() !== 'meteonetwork') { return null; }
    const codice = (dati.codiceStazione || s.nome || '').trim().toLowerCase();
    return METEONETWORK_STAZIONI[codice] || null;
  }

  /** Elimina provincia/quota dal titolo per le altre reti. */
  private nomeSenzaQuota(s: StazioneMeteoSticker): string {
    return (s.nome || '').trim()
      .replace(/\s+\d{1,4}\s*m(?:\s*s\.?l\.?m\.?)?\s*$/i, '')
      .replace(/\s*\([A-Z]{2}\)\s*$/i, '')
      .trim();
  }

  nomeMeteo(s: StazioneMeteoSticker): string {
    const mnw = this.infoMeteoNetwork(s);
    if (mnw) {
      const postazione = mnw[0].trim();
      const comune = mnw[1].trim();
      // Sigle troppo generiche (es. "MC") non sono un titolo descrittivo.
      if (postazione && postazione.length > 2 && !/^[A-Z]{2,3}$/.test(postazione)) {
        return postazione;
      }
      return comune || postazione || s.nome;
    }
    const nome = this.nomeSenzaQuota(s);
    return nome.split(/\s+[-–—]\s+/)[0] || s.comune || s.nome;
  }

  localitaMeteo(s: StazioneMeteoSticker): string {
    const mnw = this.infoMeteoNetwork(s);
    if (mnw) {
      const comune = mnw[1].trim();
      const titolo = this.nomeMeteo(s).trim();
      return comune && comune.toLocaleLowerCase('it-IT') !== titolo.toLocaleLowerCase('it-IT')
        ? comune : '';
    }
    const nome = this.nomeSenzaQuota(s);
    const parti = nome.split(/\s+[-–—]\s+/);
    if (parti.length > 1) { return parti.slice(1).join(' – '); }
    const comune = (s.comune || '').trim();
    if (comune && !nome.toLocaleLowerCase('it-IT').includes(comune.toLocaleLowerCase('it-IT'))) {
      return comune + (s.provincia ? ' (' + s.provincia + ')' : '');
    }
    return '';
  }

  /**
   * BUFR B11001: gradi meteorologici veri, direzione di provenienza.
   * 0/360 = Nord; 90 = Est; 180 = Sud; 270 = Ovest.
   */
  direzioneVento(gradi: number | null | undefined): string {
    if (gradi == null || !Number.isFinite(gradi) || gradi < 0 || gradi > 360) {
      return 'N/D';
    }
    const cardinali = [
      'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
      'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'
    ];
    const valore = Math.round(gradi) % 360;
    const settore = Math.round(valore / 22.5) % 16;
    return cardinali[settore] + ' (' + valore + '°)';
  }

  classeTermica(valore: number | null | undefined): string {
    if (valore == null || !Number.isFinite(valore)) { return 'nm-temp-missing'; }
    return valore < 0 ? 'nm-temp-cold' : 'nm-temp-warm';
  }
}
