import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { SEOService } from '../../../service/seoservice.service';
import { Router } from '@angular/router';
import { UtiliyService } from '../../../service/utiliy.service';
import {StazioneMeteoSticker} from '../../../shared/sticker-meteo/sticker-meteo.model';
import {METEONETWORK_STAZIONI, nomeStazioneMeteoNetwork} from '../../../shared/sticker-meteo/meteonetwork-stazioni.mapping';
import {provinciaComuneMNW} from '../../italia-meteo/meteonetwork-province.mapping';
import {codiceProvinciaItalia} from '../../italia-meteo/province-italia.mapping';


type ReteFiltro = 'Tutte' | 'MeteoNetwork' | 'Protezione Civile';
type Ordine = 'quota-desc' | 'quota-asc' | 'temperatura-desc' | 'temperatura-asc' | 'nome-asc' | 'nome-desc';
type Stazione = StazioneMeteoSticker & { codiceStazione?: string; rete?: string };
interface RispostaRete { stazioni?: Stazione[]; errore?: string; messaggio?: string; }
interface Esito { rete: string; dati: RispostaRete | null; errore: string; }

@Component({
  selector: 'stazioni-basilicata',
  templateUrl: './stazioni-basilicata.component.html',
  styleUrls: ['./stazioni-basilicata.component.css']
})
export class StazioniBasilicataComponent implements OnInit, OnDestroy {
  imageLoader = false; // Mantenuto per compatibilità, non controlla più gli sticker.
  preventCache = Math.random();
  caricamentoStazioni = false;
  rispostaRicevuta = false;
  erroreStazioni = '';
  avvisoStazioni = '';
  ricercaStazione = '';
  provinciaSelezionata = 'Tutte';
  reteSelezionata: ReteFiltro = 'Tutte';
  soloRecenti = false;
  sogliaMinuti = 120;
  ordinamento: Ordine = 'quota-desc';
  limiteVisualizzazione = 24;
  mostraStickerStorici = false;
  tutteLeStazioni: Stazione[] = [];
  stazioniFiltrate: Stazione[] = [];
  stazioniVisibili: Stazione[] = [];
  provinceDisponibili: Array<{ valore: string; nome: string; numero: number }> = [];
  conteggioMeteoNetwork = 0;
  conteggioDpcn = 0;
  ultimeRecenti = 0;
  readonly ordinamenti: Array<{ valore: Ordine; etichetta: string }> = [
    { valore: 'quota-desc', etichetta: 'Altitudine: più alte prima' },
    { valore: 'quota-asc', etichetta: 'Altitudine: più basse prima' },
    { valore: 'temperatura-desc', etichetta: 'Temperatura: più calde prima' },
    { valore: 'temperatura-asc', etichetta: 'Temperatura: più fredde prima' },
    { valore: 'nome-asc', etichetta: 'Nome: A–Z' },
    { valore: 'nome-desc', etichetta: 'Nome: Z–A' }
  ];
  readonly stickerStorici = [
    { id: 'bsl023', nome: 'Castelluccio Inferiore' },
    { id: 'bsl020', nome: 'Lagonegro' },
    { id: 'bsl026', nome: 'Grassano Nord' },
    { id: 'bsl008', nome: 'Miglionico, via Aldo Moro' },
    { id: 'bsl031', nome: 'Pisticci Sud, Corso Metaponto' },
    { id: 'bsl030', nome: 'Tricarico, Contrada Piani Sottani' },
    { id: 'bsl032', nome: 'Grassano–Valle Basento, Garaguso' },
    { id: 'bsl014', nome: 'Marconia, Contrada Pucchieta' }
  ];
  private richiesta?: Subscription;

  constructor(
    private seo: SEOService,
    protected router: Router,
    public utilityService: UtiliyService,
    private http: HttpClient
  ) {
    this.seo.updateMetaInfo(
      'Stazioni Meteo Basilicata - Meteo Campoli',
      'Stazioni meteo della Basilicata: Protezione Civile e MeteoNetwork, temperature, estremi, ricerca e filtri.',
      'stazioni meteo basilicata, temperatura basilicata, protezione civile basilicata, meteonetwork basilicata',
      'https://meteocampoli.altervista.org/stazioni-meteo/basilicata',
      ''
    );
    this.seo.cleanCanonicalUrl();
    this.seo.setCanonicalURL();
  }

  ngOnInit(): void {
    this.utilityService.scrollToSpecifyPosition();
    this.caricaStazioni();
  }

  ngOnDestroy(): void {
    this.richiesta?.unsubscribe();
  }

  caricaStazioni(): void {
    this.richiesta?.unsubscribe();
    this.caricamentoStazioni = true;
    this.erroreStazioni = '';
    this.avvisoStazioni = '';
    const endpoint = '/assets/php/italiameteo.php';
    const recupera = (rete: string, regione?: string) => {
      let params = new HttpParams().set('rete', rete);
      if (regione) params = params.set('regione', regione);
      return this.http.get<RispostaRete>(endpoint, { params });
    };

    // Alcune versioni del PHP restituiscono zero stazioni quando il filtro
    // regione non corrisponde all'anagrafica salvata nella cache nazionale.
    // In tal caso riprova MNW senza regione e filtra localmente i codici bsl*.
    const meteoNetwork = recupera('mnw', 'Basilicata').pipe(
      switchMap(risposta => {
        if (Array.isArray(risposta.stazioni) && risposta.stazioni.length > 0) {
          return of(risposta);
        }
        return recupera('mnw').pipe(
          map(nazionale => ({
            ...nazionale,
            stazioni: (nazionale.stazioni || []).filter(stazione =>
              this.eBasilicataMeteoNetwork(stazione)
            ),
            messaggio: 'Filtro regionale MNW non disponibile: utilizzato il dataset nazionale.'
          }))
        );
      }),
      catchError(error => of({
        stazioni: [],
        errore: 'MeteoNetwork: ' + String(error?.error?.errore || error?.message || 'Richiesta non riuscita')
      } as RispostaRete))
    );

    const protezioneCivile = recupera('dpcn-basilicata', 'Basilicata').pipe(
      catchError(error => of({
        stazioni: [],
        errore: 'Protezione Civile: ' + String(error?.error?.errore || error?.message || 'Rete non configurata')
      } as RispostaRete))
    );

    this.richiesta = forkJoin({
      mnw: meteoNetwork,
      dpcn: protezioneCivile
    }).subscribe({
      next: ({ mnw, dpcn }) => {
        const messaggi: string[] = [];
        const validi: Stazione[] = [];
        ([{ rete: 'mnw', dati: mnw }, { rete: 'dpcn-basilicata', dati: dpcn }] as Array<{ rete: string; dati: RispostaRete }>).forEach(({ rete, dati }) => {
          const stazioni = Array.isArray(dati.stazioni) ? dati.stazioni : [];
          if (dati.errore) {
            messaggi.push((rete === 'mnw' ? 'MeteoNetwork' : 'Protezione Civile') + ': ' + dati.errore);
          } else if (!stazioni.length) {
            messaggi.push((rete === 'mnw' ? 'MeteoNetwork' : 'Protezione Civile') + ': nessuna stazione restituita dal PHP');
          }
          // Accetta anche payload storici dove tipo non è valorizzato.
          validi.push(...stazioni.filter(s => !!s && (!s.tipo || s.tipo === 'meteo'))
            .filter(s => rete !== 'mnw' || this.eBasilicataMeteoNetwork(s))
            .map(s => this.normalizzaStazione(s, rete)));
        });
        const senzaDuplicati = new Map<string, Stazione>();
        validi.forEach(s => {
          // Evita duplicati della stessa rete: stessa postazione + stessa quota.
          const key = [s.rete || '', this.normalizza(s.nome || ''), s.quotaM ?? 'ND'].join('|');
          const precedente = senzaDuplicati.get(key);
          const attuale = s.rilevazione ? Date.parse(s.rilevazione) : NaN;
          const vecchio = precedente?.rilevazione ? Date.parse(precedente.rilevazione) : NaN;
          if (!precedente || (Number.isFinite(attuale) && (!Number.isFinite(vecchio) || attuale > vecchio))) {
            senzaDuplicati.set(key, s);
          }
        });
        this.tutteLeStazioni = [...senzaDuplicati.values()];
        this.rispostaRicevuta = true;
        this.caricamentoStazioni = false;
        this.avvisoStazioni = messaggi.join(' · ');
        if (!this.tutteLeStazioni.length) this.erroreStazioni = 'Nessuna delle due reti ha restituito stazioni disponibili.';
        this.preparaProvince();
        this.aggiornaFiltri();
      },
      error: () => {
        this.caricamentoStazioni = false;
        this.rispostaRicevuta = true;
        this.erroreStazioni = 'Errore durante il caricamento delle reti.';
      }
    });
  }

  private eBasilicataMeteoNetwork(s: Stazione): boolean {
    const codice = String(s.codiceStazione || s.nome || '').trim().toLowerCase();
    if (/^bsl[0-9]+$/.test(codice)) return true;
    // Può arrivare un identificativo interno con prefisso e suffisso.
    if (/\bbsl[0-9]+\b/.test(String(s.id || '').toLowerCase())) return true;
    return String((s as Stazione & { regione?: string }).regione || '')
      .trim().toLowerCase() === 'basilicata';
  }

  private normalizza(value: string): string {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  private normalizzaStazione(s: Stazione, rete: string): Stazione {
    const copia: Stazione = { ...s, rete };
    if (rete === 'mnw') {
      const codice = String(s.codiceStazione || s.nome || '').trim().toLowerCase();
      const anagrafica = METEONETWORK_STAZIONI[codice];
      copia.codiceStazione = codice;
      copia.nome = nomeStazioneMeteoNetwork(codice) || s.nome;
      copia.comune = anagrafica?.[1] || s.comune;
      copia.fonte = 'MeteoNetwork';
      copia.paginaFonte = codice ? 'https://my.meteonetwork.it/station/' + encodeURIComponent(codice) : s.paginaFonte;
    } else {
      copia.fonte = 'Protezione Civile';
    }
    // Nessuna provincia indovinata: usa solo mapping verificati o dato API.
    copia.provincia = codiceProvinciaItalia(copia.provincia, 'Basilicata') ||
      (rete === 'mnw' ? provinciaComuneMNW(copia.comune || '', 'Basilicata') : null) || undefined;
    return copia;
  }

  private preparaProvince(): void {
    const nomi: Record<string, string> = { MT: 'Matera', PZ: 'Potenza' };
    const contatori: Record<string, number> = { MT: 0, PZ: 0, ND: 0 };
    this.tutteLeStazioni.forEach(s => contatori[s.provincia || 'ND'] = (contatori[s.provincia || 'ND'] || 0) + 1);
    this.provinceDisponibili = ['MT', 'PZ', 'ND']
      .filter(k => k !== 'ND' || contatori.ND > 0)
      .map(k => ({ valore: k, nome: nomi[k] || 'Provincia non determinata', numero: contatori[k] || 0 }));
    this.conteggioMeteoNetwork = this.tutteLeStazioni.filter(s => s.rete === 'mnw').length;
    this.conteggioDpcn = this.tutteLeStazioni.filter(s => s.rete === 'dpcn-basilicata').length;
  }

  isRecente(s: Stazione): boolean {
    const t = s.rilevazione ? Date.parse(s.rilevazione) : NaN;
    const minuti = (Date.now() - t) / 60000;
    return Number.isFinite(minuti) && minuti >= -5 && minuti <= this.sogliaMinuti;
  }

  aggiornaFiltri(): void {
    this.limiteVisualizzazione = 24;
    const cerca = this.ricercaStazione.trim().toLowerCase();
    this.stazioniFiltrate = this.tutteLeStazioni.filter(s => {
      const rete = s.rete === 'mnw' ? 'MeteoNetwork' : 'Protezione Civile';
      return (this.reteSelezionata === 'Tutte' || rete === this.reteSelezionata) &&
        (this.provinciaSelezionata === 'Tutte' || (s.provincia || 'ND') === this.provinciaSelezionata) &&
        (!this.soloRecenti || this.isRecente(s)) &&
        (!cerca || [s.nome, s.comune, s.provincia, s.codiceStazione].some(v => String(v || '').toLowerCase().includes(cerca)));
    });
    const ordinaNumero = (a: number | null | undefined, b: number | null | undefined, asc: boolean): number => {
      const va = typeof a === 'number' && Number.isFinite(a) ? a : null;
      const vb = typeof b === 'number' && Number.isFinite(b) ? b : null;
      if (va === null) return vb === null ? 0 : 1;
      if (vb === null) return -1;
      return (asc ? 1 : -1) * (va - vb);
    };
    this.stazioniFiltrate.sort((a, b) => {
      let risultato = 0;
      if (this.ordinamento.startsWith('nome')) {
        risultato = a.nome.localeCompare(b.nome, 'it') * (this.ordinamento.endsWith('asc') ? 1 : -1);
      } else if (this.ordinamento.startsWith('quota')) {
        risultato = ordinaNumero(a.quotaM, b.quotaM, this.ordinamento.endsWith('asc'));
      } else {
        risultato = ordinaNumero(a.temperaturaC, b.temperaturaC, this.ordinamento.endsWith('asc'));
      }
      return risultato || a.nome.localeCompare(b.nome, 'it');
    });
    this.ultimeRecenti = this.stazioniFiltrate.filter(s => this.isRecente(s)).length;
    this.aggiornaVisibili();
  }

  private aggiornaVisibili(): void {
    this.stazioniVisibili = this.stazioniFiltrate.slice(0, this.limiteVisualizzazione)
      .map(s => ({ ...s, recente: this.isRecente(s) }));
  }

  cambiaProvincia(v: string): void { this.provinciaSelezionata = v; this.aggiornaFiltri(); }
  cambiaRete(v: string): void { this.reteSelezionata = v as ReteFiltro; this.aggiornaFiltri(); }
  mostraAltre(): void { this.limiteVisualizzazione += 24; this.aggiornaVisibili(); }
  resetFiltri(): void {
    this.ricercaStazione = '';
    this.provinciaSelezionata = 'Tutte';
    this.reteSelezionata = 'Tutte';
    this.soloRecenti = false;
    this.ordinamento = 'quota-desc';
    this.aggiornaFiltri();
  }
  trackStazione(_i: number, s: Stazione): string { return (s.rete || '') + ':' + (s.id || s.codiceStazione || s.nome); }
  get ordinamentoTesto(): string { return this.ordinamenti.find(o => o.valore === this.ordinamento)?.etichetta || ''; }
  get provinciaTesto(): string { return this.provinceDisponibili.find(p => p.valore === this.provinciaSelezionata)?.nome || 'Tutte'; }
}
