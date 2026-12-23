import { inject as mcZonelessInject, ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import { Component, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { StazioneMeteoSticker } from '../../../shared/sticker-meteo/sticker-meteo.model';

type ProvinciaAbruzzo = 'Tutte' | 'AQ' | 'CH' | 'PE' | 'TE';
type OrdineAbruzzo = 'quota-desc' | 'quota-asc' | 'temperatura-desc' |
  'temperatura-asc' | 'nome-asc' | 'nome-desc';

interface StazioneMRA extends StazioneMeteoSticker {
  codiceStazione?: string;
  latitudine?: number | null;
  longitudine?: number | null;
}
interface RispostaMRA {
  fonte?: string;
  rete?: string;
  numeroStazioni?: number;
  aggiornatoAlle?: string;
  cache?: boolean;
  cacheObsoleta?: boolean;
  messaggio?: string | null;
  stazioni?: StazioneMRA[];
  errore?: string;
}

@Component({
    selector: 'app-meteoregione-abruzzo-stazioni',
    templateUrl: './meteoregione-abruzzo-stazioni.component.html',
    styleUrls: ['./meteoregione-abruzzo-stazioni.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class MeteoregioneAbruzzoStazioniComponent implements OnInit, OnDestroy {
  private readonly mcZonelessCdr = mcZonelessInject(McZonelessCdr);

  @Input() titolo = 'Stazioni Meteo Abruzzo — Meteo Regione Abruzzo';
  @Input() sogliaMinuti = 60;

  readonly endpoint = '/assets/php/meteoregione-abruzzo.php';
  readonly passo = 100;
  readonly province: Array<{ valore: ProvinciaAbruzzo; nome: string }> = [
    { valore: 'AQ', nome: 'L\'Aquila' },
    { valore: 'CH', nome: 'Chieti' },
    { valore: 'PE', nome: 'Pescara' },
    { valore: 'TE', nome: 'Teramo' }
  ];
  readonly ordinamenti: Array<{ valore: OrdineAbruzzo; nome: string }> = [
    { valore: 'quota-desc', nome: 'Altitudine: più alte prima' },
    { valore: 'quota-asc', nome: 'Altitudine: più basse prima' },
    { valore: 'temperatura-desc', nome: 'Temperatura: più calde prima' },
    { valore: 'temperatura-asc', nome: 'Temperatura: più fredde prima' },
    { valore: 'nome-asc', nome: 'Nome: A–Z' },
    { valore: 'nome-desc', nome: 'Nome: Z–A' }
  ];

  tutte: StazioneMRA[] = [];
  filtrate: StazioneMRA[] = [];
  ricerca = '';
  provincia: ProvinciaAbruzzo = 'Tutte';
  ordine: OrdineAbruzzo = 'quota-desc';
  soloRecenti = true;
  limite = 100;
  caricamento = false;
  rispostaRicevuta = false;
  errore = '';
  messaggio = '';
  cache = false;
  cacheObsoleta = false;
  aggiornatoAlle: string | null = null;
  private richiesta?: Subscription;

  constructor(private http: HttpClient) {}

  ngOnInit(): void { this.caricaStazioni(); }
  ngOnDestroy(): void { this.richiesta?.unsubscribe(); }

  caricaStazioni(): void {
    this.richiesta?.unsubscribe();
    this.caricamento = true;
    this.errore = '';
    const params = new HttpParams().set('_', String(Date.now()));
    this.richiesta = this.http.get<RispostaMRA>(this.endpoint, { params }).subscribe({
      next: data => {
        this.mcZonelessCdr.markForCheck();
        this.caricamento = false;
        this.rispostaRicevuta = true;
        if (!data || !Array.isArray(data.stazioni)) {
          this.errore = 'La risposta non contiene un elenco di stazioni valido.';
          return;
        }
        this.tutte = data.stazioni.filter(s => !!s && s.tipo === 'meteo')
          .map(s => ({ ...s, recente: this.isRecente(s) }));
        this.cache = !!data.cache;
        this.cacheObsoleta = !!data.cacheObsoleta;
        this.aggiornatoAlle = data.aggiornatoAlle || null;
        this.messaggio = data.messaggio || '';
        this.aggiornaFiltri();
      },
      error: e => {
        this.mcZonelessCdr.markForCheck();
        this.caricamento = false;
        this.errore = e?.error?.errore ||
          'Meteo Regione Abruzzo non disponibile. Controlla il PHP e la cache.';
      }
    });
  }

  isRecente(s: StazioneMRA): boolean {
    // Non considerare operativa una stazione che non pubblica
    // la temperatura istantanea, anche con un timestamp recente.
    if (typeof s.temperaturaC !== 'number' ||
      !Number.isFinite(s.temperaturaC)) {
      return false;
    }

    if (!s.rilevazione) {
      return false;
    }

    const t = Date.parse(s.rilevazione);
    // Esclude date fittizie (es. epoch 1970) e date non interpretabili.
    if (!Number.isFinite(t) || t < Date.UTC(2000, 0, 1)) {
      return false;
    }

    const minuti = (Date.now() - t) / 60000;
    return minuti >= -5 && minuti <= this.sogliaMinuti;
  }

  aggiornaFiltri(): void {
    this.limite = this.passo;
    const filtro = this.ricerca.trim().toLocaleLowerCase('it-IT');
    this.filtrate = this.tutte.filter(s =>
      (this.provincia === 'Tutte' || s.provincia === this.provincia) &&
      (!this.soloRecenti || this.isRecente(s)) &&
      (!filtro || [s.nome, s.comune, s.provincia, s.codiceStazione]
        .some(v => String(v || '').toLocaleLowerCase('it-IT').includes(filtro)))
    ).map(s => ({ ...s, recente: this.isRecente(s) }));

    const [campo, verso] = this.ordine.split('-');
    const segno = verso === 'asc' ? 1 : -1;
    this.filtrate.sort((a, b) => {
      if (campo === 'nome') return segno * a.nome.localeCompare(b.nome, 'it');
      const field: 'quotaM' | 'temperaturaC' = campo === 'quota' ? 'quotaM' : 'temperaturaC';
      const av = this.numero(a[field]);
      const bv = this.numero(b[field]);
      if (av === null && bv === null) return a.nome.localeCompare(b.nome, 'it');
      if (av === null) return 1;
      if (bv === null) return -1;
      return segno * (av - bv) || a.nome.localeCompare(b.nome, 'it');
    });
  }

  private numero(value: number | null | undefined): number | null {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }

  resetFiltri(): void {
    this.ricerca = '';
    this.provincia = 'Tutte';
    this.ordine = 'quota-desc';
    this.soloRecenti = true;
    this.aggiornaFiltri();
  }
  mostraAltre(): void { this.limite += this.passo; }
  get visibili(): StazioneMRA[] { return this.filtrate.slice(0, this.limite); }
  get recenti(): number { return this.filtrate.filter(s => this.isRecente(s)).length; }
  get ordineTesto(): string { return this.ordinamenti.find(o => o.valore === this.ordine)?.nome || ''; }
  get dataAggiornamento(): string {
    const t = Date.parse(this.aggiornatoAlle || '');
    return Number.isFinite(t) ? new Intl.DateTimeFormat('it-IT', {
      timeZone: 'Europe/Rome', day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    }).format(t) : 'N/D';
  }
  contaProvincia(p: string): number { return this.tutte.filter(s => s.provincia === p).length; }
  trackStazione(_index: number, s: StazioneMRA): string { return s.id; }
}
