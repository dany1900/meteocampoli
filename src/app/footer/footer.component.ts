import { Component, ChangeDetectionStrategy } from '@angular/core';

interface DirectoryLink {
  readonly route: string;
  readonly label: string;
}
interface DirectoryGroup {
  readonly icon: string;
  readonly title: string;
  readonly links: readonly DirectoryLink[];
}

// V65.6: one template for all groups; preserve each original route and label.
const DIRECTORY_ROWS: readonly {icon: string; title: string; links: readonly (readonly [string, string])[]}[] = [
  { icon: "◉", title: "Dati attuali", links: [
    ["/dati-attuali", "Meteo Campoli Appennino"],
    ["/dati-attuali/cicerone", "Stazione Meteo Cicerone"],
    ["/dati-attuali/incendi", "Mappa Incendi Live"],
    ["/dati-attuali/qualita-aria", "Qualità dell’Aria"],
    ["/dati-attuali/radio-sondaggi", "Radiosondaggi Italia"],
    ["/dati-attuali/san-pancrazio", "Stazione Meteo San Pancrazio"],
    ["/dati-attuali/stazione-prato", "Stazione Meteo Campoli Prato 586 m"],
  ] },
  { icon: "▤", title: "Informazioni e articoli", links: [
    ["/info/articoli/giardinaggio", "Giardinaggio e Frutteto"],
    ["/info/articoli/giardinaggio/albicocco", "Albicocco"],
    ["/info/articoli/giardinaggio/nocciolo", "Nocciolo"],
    ["/info/articoli/giardinaggio/pesco", "Pesco"],
    ["/info/articoli/giardinaggio/ulivo", "Ulivo"],
    ["/info/articoli/giardinaggio/vite", "Vite"],
    ["/info/articoli/meteo", "Articoli di Meteorologia"],
    ["/info/articoli/meteo/atmosfera", "Atmosfera Terrestre"],
    ["/info/articoli/meteo/inquinamento-rimedi", "Inquinamento Atmosferico"],
    ["/info/articoli/meteo/rosa-venti", "Rosa dei Venti"],
    ["/info/articoli/meteo/stratwarming", "Stratwarming"],
    ["/info/articoli/meteo/vortice-polare", "Vortice Polare"],
    ["/info/contatti", "Contatti e Informazioni"],
    ["/info/curiosita", "Curiosità Meteo e Fenomeni Atmosferici"],
    ["/info/curiosita/ondata-caldo-2017", "Ondata di Caldo 2017"],
    ["/info/effemeridi", "Orari Alba e Tramonto"],
  ] },
  { icon: "◎", title: "Osservatorio digitale", links: [
    ["/mappa-meteo/interpolate", "Mappe Meteo Interpolate Italia Live"],
    ["/mappa-meteo/massime", "Temperature Massime in Italia"],
    ["/mappa-meteo/minime", "Temperature Minime in Italia"],
    ["/mappa-meteo/pioggia", "Mappa Pioggia Italia"],
    ["/mappa-meteo/pressione", "Mappa Pressione Atmosferica Italia in Tempo Reale"],
    ["/mappa-meteo/radar", "Radar Meteo Italia Live 3D"],
    ["/mappa-meteo/raffiche", "Raffiche di Vento in Italia"],
    ["/mappa-meteo/stazioni", "Mappa Meteo Italia Live 3D"],
    ["/mappa-meteo/temperature", "Mappa Temperature Italia"],
    ["/mappa-meteo/umidita", "Mappa Umidità Italia in Tempo Reale"],
    ["/mappa-meteo/vento", "Mappa Vento Italia"],
    ["/mappa-meteo/webcam", "Mappa Webcam Italia Live 3D"],
  ] },
  { icon: "☁", title: "Previsioni", links: [
    ["/previsioni", "Previsioni Meteo Italia"],
    ["/previsioni/bollettino-meteo", "Bollettino Meteo"],
    ["/previsioni/ecmwf/500Hpa", "Modello ECMWF 500 hPa"],
    ["/previsioni/ecmwf/850Hpa", "Modello ECMWF 850 hPa"],
    ["/previsioni/ecmwf/precipitazioni", "Modello ECMWF"],
    ["/previsioni/gem/500Hpa", "Modello GEM 500 hPa"],
    ["/previsioni/gem/850Hpa", "Modello GEM 850 hPa"],
    ["/previsioni/gem/precipitazioni", "Modello GEM"],
    ["/previsioni/gfs/500Hpa", "Modello GFS 500 hPa"],
    ["/previsioni/gfs/850Hpa", "Modello GFS 850 hPa"],
    ["/previsioni/gfs/precipitazioni", "Modello GFS"],
    ["/previsioni/indici-climatici", "Indici Climatici e Teleconnessioni"],
  ] },
  { icon: "▥", title: "Riepilogo", links: [
    ["/riepilogo", "Storico Meteo Campoli Appennino"],
    ["/riepilogo/anomalie", "Anomalie Climatiche"],
    ["/riepilogo/neve-montagna", "Neve in Montagna"],
    ["/riepilogo/stazione-cicerone", "Storico Meteo Cicerone"],
    ["/riepilogo/stazione-prato", "Storico Meteo Campoli Prato"],
    ["/riepilogo/stazione-san-pancrazio", "Storico Meteo San Pancrazio"],
    ["/riepilogo/temperature-mare", "Temperature del Mare Italia"],
  ] },
  { icon: "◈", title: "Satellite e radar", links: [
    ["/satellite/centro-italia", "Satellite Meteo Centro Italia"],
    ["/satellite/europa", "Radar Meteo Europa Live"],
    ["/satellite/generale", "Satellite Meteo Live"],
    ["/satellite/italia", "Satellite Meteo Italia Live"],
    ["/satellite/mondo", "Satellite Meteo Mondo Live"],
    ["/satellite/nord-italia", "Satellite Meteo Nord Italia"],
    ["/satellite/sardegna", "Satellite Meteo Sardegna Live"],
    ["/satellite/sicilia", "Radar Meteo Sicilia Live"],
    ["/satellite/sud-italia", "Satellite Meteo Sud Italia"],
  ] },
  { icon: "◉", title: "Stazioni meteo", links: [
    ["/stazioni-meteo/abruzzo", "Stazioni Meteo Abruzzo"],
    ["/stazioni-meteo/basilicata", "Stazioni Meteo Basilicata"],
    ["/stazioni-meteo/calabria", "Stazioni Meteo Calabria"],
    ["/stazioni-meteo/campania", "Stazioni Meteo Campania"],
    ["/stazioni-meteo/emilia-romagna", "Stazioni Meteo Emilia-Romagna"],
    ["/stazioni-meteo/generale", "Stazioni Meteo Italia"],
    ["/stazioni-meteo/lazio", "Stazioni Meteo Lazio"],
    ["/stazioni-meteo/marche", "Stazioni Meteo Marche"],
    ["/stazioni-meteo/molise", "Stazioni Meteo Molise"],
    ["/stazioni-meteo/monitoraggio-mare", "Meteo Mare Italia"],
    ["/stazioni-meteo/nord-est", "Stazioni Meteo Nord-Est Italia"],
    ["/stazioni-meteo/nord-ovest", "Stazioni Meteo Nord-Ovest Italia"],
    ["/stazioni-meteo/puglia", "Stazioni Meteo Puglia"],
    ["/stazioni-meteo/rete-meteo", "Reti Meteo Italia"],
    ["/stazioni-meteo/sardegna", "Stazioni Meteo Sardegna"],
    ["/stazioni-meteo/sicilia", "Stazioni Meteo Sicilia"],
    ["/stazioni-meteo/toscana", "Stazioni Meteo Toscana"],
    ["/stazioni-meteo/umbria", "Stazioni Meteo Umbria"],
  ] },
  { icon: "∿", title: "Terremoti", links: [
    ["/terremoti/informazioni", "Terremoti"],
    ["/terremoti/italia", "Terremoti in Italia"],
    ["/terremoti/mondo", "Terremoti nel Mondo"],
  ] },
  { icon: "▣", title: "Webcam", links: [
    ["/webcam/immagini", "Campoli Appennino"],
    ["/webcam/limitrofe", "Webcam Ciociaria Live"],
    ["/webcam/montagna/abruzzo", "Webcam Abruzzo Live"],
    ["/webcam/montagna/basilicata", "Webcam Basilicata Live"],
    ["/webcam/montagna/calabria", "Webcam Calabria Live"],
    ["/webcam/montagna/campania", "Webcam Campania Live"],
    ["/webcam/montagna/emilia-romagna", "Webcam Emilia-Romagna Live"],
    ["/webcam/montagna/friuli-venezia-giulia", "Webcam Friuli-Venezia Giulia Live"],
    ["/webcam/montagna/lazio", "Webcam Lazio Live"],
    ["/webcam/montagna/liguria", "Webcam Liguria Live"],
    ["/webcam/montagna/lombardia", "Webcam Lombardia Live"],
    ["/webcam/montagna/marche", "Webcam Marche Live"],
    ["/webcam/montagna/molise", "Webcam Molise Live"],
    ["/webcam/montagna/piemonte", "Webcam Piemonte Live"],
    ["/webcam/montagna/puglia", "Webcam Puglia Live"],
    ["/webcam/montagna/sardegna", "Webcam Sardegna Live"],
    ["/webcam/montagna/sicilia", "Webcam Sicilia Live"],
    ["/webcam/montagna/toscana", "Webcam Toscana Live"],
    ["/webcam/montagna/trentino-alto-adige", "Webcam Trentino-Alto Adige Live"],
    ["/webcam/montagna/tutte", "Webcam Italia Live"],
    ["/webcam/montagna/tutte-centro", "Webcam Centro Italia Live"],
    ["/webcam/montagna/tutte-isole", "Webcam Sicilia e Sardegna Live"],
    ["/webcam/montagna/tutte-nord", "Webcam Nord Italia Live"],
    ["/webcam/montagna/tutte-sud", "Webcam Sud Italia Live"],
    ["/webcam/montagna/umbria", "Webcam Umbria Live"],
    ["/webcam/montagna/valle-daosta", "Webcam Valle d’Aosta Live"],
    ["/webcam/montagna/veneto", "Webcam Veneto Live"],
  ] },
];

const DIRECTORY_GROUPS: readonly DirectoryGroup[] = DIRECTORY_ROWS.map(group => ({
  icon: group.icon, title: group.title,
  links: group.links.map(([route, label]) => ({route, label}))
}));

@Component({
  selector: 'footer',
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class FooterComponent {
  readonly directoryGroups = DIRECTORY_GROUPS;
}
