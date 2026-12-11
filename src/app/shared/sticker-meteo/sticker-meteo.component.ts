import {
  Component,
  Input,
  OnChanges,
  SimpleChanges,
  AfterViewChecked,
  OnDestroy,
  ElementRef,
  NgZone,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy
} from '@angular/core';

import { isPlatformBrowser } from '@angular/common';

import {
  StazioneMeteoSticker
} from './sticker-meteo.model';

import {
  METEONETWORK_STAZIONI
} from './meteonetwork-stazioni.loader';

/* =====================================================
   METEO CAMPOLI - STICKER METEO

   Modalita disponibili:

   classica : Sky Digital originale
   compatta : nuova grafica Ecowitt
   confronto: entrambe le grafiche

   Sticker neve sempre invariati.
   ===================================================== */


@Component({
    selector: 'app-sticker-meteo',
    templateUrl: './sticker-meteo.component.html',
    styleUrls: [
        './sticker-meteo.component.css',
        './sticker-meteo-compact.css'
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})

export class StickerMeteoComponent implements OnChanges, AfterViewChecked, OnDestroy {

  @Input() stazione: StazioneMeteoSticker | null = null;

  @Input() sogliaMinuti = 60;

  /* MODALITA GRAFICA */

  @Input() modalita: 'classica' | 'compatta' | 'confronto' = 'classica';

  recente = false;

  private static readonly formatiNumerici = new Map<number, Intl.NumberFormat>();
  private static readonly formatoData = new Intl.DateTimeFormat('it-IT', {
    timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit',
    year: 'numeric', hour: '2-digit', minute: '2-digit'
  });


  private testoDaAdattare = true;
  private frameAdattamento: number | null = null;
  private osservatoreDimensioni?: ResizeObserver;
  private cardOsservata: HTMLElement | null = null;
  private distrutto = false;

  constructor(
    private readonly elemento: ElementRef<HTMLElement>,
    private readonly zona: NgZone,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  ngAfterViewChecked(): void {
    if (!isPlatformBrowser(this.platformId) || !this.testoDaAdattare) return;
    this.testoDaAdattare = false;
    this.programmaAdattamento();
  }

  ngOnDestroy(): void {
    this.distrutto = true;
    this.osservatoreDimensioni?.disconnect();
    if (isPlatformBrowser(this.platformId) &&
      this.frameAdattamento !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame(this.frameAdattamento);
    }
  }

  private programmaAdattamento(): void {
    if (!isPlatformBrowser(this.platformId) || this.distrutto ||
      typeof window === 'undefined' ||
      this.frameAdattamento !== null) return;

    this.zona.runOutsideAngular(() => {
      this.frameAdattamento = window.requestAnimationFrame(() => {
        this.frameAdattamento = null;
        if (this.distrutto) return;
        const card = this.elemento.nativeElement.querySelector<HTMLElement>('.nmc-card');
        if (card !== this.cardOsservata) {
          this.osservatoreDimensioni?.disconnect();
          this.cardOsservata = card;
          if (card && typeof ResizeObserver !== 'undefined') {
            this.osservatoreDimensioni = new ResizeObserver(() => this.programmaAdattamento());
            this.osservatoreDimensioni.observe(card);
          }
        }
        if (card) this.adattaTestiCompatti(card);
      });
    });
  }

  private adattaTestiCompatti(card: HTMLElement): void {
    const nome = card.querySelector<HTMLElement>('.nmc-name');
    const head = card.querySelector<HTMLElement>('.nmc-head');
    const gruppo = card.querySelector<HTMLElement>('.nmc-name-group');
    const localita = card.querySelector<HTMLElement>('.nmc-localita');
    const data = card.querySelector<HTMLElement>('.nmc-update-value');

    if (nome && head && gruppo && nome.clientWidth > 0) {
      const stileHead = window.getComputedStyle(head);
      const gap = localita ? parseFloat(window.getComputedStyle(gruppo).rowGap) || 0 : 0;
      const altezza = head.clientHeight -
        (parseFloat(stileHead.paddingTop) || 0) -
        (parseFloat(stileHead.paddingBottom) || 0) -
        (localita?.offsetHeight || 0) - gap;

      // Misura il testo senza il limite di due righe, poi ripristina il CSS.
      nome.style.display = 'block';
      nome.style.maxHeight = 'none';
      try {
        for (let i = 0; i <= 15; i++) {
          const dimensione = (5.5 - i * .1).toFixed(2);
          nome.style.setProperty('--nmc-fit-name', dimensione + 'cqw');
          const riga = parseFloat(window.getComputedStyle(nome).lineHeight);
          if (nome.scrollHeight <= Math.min(altezza, riga * 2) + 1 &&
            nome.scrollWidth <= nome.clientWidth + 1) break;
        }
      } finally {
        nome.style.removeProperty('display');
        nome.style.removeProperty('max-height');
      }
    }

    if (data && data.clientWidth > 0) {
      for (let i = 0; i <= 10; i++) {
        const dimensione = (4.5 - i * .1).toFixed(2);
        data.style.setProperty('--nmc-fit-update', dimensione + 'cqw');
        if (data.scrollWidth <= data.clientWidth) break;
      }
    }
  }


  /* =====================================================
     AGGIORNAMENTO STAZIONE
     ===================================================== */

  ngOnChanges(_changes: SimpleChanges): void {

    this.testoDaAdattare = true;

    const s = this.stazione;

    if (!s) {
      this.recente = false;
      return;
    }

    if (typeof s.recente === 'boolean') {
      this.recente = s.recente;
      return;
    }

    const t = s.rilevazione
      ? Date.parse(s.rilevazione)
      : NaN;

    const minuti = (Date.now() - t) / 60000;

    this.recente =
      Number.isFinite(minuti) &&
      minuti >= -5 &&
      minuti <= this.sogliaMinuti;
  }

  /* =====================================================
     MODALITA GRAFICHE
     ===================================================== */

  mostraClassica(s: StazioneMeteoSticker): boolean {

    // Le stazioni neve mantengono sempre
    // la grafica originale.

    return s.tipo !== 'meteo' ||
      this.modalita !== 'compatta';
  }

  mostraCompatta(s: StazioneMeteoSticker): boolean {

    return s.tipo === 'meteo' && (
      this.modalita === 'compatta' ||
      this.modalita === 'confronto'
    );
  }

  /* =====================================================
     CONTROLLO DATI
     ===================================================== */

  datoPresente(
    valore: number | null | undefined
  ): boolean {

    return typeof valore === 'number' &&
      Number.isFinite(valore);
  }

  /* =====================================================
     FORMATTAZIONE ORIGINALE
     ===================================================== */

  numero(
    valore: number | null | undefined,
    unita: string,
    decimali = 1
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return 'N/D';
    }

    let formato = StickerMeteoComponent.formatiNumerici.get(decimali);
    if (!formato) {
      formato = new Intl.NumberFormat('it-IT', {
        minimumFractionDigits: decimali,
        maximumFractionDigits: decimali
      });
      StickerMeteoComponent.formatiNumerici.set(decimali, formato);
    }
    return formato.format(valore) + ' ' + unita;
  }

  temperatura(
    valore: number | null | undefined
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return 'N/D';
    }

    return (valore > 0 ? '+' : '') +
      this.numero(valore, '°C', 1);
  }

  centimetri(
    valore: number | null | undefined
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return 'N/D';
    }

    return String(valore).replace('.', ',') + ' cm';
  }

  /* =====================================================
     DATA ORIGINALE
     ===================================================== */

  dataTesto(s: StazioneMeteoSticker): string {

    if (!s.rilevazione) {
      return s.rilevazioneTesto || 'N/D';
    }

    const t = Date.parse(s.rilevazione);

    if (!Number.isFinite(t)) {
      return s.rilevazioneTesto || 'N/D';
    }

    return StickerMeteoComponent.formatoData.format(t);
  }

  /* =====================================================
     FONTE METEO
     ===================================================== */

  fonteMeteo(s: StazioneMeteoSticker): string {

    const dati = s as StazioneMeteoSticker & {
      rete?: string
    };

    const rete = String(dati.rete || '')
      .trim()
      .toLowerCase();

    if (rete === 'dpcn' || rete.startsWith('dpcn-')) {
      return 'Protezione Civile';
    }

    const fonte = String(s.fonte || '').trim();

    if (
      /^italiameteo\s+(lazio|umbria|marche|molise|campania)$/i.test(fonte) ||
      /^protezione civile\b/i.test(fonte)
    ) {
      return 'Protezione Civile';
    }

    return fonte || 'N/D';
  }

  /* =====================================================
     IDENTIFICAZIONE RETE METEONETWORK
     ===================================================== */

  isMeteoNetwork(s: StazioneMeteoSticker): boolean {

    const dati = s as StazioneMeteoSticker & {
      rete?: string;
    };

    const rete = String(dati.rete || '')
      .trim()
      .toLowerCase();

    if (rete) {
      return rete === 'mnw' ||
        rete === 'meteonetwork';
    }

    return String(s.fonte || '')
      .trim()
      .toLowerCase() === 'meteonetwork';
  }

  /* =====================================================
     MAPPING METEONETWORK ORIGINALE
     ===================================================== */

  private infoMeteoNetwork(
    s: StazioneMeteoSticker
  ): readonly [string, string] | null {

    const dati = s as StazioneMeteoSticker & {

      rete?: string;

      codiceStazione?: string;
    };

    // Non applicare la mappatura ad altre reti.

    if (
      dati.rete &&
      dati.rete.toLowerCase() !== 'mnw'
    ) {
      return null;
    }

    if (
      !dati.rete &&
      (s.fonte || '').toLowerCase() !== 'meteonetwork'
    ) {
      return null;
    }

    const codice = (
      dati.codiceStazione ||
      s.nome ||
      ''
    ).trim().toLowerCase();

    return METEONETWORK_STAZIONI[codice] || null;
  }

  /* =====================================================
     NOME SENZA QUOTA
     ===================================================== */

  private nomeSenzaQuota(
    s: StazioneMeteoSticker
  ): string {

    return (s.nome || '')
      .trim()
      .replace(/\s+\d{1,4}\s*m(?:\s*s\.?l\.?m\.?)?\s*$/i, '')
      .replace(/\s*\([A-Z]{2}\)\s*$/i, '')
      .trim();
  }

  /* =====================================================
     NOME METEO ORIGINALE
     ===================================================== */

  private nomeDescrittivoTrentino(s: StazioneMeteoSticker): string {
    if (s.tipo !== 'meteo' || !/^meteo\s*trentino$/i.test(this.fonteMeteo(s))) {
      return '';
    }

    const parti = this.nomeSenzaQuota(s).split(/\s+[-–—]\s+/);
    if (!/^T\d{4}$/i.test(parti[0].trim())) {
      return '';
    }

    const descrizione = parti.slice(1).join(' – ').trim();
    const comune = (s.comune || '').trim();
    return [descrizione, comune].find(valore =>
      valore && !/^T\d{4}$/i.test(valore)
    ) || '';
  }

  nomeMeteo(s: StazioneMeteoSticker): string {
    const nomeTrentino = this.nomeDescrittivoTrentino(s);
    if (nomeTrentino) {
      return nomeTrentino;
    }


    const mnw = this.infoMeteoNetwork(s);

    if (mnw) {

      const postazione = mnw[0].trim();

      const comune = mnw[1].trim();

      if (
        postazione &&
        postazione.length > 2 &&
        !/^[A-Z]{2,3}$/.test(postazione)
      ) {
        return postazione;
      }

      return comune || postazione || s.nome;
    }

    const nome = this.nomeSenzaQuota(s);

    return nome.split(/\s+[-–—]\s+/)[0] ||
      s.comune ||
      s.nome;
  }

  /* =====================================================
     LOCALITA METEO ORIGINALE
     ===================================================== */

  nomeMeteoConProvincia(s: StazioneMeteoSticker): string {
    const nome = (this.nomeMeteo(s) || s.nome || '').trim();
    const provincia = String(s.provincia || '').trim().toUpperCase();
    const siglaOriginale = (s.nome || '').match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase();
    const sigla = /^[A-Z]{2}$/.test(provincia) ? provincia : siglaOriginale;
    if (!sigla) { return nome; }
    return nome.replace(/\s*\([A-Z]{2}\)\s*$/i, '').trim() + ` (${sigla})`;
  }

  provinciaCompatta(s: StazioneMeteoSticker): string {
    const provincia = String(s.provincia || '').trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(provincia)) {
      return provincia;
    }
    return (s.nome || '').match(/\(([A-Z]{2})\)\s*$/i)?.[1]?.toUpperCase() || '';
  }

  nomeMeteoCompatto(s: StazioneMeteoSticker): string {
    const nome = (this.nomeMeteo(s) || s.nome || '').trim();
    return this.provinciaCompatta(s)
      ? nome.replace(/\s*\([A-Z]{2}\)\s*$/i, '').trim()
      : nome;
  }

  localitaMeteo(s: StazioneMeteoSticker): string {
    if (this.nomeDescrittivoTrentino(s)) {
      return '';
    }

    // Sottotitolo della postazione Valle del Rio (FR).
    if (
      s.tipo === 'meteo' &&
      this.fonteMeteo(s) === 'Protezione Civile' &&
      String(s.provincia || '').trim().toUpperCase() === 'FR' &&
      this.nomeMeteo(s).trim().toLocaleLowerCase('it-IT') === 'valle del rio'
    ) {
      return 'Campoli Appennino';
    }

    const mnw = this.infoMeteoNetwork(s);

    if (mnw) {

      const comune = mnw[1].trim();

      const titolo = this.nomeMeteo(s).trim();

      return comune &&
      comune.toLocaleLowerCase('it-IT') !==
      titolo.toLocaleLowerCase('it-IT')

        ? comune

        : '';
    }

    const nome = this.nomeSenzaQuota(s);

    const parti = nome.split(/\s+[-–—]\s+/);

    if (parti.length > 1) {
      return parti.slice(1).join(' – ');
    }

    const comune = (s.comune || '').trim();

    if (
      comune &&
      !nome.toLocaleLowerCase('it-IT')
        .includes(comune.toLocaleLowerCase('it-IT'))
    ) {

      return comune;
    }

    return '';
  }

  /* =====================================================
     DIREZIONE VENTO ORIGINALE
     ===================================================== */

  direzioneVento(
    gradi: number | null | undefined
  ): string {

    if (
      gradi == null ||
      !Number.isFinite(gradi) ||
      gradi < 0 ||
      gradi > 360
    ) {
      return 'N/D';
    }

    const cardinali = [

      'N', 'NNE', 'NE', 'ENE',

      'E', 'ESE', 'SE', 'SSE',

      'S', 'SSO', 'SO', 'OSO',

      'O', 'ONO', 'NO', 'NNO'

    ];

    const valore = Math.round(gradi) % 360;

    const settore = Math.round(valore / 22.5) % 16;

    return cardinali[settore] + ' (' + valore + '°)';
  }

  /* =====================================================
     CLASSI TERMICHE ORIGINALI
     ===================================================== */

  classeTermica(
    valore: number | null | undefined
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return 'nm-temp-missing';
    }

    return valore < 0
      ? 'nm-temp-cold'
      : 'nm-temp-warm';
  }

  /* =====================================================
     NUOVA MODALITA COMPATTA

     Tutti i metodi sottostanti riguardano
     esclusivamente la nuova grafica.
     ===================================================== */

  numeroCompatto(
    valore: number | null | undefined,
    decimali = 1
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return '--';
    }

    return valore.toLocaleString('it-IT', {

      useGrouping: false,

      minimumFractionDigits: decimali,

      maximumFractionDigits: decimali

    });
  }

  temperaturaCompatta(
    valore: number | null | undefined
  ): string {

    if (valore == null || !Number.isFinite(valore)) {
      return '--';
    }

    const arrotondato = Math.round(valore * 10) / 10;

    return (arrotondato > 0 ? '+' : '') +
      this.numeroCompatto(arrotondato, 1);
  }

  /* =====================================================
     UMIDITA COMPATTA

     Meteo Lazio non mostra umidita, come
     nella versione classica.
     ===================================================== */

  mostraUmidita(s: StazioneMeteoSticker): boolean {

    return String(s.fonte || '')
      .trim()
      .toLowerCase() !== 'meteo lazio';
  }

  /* =====================================================
     PRESSIONE COMPATTA

     Esclusa per MeteoNetwork.
     ===================================================== */

  pressioneCompatta(
    s: StazioneMeteoSticker
  ): number | null {

    if (this.isMeteoNetwork(s)) {
      return null;
    }

    if (
      typeof s.pressioneLivelloMareStimataHpa === 'number' &&
      Number.isFinite(s.pressioneLivelloMareStimataHpa)
    ) {
      return s.pressioneLivelloMareStimataHpa;
    }

    if (
      typeof s.pressioneHpa === 'number' &&
      Number.isFinite(s.pressioneHpa)
    ) {
      return s.pressioneHpa;
    }

    return null;
  }

  mostraPressione(s: StazioneMeteoSticker): boolean {

    return this.datoPresente(
      this.pressioneCompatta(s)
    );
  }

  tooltipPressione(s: StazioneMeteoSticker): string {

    const tipo = this.datoPresente(
      s.pressioneLivelloMareStimataHpa
    )
      ? 'Pressione stimata al livello del mare'
      : 'Pressione atmosferica rilevata';

    return tipo + ': ' +
      this.numero(this.pressioneCompatta(s), 'hPa');
  }

  /* =====================================================
     RAFFICA COMPATTA

     Esclusa per MeteoNetwork.
     ===================================================== */

  mostraRaffica(s: StazioneMeteoSticker): boolean {

    return !this.isMeteoNetwork(s) &&
      this.datoPresente(s.rafficaMassimaOggiKmh);
  }

  /* =====================================================
     VENTO COMPATTO
     ===================================================== */

  mostraVento(s: StazioneMeteoSticker): boolean {

    return this.datoPresente(s.ventoKmh) ||
      this.datoPresente(s.direzioneVentoGradi);
  }

  direzioneCompatta(
    gradi: number | null | undefined
  ): string {

    if (
      gradi == null ||
      !Number.isFinite(gradi) ||
      gradi < 0 ||
      gradi > 360
    ) {
      return '';
    }

    const cardinali = [

      'N', 'NNE', 'NE', 'ENE',

      'E', 'ESE', 'SE', 'SSE',

      'S', 'SSO', 'SO', 'OSO',

      'O', 'ONO', 'NO', 'NNO'

    ];

    const settore = Math.round(gradi / 22.5) % 16;

    return cardinali[settore];
  }

  /* =====================================================
     DEW POINT

     Calcolato tramite formula di Magnus.
     Non richiede modifiche ai dataset.
     ===================================================== */

  dewPoint(s: StazioneMeteoSticker): number | null {

    if (!this.mostraUmidita(s)) {
      return null;
    }

    const t = s.temperaturaC;

    const ur = s.umiditaPct;

    if (
      typeof t !== 'number' ||
      typeof ur !== 'number' ||
      !Number.isFinite(t) ||
      !Number.isFinite(ur) ||
      t < -80 ||
      t > 80 ||
      ur <= 0 ||
      ur > 100
    ) {
      return null;
    }

    const a = 17.62;

    const b = 243.12;

    const gamma =
      Math.log(ur / 100) +
      (a * t) / (b + t);

    const dp = (b * gamma) / (a - gamma);

    return Number.isFinite(dp)
      ? Math.round(dp * 10) / 10
      : null;
  }

  /* =====================================================
     DATA COMPATTA

     Esempio: 29/11 - 14:20
     ===================================================== */

  dataCompatta(s: StazioneMeteoSticker): string {

    if (!s.rilevazione) {
      return s.rilevazioneTesto || 'N/D';
    }

    const timestamp = Date.parse(s.rilevazione);

    if (!Number.isFinite(timestamp)) {
      return s.rilevazioneTesto || 'N/D';
    }

    const parts = new Intl.DateTimeFormat('it-IT', {

      timeZone: 'Europe/Rome',

      day: '2-digit',

      month: '2-digit',

      hour: '2-digit',

      minute: '2-digit',

      hourCycle: 'h23'

    }).formatToParts(new Date(timestamp));

    const day = parts.find(
      p => p.type === 'day'
    )?.value || '';

    const month = parts.find(
      p => p.type === 'month'
    )?.value || '';

    const hour = parts.find(
      p => p.type === 'hour'
    )?.value || '';

    const minute = parts.find(
      p => p.type === 'minute'
    )?.value || '';

    return `${day}/${month} · ${hour}:${minute}`;
  }

  /* =====================================================
     FONTE COMPATTA
     ===================================================== */

  fonteCompatta(s: StazioneMeteoSticker): string {

    if (this.isMeteoNetwork(s)) {
      return 'METEONETWORK';
    }

    const fonte = this.fonteMeteo(s);

    if (fonte === 'Protezione Civile') {
      return 'PROT. CIVILE';
    }

    return fonte.toLocaleUpperCase('it-IT');
  }

  /* =====================================================
     TOOLTIP STATO STAZIONE
     ===================================================== */

  tooltipRecente(s: StazioneMeteoSticker): string {

    const stato = this.recente
      ? 'Rilevamento recente'
      : 'Rilevamento datato';

    return stato +
      ' - Ultimo rilievo: ' +
      this.dataTesto(s) +
      ' - Soglia: ' +
      this.sogliaMinuti +
      ' minuti';
  }
}
