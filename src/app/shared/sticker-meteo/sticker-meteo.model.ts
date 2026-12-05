/** Un unico modello per sticker meteo automatici e osservazioni neve. */
export type TipoSticker = 'meteo' | 'neve';

export interface StazioneMeteoSticker {
  id: string;
  tipo: TipoSticker;
  nome: string;
  comune?: string | null;
  provincia?: string | null;
  regione?: string | null;
  quotaM?: number | null;
  fonte: string;
  paginaFonte?: string | null;
  testoLink?: string | null;
  /** ISO con timezone per stazioni automatiche; Meteomont può fornire un testo data separato. */
  rilevazione?: string | null;
  rilevazioneTesto?: string | null;
  /** Quando presente, la pagina padre decide lo stato (date Meteomont senza ora). */
  recente?: boolean | null;
  temperaturaC?: number | null;
  minimaC?: number | null;
  massimaC?: number | null;
  umiditaPct?: number | null;
  pioggiaOggiMm?: number | null;
  /** Intensita istantanea della pioggia, mm/h. */
  rainRateMmH?: number | null;
  /** Pressione alla stazione in hPa, non ridotta al livello del mare. */
  pressioneHpa?: number | null;
  /** Stima della pressione al livello del mare (non QNH certificato). */
  pressioneLivelloMareStimataHpa?: number | null;
  /** Picco massimo osservato durante il giorno locale italiano. */
  rafficaMassimaOggiKmh?: number | null;
  rafficaMassimaOggiOra?: string | null;
  /** Velocita' vento misurata, km/h (BUFR B11002). */
  ventoKmh?: number | null;
  /** Direzione di provenienza vento, gradi veri da Nord (BUFR B11001). */
  direzioneVentoGradi?: number | null;
  neveCm?: number | null;
  neve24hCm?: number | null;
}

export interface StazioniMeteoRisposta {
  fonte: string;
  aggiornatoAlle: string;
  stazioni: StazioneMeteoSticker[];
  cache?: boolean;
}
