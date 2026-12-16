import { webcamThumbV61 } from '../shared/webcam-dashboard/webcam-thumb-v61.generated';

import { MatDialogModule } from '@angular/material/dialog';
import { inject as mcInject, PLATFORM_ID as MC_PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser as mcIsPlatformBrowser } from '@angular/common';
import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  ElementRef,
  ViewChild
} from '@angular/core';

import {
  MatDialog,
  MatDialogConfig
} from '@angular/material/dialog';

import {
  DomSanitizer,
  SafeHtml,
  SafeResourceUrl
} from '@angular/platform-browser';

import { MeteoDeviceService } from '../service/meteo-device.service';
import { ModalComponent } from '../modal/modal.component';

import { ChangeDetectorRef as McZonelessCdr } from '@angular/core';
import type Hls from 'hls.js';

@Component({
    imports: [MatDialogModule],
    selector: 'webcam',
    templateUrl: './webcam.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrls: ['./webcam.component.css']
})
export class WebcamComponent
  implements OnInit, OnChanges, OnDestroy {

  private readonly mcZonelessCdr = mcInject(McZonelessCdr);
  private readonly mcIsBrowser = mcIsPlatformBrowser(mcInject(MC_PLATFORM_ID));

  @Input() luogo: string;
  @Input() altitudine: string;
  @Input() urlSite: string;
  @Input() urlWebcam: string;
  @Input() timeout = false;

  @Input() tipo:
    'immagine' | 'youtube' | 'iframe' | 'hls' | 'windy'
    = 'immagine';

  @Input() windyId = '';

  imageLoader = true;
  imageSrc = '';
  imageOffline = false;

  private imageInput: string | null = null;
  private imageAttempt = 0;
  private imageTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly IMAGE_TIMEOUT_MS = 15000;
  private readonly IMAGE_MAX_ATTEMPTS = 3;
  private readonly IMAGE_OFFLINE_URL = './assets/img/webcam-offline.png';
  private readonly IMAGE_PROXY_BASE = 'https://meteocampoli.altervista.org/assets/php/webcam-proxy.php?cam=';
  private readonly proxyWebcamMatchers: {
    cam: string;
    match: (url: URL) => boolean;
  }[] = [
    {
      cam: 'livata',
      match: url =>
        /^(?:www\.)?livata\.it$/i.test(url.hostname) &&
        url.pathname === '/ccam.jpg'
    },
    {
      cam: 'monna',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/monna002/foto/monna_arrivo2.jpg'
    },
    {
      cam: 'wterm-foscam',
      match: url =>
        /^(?:www\.)?wterm\.netsons\.org$/i.test(url.hostname) &&
        url.pathname === '/foscam/FoscamCamera_E8ABFAA5158D/snap/webcamlogo.php'
    },
    {
      cam: 'passolanciano',
      match: url =>
        /(^|\.)ramsatwebcams\.it$/i.test(url.hostname) &&
        url.pathname === '/pl/upt360/foto/passolanciano_05gz2.jpg'
    },
    {
      cam: 'roccadimezzo',
      match: url =>
        /^(?:www\.)?caputfrigoris\.it$/i.test(url.hostname) &&
        url.pathname === '/rete-meteo/roccadimezzo/foscam/FI9900P_00626E9317F5/snap/webcam.jpg'
    },
    {
      cam: 'scanno-paese',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/scanno/webcam.php'
    },
    {
      cam: 'lago-scanno',
      match: url =>
        /^(?:www\.)?sinetsrl\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam/lago/webcam.php'
    },
    {
      cam: 'meteotorre',
      match: url =>
        /^(?:www\.)?meteotorre\.it$/i.test(url.hostname) &&
        url.pathname === '/webcam3/webcam.jpg'
    },
    {
      cam: 'meteoplanet-2',
      match: url => {
        const diretta =
          /^(?:www\.)?streaming\.vistalive\.cloud$/i.test(url.hostname) &&
          url.pathname === '/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg';

        if (diretta) {
          return true;
        }

        if (
          /^(?:www\.)?meteoplanet\.it$/i.test(url.hostname) &&
          url.pathname === '/layout/webcam/view/'
        ) {
          const destinazione = (url.searchParams.get('url') || '');
          return destinazione.includes(
            'streaming.vistalive.cloud/memfs/346b9d95-f86b-4e5c-ab47-d33e37f63ff9.jpg'
          );
        }

        return false;
      }
    }
  ];

  // YOUTUBE / CAMSTREAMER
  safeVideoUrl: SafeResourceUrl | null = null;

  // WINDY
  safeWindyHtml: SafeHtml | null = null;
  windyError = '';

  // HLS / CAMSTREAMER
  videoAvviato = false;
  videoError = '';

  // ==========================================
  // HLS
  // ==========================================

  private hls: Hls | null = null;
  private hlsGeneration = 0;
  private hlsUrl = '';
  private videoElement: HTMLVideoElement | null = null;

  private tentativiRete = 0;
  private tentativiMedia = 0;

  private readonly MAX_TENTATIVI_RETE = 2;
  private readonly MAX_TENTATIVI_MEDIA = 2;

  private distrutto = false;
  private mcPreparedV58 = false;
  mcEmbedReadyV58 = false;
  private readonly mcHostV43 = mcInject(ElementRef<HTMLElement>);
  private static readonly mcSharedObserversV57 = new Map<string, {
    observer: IntersectionObserver;
    targets: Map<Element, WebcamComponent>;
    watch?: ReturnType<typeof setInterval>;
  }>();
  private mcObserverKeyV57?: string;
  private mcStopObserverV57(): void {
    const key = this.mcObserverKeyV57;
    if (key === undefined) return;
    this.mcObserverKeyV57 = undefined;
    const pool = WebcamComponent.mcSharedObserversV57.get(key);
    if (!pool) return;
    const target = this.mcHostV43.nativeElement;
    pool.observer.unobserve(target);
    pool.targets.delete(target);
    if (!pool.targets.size) {
      pool.observer.disconnect();
      if (pool.watch !== undefined) clearInterval(pool.watch);
      WebcamComponent.mcSharedObserversV57.delete(key);
    }
  }
  private mcImageVisibleV43 = false;

  // V47: shared admission queue for photographic webcams.
  private static mcActiveV47 = 0;
  private static mcQueueV47 = new Set<WebcamComponent>();
  private mcSlotV47 = false;
  private mcRetryPendingV47 = false;

  private static mcDrainV47(): void {
    const limit = window.matchMedia('(pointer: coarse), (max-width: 1025px)').matches ? 3 : 5;
    while (this.mcActiveV47 < limit && this.mcQueueV47.size) {
      const cam = this.mcQueueV47.values().next().value;
      if (!cam) break;
      this.mcQueueV47.delete(cam);
      if (cam.distrutto || cam.tipo !== 'immagine' || !cam.mcImageVisibleV43 || cam.mcSlotV47) continue;
      cam.mcSlotV47 = true;
      this.mcActiveV47++;
      cam.mcRetryPendingV47 = false;
      cam.mcStartAttemptV47();
    }
  }

  private mcReleaseV47(): void {
    WebcamComponent.mcQueueV47.delete(this);
    if (!this.mcSlotV47) return;
    this.mcSlotV47 = false;
    WebcamComponent.mcActiveV47--;
    if (this.mcIsBrowser) queueMicrotask(() => WebcamComponent.mcDrainV47());
  }

  private mcAttendiFotoV43(): void {
    if (this.mcObserverKeyV57 !== undefined) return;
    if (typeof IntersectionObserver === 'undefined') {
      if (this.tipo === 'youtube' || this.tipo === 'windy') {
        this.mcActivateEmbedV58();
      } else {
        this.mcImageVisibleV43 = true;
        this.riprovaImmagine();
      }
      return;
    }
    const key = this.tipo !== 'immagine' ? '0px' : '250px 0px';
    let pool = WebcamComponent.mcSharedObserversV57.get(key);
    if (!pool) {
      const targets = new Map<Element, WebcamComponent>();
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          const cam = targets.get(entry.target);
          if (!cam || cam.distrutto) continue;
          if (cam.tipo === 'youtube' || cam.tipo === 'windy') {
            if (entry.isIntersecting) cam.mcActivateEmbedV58();
            continue;
          }
          if (cam.tipo !== 'immagine') continue;
          cam.mcImageVisibleV43 = entry.isIntersecting;
          if (!entry.isIntersecting) {
            WebcamComponent.mcQueueV47.delete(cam);
            continue;
          }
          if (cam.imageInput !== cam.resolveImageInput(cam.urlWebcam || '')) {
            cam.riprovaImmagine();
          } else if (cam.mcRetryPendingV47) {
            cam.caricaTentativoImmagine();
          }
        }
      }, { rootMargin: key });
      // MC_V62: recover missed visibility/load events without scrolling.
      const watch = key === '250px 0px' ? setInterval(() => {
        if (document.hidden) return;
        for (const cam of targets.values()) {
          if (cam.distrutto || cam.tipo !== 'immagine' || !cam.imageLoader) continue;
          const r = cam.mcHostV43.nativeElement.getBoundingClientRect();
          const near = r.width > 0 && r.height > 0 && r.bottom >= -250 &&
            r.top <= window.innerHeight + 250 && r.right >= 0 && r.left <= window.innerWidth;
          if (!near) {
            cam.mcImageVisibleV43 = false;
            if (!cam.mcSlotV47) WebcamComponent.mcQueueV47.delete(cam);
            continue;
          }
          cam.mcImageVisibleV43 = true;
          if (cam.imageInput !== cam.resolveImageInput(cam.urlWebcam || '')) {
            cam.riprovaImmagine();
            continue;
          }
          if (cam.imageSrc) {
            const img = Array.from((cam.mcHostV43.nativeElement as HTMLElement).querySelectorAll<HTMLImageElement>('img'))
              .find(i => i.getAttribute('src') === cam.imageSrc);
            if (img?.complete && img.naturalWidth > 0) {
              cam.immagineCaricata();
              cam.mcZonelessCdr.detectChanges();
              continue;
            }
            if (!img) cam.mcZonelessCdr.detectChanges();
          }
          if (!cam.mcSlotV47 && cam.mcRetryPendingV47) {
            WebcamComponent.mcQueueV47.add(cam);
          }
        }
        WebcamComponent.mcDrainV47();
      },1000) : undefined;
      pool = { observer, targets, watch };
      WebcamComponent.mcSharedObserversV57.set(key, pool);
    }
    const target = this.mcHostV43.nativeElement;
    this.mcObserverKeyV57 = key;
    pool.targets.set(target, this);
    pool.observer.observe(target);
  }

  // V58: mount external players only once actually visible or requested.
  mcActivateEmbedV58(): void {
    if (!this.mcIsBrowser || this.distrutto || this.mcEmbedReadyV58 ||
        (this.tipo !== 'youtube' && this.tipo !== 'windy')) return;
    this.mcEmbedReadyV58 = true;
    this.mcStopObserverV57();
    this.mcZonelessCdr.markForCheck();
  }

  // ==========================================
  // RIFERIMENTO AL VIDEO HLS
  // ==========================================

  @ViewChild('hlsVideo')
  set hlsVideoRef(
    ref: ElementRef<HTMLVideoElement> | undefined
  ) {
    if (
      !this.mcIsBrowser ||
      !ref ||
      this.tipo !== 'hls' ||
      !this.videoAvviato ||
      this.distrutto
    ) {
      return;
    }

    const video = ref.nativeElement;

    if (this.videoElement !== video) {
      this.inizializzaHls(video);
    }
  }

  constructor(
    private matDialog: MatDialog,
    private deviceService: MeteoDeviceService,
    private sanitizer: DomSanitizer
  ) {}

  // ==========================================
  // INIZIALIZZAZIONE
  // ==========================================

  ngOnInit(): void {
    if (!this.mcPreparedV58) this.preparaComponente();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['tipo'] ||
      changes['urlWebcam'] ||
      changes['windyId']
    ) {
      // Reset only when media inputs change; do not retain the old player
      // or pending image request when a card is reused for another webcam.
      this.mcEmbedReadyV58 = false;
      this.videoAvviato = false;
      this.distruggiHls();
      this.safeVideoUrl = null;
      this.safeWindyHtml = null;
      this.videoError = '';
      this.windyError = '';
      this.annullaTimerImmagine();
      this.mcReleaseV47();
      this.mcStopObserverV57();
      this.mcImageVisibleV43 = false;
      this.mcRetryPendingV47 = false;
      this.imageInput = null;
      this.imageSrc = '';
      this.imageLoader = true;
      this.imageOffline = false;
      this.preparaComponente();
    }
  }

  private preparaComponente(): void {
    if (this.distrutto) {
      return;
    }
    this.mcPreparedV58 = true;

    if (this.tipo === 'immagine') {
      if (!this.mcIsBrowser) {
        this.imageLoader = true;
        return;
      }
      // ngOnChanges precede ngOnInit: non avviare due volte la stessa foto.
      if (this.imageInput !== this.resolveImageInput(this.urlWebcam || '')) {
        if (this.mcImageVisibleV43) this.riprovaImmagine();
        else this.mcAttendiFotoV43();
      }
      return;
    }

    this.annullaTimerImmagine();
    this.imageInput = null;
    this.mcRetryPendingV47 = false;
    this.mcReleaseV47();
    this.mcStopObserverV57();
    this.mcImageVisibleV43 = false;

    if (
      this.tipo === 'youtube' ||
      this.tipo === 'iframe'
    ) {
      this.prepareVideoUrl();
      this.imageLoader = false;
      if (this.mcIsBrowser && this.tipo === 'youtube' && this.safeVideoUrl) {
        this.mcAttendiFotoV43();
      }
    }

    if (this.tipo === 'hls') {
      this.prepareHlsUrl();
      this.imageLoader = false;
    }

    if (this.tipo === 'windy') {
      this.prepareWindy();
      this.imageLoader = false;
      if (this.mcIsBrowser && this.safeWindyHtml) {
        this.mcAttendiFotoV43();
      }
    }
  }

  // ==========================================
  // YOUTUBE / CAMSTREAMER
  // ==========================================

  prepareVideoUrl(): void {
    this.safeVideoUrl = null;

    if (!this.urlWebcam) {
      return;
    }

    try {
      const url = new URL(this.urlWebcam);
      let embedUrl = '';

      if (url.protocol !== 'https:') {
        return;
      }

      if (this.tipo === 'youtube') {
        let videoId = '';

        const youtubeHosts = [
          'youtube.com',
          'www.youtube.com',
          'm.youtube.com',
          'youtube-nocookie.com',
          'www.youtube-nocookie.com'
        ];

        if (youtubeHosts.includes(url.hostname)) {

          if (url.pathname.startsWith('/embed/')) {
            videoId = url.pathname.split('/')[2];

          } else if (url.pathname === '/watch') {
            videoId = url.searchParams.get('v') || '';

          } else if (url.pathname.startsWith('/live/')) {
            videoId = url.pathname.split('/')[2];
          }

        } else if (
          url.hostname === 'youtu.be' ||
          url.hostname === 'www.youtu.be'
        ) {
          videoId = url.pathname.split('/')[1];
        }

        if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
          console.error(
            'ID YouTube non valido:',
            this.urlWebcam
          );
          return;
        }

        embedUrl =
          'https://www.youtube-nocookie.com/embed/' +
          videoId +
          '?playsinline=1&rel=0';

      } else if (this.tipo === 'iframe') {

        // Player iframe autorizzati: CamStreamer e Meteo2 Roccaraso.
        const camStreamerConsentito =
          url.hostname.toLowerCase() === 'camstreamer.com' &&
          url.pathname.startsWith('/embed/');

        const meteo2Consentito =
          url.hostname.toLowerCase() === 'player.meteo2.it' &&
          url.pathname === '/player-unico/player.html' &&
          url.search === '?cam=roccaraso';

        if (!camStreamerConsentito && !meteo2Consentito) {
          console.error(
            'Player iframe non consentito:',
            this.urlWebcam
          );
          return;
        }

        embedUrl = url.href;
      }

      if (embedUrl) {
        this.safeVideoUrl =
          this.sanitizer.bypassSecurityTrustResourceUrl(
            embedUrl
          );
      }

    } catch (error) {
      console.error(
        'URL streaming non valido:',
        error
      );
    }
  }

  // ==========================================
  // WINDY - VALIDAZIONE
  // ==========================================

  private isWindyIdValido(): boolean {
    return /^[0-9]+$/.test(this.windyId || '');
  }

  // ==========================================
  // WINDY - DOCUMENTO HTML ISOLATO
  // ==========================================

  private prepareWindy(): void {
    this.safeWindyHtml = null;
    this.windyError = '';

    if (!this.isWindyIdValido()) {
      this.windyError = 'ID webcam Windy non valido.';
      return;
    }

    // L'ID viene validato prima dell'inserimento
    // nel documento HTML.
    //
    // Non inseriamo HTML o JavaScript proveniente
    // da altri input dell'utente.

    const id = this.windyId;

    const html = `
<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
<meta
  name="viewport"
content="width=device-width, initial-scale=1.0"
  >

  <style>
  * {
    box-sizing: border-box;
}

html,
  body {
  width: 100%;
  min-height: 100%;
  margin: 0;
  padding: 0;
}

body {
  font-family: Arial, sans-serif;
  background: #182c40;
  overflow-x: hidden;
}

.windy-wrapper {
  width: 100%;
  margin: 0 auto;
}

.windy-wrapper > a {
  display: block;
  padding: 20px;
  color: #fff;
  text-align: center;
}
</style>
</head>

<body>

<div class="windy-wrapper">

<a
  name="windy-webcam-timelapse-player"
data-id="${id}"
data-play="day"
data-loop="0"
data-auto-play="0"
data-force-full-screen-on-overlay-play="0"
data-interactive="1"
href="https://windy.com/webcams/${id}"
target="_blank"
rel="noopener noreferrer"
  >
  Apri webcam Windy
</a>

</div>

<script
async
type="text/javascript"
src="https://webcams.windy.com/webcams/public/embed/v2/script/player.js">
  </script>

  </body>
  </html>
    `;

    // Documento costruito esclusivamente con markup
    // statico e con un ID numerico validato.
    //
    // Il trusted HTML viene utilizzato soltanto
    // per questo embed ufficiale e controllato.

    this.safeWindyHtml =
      this.sanitizer.bypassSecurityTrustHtml(html);
  }

  // ==========================================
  // HLS - PREPARAZIONE URL
  // ==========================================


  prepareHlsUrl(): void {
    this.hlsUrl = '';
    this.videoError = '';

    if (!this.urlWebcam) {
      this.videoError =
        'Indirizzo streaming non disponibile.';
      return;
    }

    try {
      const url = new URL(this.urlWebcam);

      if (
        url.protocol !== 'https:' ||
        !url.pathname.toLowerCase().endsWith('.m3u8')
      ) {
        this.videoError = 'Indirizzo HLS non valido.';
        return;
      }

      // CamStreamer
      const sorgenteCamStreamer =
        url.hostname.toLowerCase() === '5e0add8153fcd.streamlock.net' &&
        url.pathname.startsWith('/vedetta/');

      // TurismoMeteo - Zurrone
      const sorgenteTurismoMeteo =
        url.hostname.toLowerCase() === 'streaming-05.dyndns.org' &&
        url.pathname === '/hls/zurrone.m3u8';

      // Meteo2 - Roccaraso
      const sorgenteMeteo2 =
        url.hostname.toLowerCase() === 'player.meteo2.it' &&
        url.pathname === '/hls-clean/webcam6-clean.m3u8';

      if (
        !sorgenteCamStreamer &&
        !sorgenteTurismoMeteo &&
        !sorgenteMeteo2
      ) {
        this.videoError = 'Sorgente HLS non consentita.';
        return;
      }

      this.hlsUrl = url.href;

    } catch (error) {
      this.videoError = 'Indirizzo streaming non valido.';
      console.error('Errore URL HLS:', error);
    }
  }


  // ==========================================
  // AVVIO CAMSTREAMER / HLS
  // ==========================================

  avviaVideo(): void {
    if (
      this.tipo === 'iframe' &&
      this.safeVideoUrl
    ) {
      this.videoAvviato = true;
      return;
    }

    if (
      this.tipo === 'hls' &&
      this.hlsUrl
    ) {
      this.videoError = '';
      this.resetTentativi();
      this.videoAvviato = true;
    }
  }

  // ==========================================
  // HLS - RESET TENTATIVI
  // ==========================================

  private resetTentativi(): void {
    this.tentativiRete = 0;
    this.tentativiMedia = 0;
  }

  // ==========================================
  // HLS - INIZIALIZZAZIONE
  // ==========================================

  private async inizializzaHls(
    video: HTMLVideoElement
  ): Promise<void> {
    if (!this.hlsUrl || this.distrutto) {
      return;
    }

    // Pulisce il vecchio player
    this.distruggiHls();

    this.videoElement = video;

    video.controls = true;
    video.playsInline = true;
    video.preload = 'none';

    const generation = this.hlsGeneration;
    let Hls: typeof import('hls.js').default;
    try {
      Hls = (await import('hls.js')).default;
    } catch {
      if (this.distrutto || generation !== this.hlsGeneration) { return; }
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = this.hlsUrl;
        video.load();
        this.tentaRiproduzione(video);
      } else {
        this.videoError = 'Caricamento del player non riuscito. Riprova.';
        this.mcZonelessCdr.markForCheck();
      }
      return;
    }
    if (this.distrutto || generation !== this.hlsGeneration || this.videoElement !== video) { return; }

    // Prima Hls.js: alcuni browser dichiarano il supporto
    // HLS nativo ma non riescono a decodificare certi stream.
    if (Hls.isSupported()) {
      const player = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 30
      });

      this.hls = player;

      player.on(
        Hls.Events.MEDIA_ATTACHED,
        () => {
          if (this.hls === player) {
            player.loadSource(this.hlsUrl);
          }
        }
      );

      player.on(
        Hls.Events.MANIFEST_PARSED,
        () => {
          if (this.hls === player) {
            this.videoError = '';
            this.mcZonelessCdr.markForCheck();
            this.tentaRiproduzione(video);
          }
        }
      );

      player.on(
        Hls.Events.ERROR,
        (_event, data) => {
          if (this.hls !== player || this.distrutto) {
            return;
          }

          // Manteniamo i dettagli per capire eventuali
          // errori CORS, HTTP o incompatibilità codec.
          console.warn(
            'Errore HLS:',
            data.type,
            data.details,
            data
          );

          if (!data.fatal) {
            return;
          }

          // Recupero problemi di rete
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            if (this.tentativiRete < this.MAX_TENTATIVI_RETE) {
              this.tentativiRete++;
              player.startLoad();
              return;
            }
          }

          // Recupero errori multimediali
          if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            if (this.tentativiMedia < this.MAX_TENTATIVI_MEDIA) {
              this.tentativiMedia++;
              player.recoverMediaError();
              return;
            }
          }

          this.videoError =
            'Streaming momentaneamente non disponibile.';
          this.mcZonelessCdr.markForCheck();

          this.distruggiHls();
        }
      );

      player.attachMedia(video);
      return;
    }

    // HLS nativo come alternativa, ad esempio Safari.
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = this.hlsUrl;
      video.load();
      this.tentaRiproduzione(video);
      return;
    }

    this.videoError = 'Il browser non supporta HLS.';
    this.mcZonelessCdr.markForCheck();
  }

  private tentaRiproduzione(
    video: HTMLVideoElement
  ): void {
    video.play().catch(() => {
      // Alcuni browser richiedono
      // un secondo clic sul Play nativo.
    });
  }

  // ==========================================
  // HLS - RIPROVA
  // ==========================================

  riprovaVideo(): void {
    if (
      this.tipo !== 'hls' ||
      !this.hlsUrl
    ) {
      return;
    }

    this.distruggiHls();
    this.resetTentativi();

    this.videoError = '';
    this.videoAvviato = false;
  }

  // ==========================================
  // HLS - PULIZIA
  // ==========================================

  private distruggiHls(): void {
    this.hlsGeneration++;
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }

    if (this.videoElement) {
      const video = this.videoElement;

      video.pause();
      video.removeAttribute('src');
      video.load();

      this.videoElement = null;
    }
  }

  // ==========================================
  // DISTRUZIONE COMPONENTE
  // ==========================================

  ngOnDestroy(): void {
    this.distrutto = true;
    this.mcReleaseV47();
    this.mcStopObserverV57();
    this.annullaTimerImmagine();
    this.distruggiHls();
  }

  // ==========================================
  // APERTURA SITO ORIGINALE
  // ==========================================

  get fonteHrefV43(): string | null {
    const indirizzo =
      this.tipo === 'windy'
        ? (
          this.isWindyIdValido()
            ? 'https://www.windy.com/webcams/' +
            this.windyId
            : ''
        )
        : this.urlSite;

    if (!indirizzo) return null;
    return /^https?:\/\//i.test(indirizzo) ? indirizzo : 'https://' + indirizzo;
  }

  redirect(): void {
    const url = this.fonteHrefV43;
    if (this.mcIsBrowser && url) window.open(url, '_blank', 'noopener,noreferrer');
  }

  // ==========================================
  // MODALE IMMAGINI
  // ==========================================

  openModal(url: string): void {
    if (url && url.startsWith('/assets/php/webcam-thumb-v61.php?') && this.imageInput) url = this.imageInput;
    if (
      !url ||
      this.imageLoader ||
      this.imageOffline ||
      this.tipo !== 'immagine'
    ) {
      return;
    }

    if (!this.deviceService.isMobile()) {
      const dialogConfig =
        new MatDialogConfig();

      dialogConfig.id = 'modal-component';
      dialogConfig.width = '100%';
      dialogConfig.height = '100%';
      dialogConfig.data = url;
      dialogConfig.maxWidth = 'none';
      dialogConfig.panelClass =
        'full-screen-modal';
      dialogConfig.autoFocus = true;

      this.matDialog.open(
        ModalComponent,
        dialogConfig
      );

    } else {
      window.location.href = url;
    }
  }

  // ==========================================
  // WEBCAM FOTOGRAFICHE OFFLINE
  // ==========================================

  private normalizzaUrlPerConfronto(url: URL): string {
    const clone = new URL(url.toString());
    clone.hash = '';
    clone.searchParams.delete('_mc');
    return clone.toString();
  }

  private getProxyCamId(originale: string): string | null {
    if (!originale) {
      return null;
    }

    try {
      const url = new URL(originale, this.mcIsBrowser ? document.baseURI : 'https://meteocampoli.altervista.org/');
      const normalizzata = this.normalizzaUrlPerConfronto(url);
      const candidato = new URL(normalizzata);
      const regola = this.proxyWebcamMatchers.find(item => item.match(candidato));
      return regola ? regola.cam : null;
    } catch {
      return null;
    }
  }

  private resolveImageInput(originale: string): string {
    const cam = this.getProxyCamId(originale);

    if (!cam) {
      return originale;
    }

    return `${this.IMAGE_PROXY_BASE}${encodeURIComponent(cam)}`;
  }

  riprovaImmagine(): void {
    if (!this.mcIsBrowser) { return; }
    if (this.tipo !== 'immagine' || this.distrutto) return;
    this.annullaTimerImmagine();
    this.imageInput = this.resolveImageInput(this.urlWebcam || '');
    this.imageAttempt = 0;
    this.imageSrc = '';
    this.imageOffline = false;
    this.imageLoader = true;
    this.mcZonelessCdr.markForCheck();
    this.caricaTentativoImmagine();
  }

  private annullaTimerImmagine(): void {
    if (this.imageTimer !== null) {
      clearTimeout(this.imageTimer);
      this.imageTimer = null;
    }
  }

  private urlTentativoImmagine(originale: string, tentativo: number): string {
    if (tentativo === 1) {
      return originale;
    }

    try {
      const url = new URL(originale, this.mcIsBrowser ? document.baseURI : 'https://meteocampoli.altervista.org/');
      const usaProxy = /\/assets\/php\/webcam-proxy\.php$/i.test(url.pathname);

      if (usaProxy) {
        url.searchParams.set('_mc', `${Date.now()}-${tentativo}`);
        return url.href;
      }

      const ramsat = /(^|\.)ramsatwebcams\.it$/i.test(url.hostname);

      // Non modificare parametri di autenticazione o URL di altri fornitori.
      // Sostituiamo _mc soltanto se già presente o per Ramsat.
      if (ramsat || url.searchParams.has('_mc')) {
        if (ramsat && tentativo === 3) {
          url.searchParams.delete('d');
        }

        url.searchParams.set('_mc', `${Date.now()}-${tentativo}`);
        return url.href;
      }
    } catch {
      // Manteniamo l'indirizzo originale anche per URL non interpretabili.
    }

    return originale;
  }

  private caricaTentativoImmagine(): void {
    if (!this.mcIsBrowser || this.distrutto || this.tipo !== 'immagine') return;
    this.annullaTimerImmagine();
    this.mcReleaseV47();
    this.mcRetryPendingV47 = true;
    if (!this.mcImageVisibleV43) return;
    WebcamComponent.mcQueueV47.add(this);
    WebcamComponent.mcDrainV47();
  }

  private mcStartAttemptV47(): void {
    if (!this.mcIsBrowser) { return; }
    this.annullaTimerImmagine();
    if (this.distrutto || this.tipo !== 'immagine') return;
    if (!this.imageInput || this.imageAttempt >= this.IMAGE_MAX_ATTEMPTS) {
      this.imageOffline = true;
      this.imageLoader = false;
      this.imageSrc = this.IMAGE_OFFLINE_URL;
      this.mcReleaseV47();
      this.mcZonelessCdr.markForCheck();
      return;
    }
    const tentativo = ++this.imageAttempt;
    // MC_THUMB_V61: first attempt only; existing retry queue preserves original fallback.
    const original = this.urlTentativoImmagine(this.imageInput, tentativo);
    const url = (tentativo === 1 ? webcamThumbV61(original) : null) || original;
    // Un nuovo elemento img permette di riprovare anche con URL identico.
    this.imageSrc = '';
    this.mcZonelessCdr.markForCheck();
    this.imageTimer = setTimeout(() => {
      if (this.distrutto || this.tipo !== 'immagine' || tentativo !== this.imageAttempt) return;
      this.imageSrc = url;
      this.mcZonelessCdr.markForCheck();
      this.imageTimer = setTimeout(() => {
        if (tentativo === this.imageAttempt && this.imageLoader) {
          this.caricaTentativoImmagine();
        }
      }, tentativo === 1 && url !== original ? 8000 : this.IMAGE_TIMEOUT_MS);
    }, tentativo === 1 ? 0 : 1000);
  }

  immagineCaricata(event?: Event): void {
    if (event && (event.target as HTMLImageElement).getAttribute('src') !== this.imageSrc) return;
    if (this.tipo !== 'immagine' || !this.imageSrc || this.imageOffline) return;
    this.annullaTimerImmagine();
    this.mcReleaseV47();
    this.imageLoader = false;
    this.mcZonelessCdr.markForCheck();
  }

  errorHandler(_timeout: boolean, event?: Event): void {
    if (event && (event.target as HTMLImageElement).getAttribute('src') !== this.imageSrc) return;
    if (this.tipo !== 'immagine' || this.distrutto || this.imageOffline || !this.imageSrc) return;
    this.imageLoader = true;
    this.mcZonelessCdr.markForCheck();
    this.caricaTentativoImmagine();
  }
}
