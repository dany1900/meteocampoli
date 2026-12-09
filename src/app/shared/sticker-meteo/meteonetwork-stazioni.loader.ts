import { Observable, defer, forkJoin, from } from 'rxjs';
import { map } from 'rxjs/operators';
export { METEONETWORK_PROVINCE_PER_CODICE } from './meteonetwork-province-overrides';

type Anagrafica = typeof import('./meteonetwork-stazioni.mapping');
export let METEONETWORK_STAZIONI: Readonly<Record<string, readonly [string, string]>> = {};
let anagrafica: Anagrafica | undefined;
let inCorso: Promise<void> | undefined;

/** Carica una sola volta l'anagrafica integra, senza duplicare il dizionario in memoria. */
export function caricaMappaturaMeteoNetwork(): Promise<void> {
  if (anagrafica) { return Promise.resolve(); }
  if (!inCorso) {
    inCorso = import('./meteonetwork-stazioni.mapping').then(modulo => {
      METEONETWORK_STAZIONI = modulo.METEONETWORK_STAZIONI;
      anagrafica = modulo;
    }).catch(errore => {
      inCorso = undefined; // un successivo aggiornamento può riprovare
      throw errore;
    });
  }
  return inCorso;
}

export function nomeStazioneMeteoNetwork(codice: string | null | undefined): string {
  return anagrafica ? anagrafica.nomeStazioneMeteoNetwork(codice) : '';
}

/** HTTP e chunk partono in parallelo; l'arricchimento attende entrambi.
 * L'errore del chunk segue il catchError già presente nella singola rete.
 * Le altre reti non aspettano l'anagrafica e non la scaricano. */
export function conMappaturaMeteoNetwork<T>(fonte$: Observable<T>, necessaria: boolean): Observable<T> {
  if (!necessaria) { return fonte$; }
  return forkJoin([fonte$, defer(() => from(caricaMappaturaMeteoNetwork()))]).pipe(
    map(([risposta]) => risposta)
  );
}
