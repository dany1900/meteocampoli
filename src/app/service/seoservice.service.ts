import {Inject, Injectable, DOCUMENT} from '@angular/core';

import {Meta, Title} from '@angular/platform-browser';
import {ActivatedRoute, NavigationEnd, Router} from '@angular/router';
import {Subscription} from 'rxjs';

import {
  SEO_PAGES,
  SEO_SITE_URL,
  SEO_SITE_NAME,
  SEO_DEFAULT_IMAGE,
  SEO_DEFAULT_TITLE,
  SEO_DEFAULT_DESCRIPTION
} from './seo-config';

@Injectable({
  providedIn: 'root'
})
export class SEOService {

  private navigationSubscription: Subscription;

  constructor(
    private titleService: Title,
    private meta: Meta,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    @Inject(DOCUMENT) private dom: Document
  ) {
  }

  // ==================================================
  // INIZIALIZZAZIONE SEO AUTOMATICA
  // ==================================================

  initialize(): void {

    if (this.navigationSubscription) {
      return;
    }

    this.navigationSubscription =
      this.router.events.subscribe(event => {

        if (event instanceof NavigationEnd) {

          this.applyRouteSEO(event.urlAfterRedirects);

        }

      });

    if (this.router.navigated) {
      this.applyRouteSEO(this.router.url);
    }

  }

  // ==================================================
  // CONFIGURAZIONE SEO PER ROUTE
  // ==================================================

  applyRouteSEO(url: string): void {

    const path = this.normalizePath(url);

    let route = this.activatedRoute;

    while (route.firstChild) {
      route = route.firstChild;
    }

    if (
      route.snapshot.routeConfig &&
      route.snapshot.routeConfig.path === '**'
    ) {

      this.setPageNotFound();

      return;

    }

    const config = SEO_PAGES[path];

    this.removeStructuredData('seo-page-structured-data');
    this.removeStructuredData('seo-breadcrumb');
    this.removeStructuredData('seo-website');
    this.removeStructuredData('seo-organization');

    if (!config) {

      this.updateMetaInfo(
        route.snapshot.data['title'],
        route.snapshot.data['description'],
        '',
        path,
        SEO_DEFAULT_IMAGE
      );

      return;

    }

    this.applyMetadata(
      config.title,
      config.description,
      path,
      config.image || SEO_DEFAULT_IMAGE,
      config.index !== false
    );

    this.applyStructuredData(path);

  }

  // ==================================================
  // COMPATIBILITA CON I COMPONENTI ESISTENTI
  // ==================================================

  updateMetaInfo(
    title?: string,
    description?: string,
    keywords?: string,
    url?: string,
    image?: string
  ): void {

    const path = this.getCurrentPath();

    const config = SEO_PAGES[path];

    if (config) {

      this.applyMetadata(
        config.title,
        config.description,
        path,
        config.image || image || SEO_DEFAULT_IMAGE,
        config.index !== false
      );

      return;

    }

    this.applyMetadata(
      this.normalizeText(title) || SEO_DEFAULT_TITLE,
      this.normalizeText(description) || SEO_DEFAULT_DESCRIPTION,
      path,
      image || SEO_DEFAULT_IMAGE,
      true
    );

  }

  updateTitle(title?: string): void {

    const config = SEO_PAGES[this.getCurrentPath()];

    const pageTitle = config
      ? config.title
      : this.normalizeText(title) || SEO_DEFAULT_TITLE;

    if (this.titleService.getTitle() !== pageTitle) {
      this.titleService.setTitle(pageTitle);
    }

    this.setMetaProperty('og:title', pageTitle);

    this.setMetaName('twitter:title', pageTitle);

  }

  // ==================================================
  // METADATI PRINCIPALI
  // ==================================================

  private applyMetadata(
    title: string,
    description: string,
    path: string,
    image: string,
    index: boolean
  ): void {

    const canonical = this.publicPageURL(path);

    const imageUrl =
      this.normalizeImageURL(image) || SEO_DEFAULT_IMAGE;

    if (this.titleService.getTitle() !== title) {
      this.titleService.setTitle(title);
    }

    this.setMetaName('description', description);

    this.removeMetaName('keywords');

    this.setRobots(index, true);

    this.writeCanonical(canonical);

    // OPEN GRAPH

    this.setMetaProperty('og:locale', 'it_IT');

    this.setMetaProperty('og:type', 'website');

    this.setMetaProperty('og:title', title);

    this.setMetaProperty('og:description', description);

    this.setMetaProperty('og:site_name', SEO_SITE_NAME);

    this.setMetaProperty('og:image', imageUrl);

    this.setMetaProperty('og:image:alt', SEO_SITE_NAME);

    // TWITTER / X

    this.setMetaName('twitter:card', 'summary_large_image');

    this.setMetaName('twitter:title', title);

    this.setMetaName('twitter:description', description);

    this.setMetaName('twitter:image', imageUrl);

  }

  // ==================================================
  // CANONICAL
  // ==================================================

  setCanonicalURL(url?: string): void {

    // La route realmente visualizzata ha precedenza
    // sui vecchi URL passati dai singoli componenti.

    const path = this.getCurrentPath();

    this.writeCanonical(this.publicPageURL(path));

  }

  private writeCanonical(url: string): void {

    const links = this.dom.head.querySelectorAll(
      'link[rel="canonical"]'
    );

    let canonical: HTMLLinkElement;

    if (links.length > 0) {

      canonical = links[0] as HTMLLinkElement;

      for (let i = 1; i < links.length; i++) {

        const duplicate = links[i];

        if (duplicate.parentNode) {
          duplicate.parentNode.removeChild(duplicate);
        }

      }

    } else {

      canonical = this.dom.createElement('link');

      canonical.setAttribute('rel', 'canonical');

      this.dom.head.appendChild(canonical);

    }

    if (canonical.getAttribute('href') !== url) {
      canonical.setAttribute('href', url);
    }

    this.setMetaProperty('og:url', url);

  }

  cleanCanonicalUrl(): void {

    const links = this.dom.head.querySelectorAll(
      'link[rel="canonical"]'
    );

    // Mantiene la compatibilita con i componenti
    // che richiamano ancora questo metodo.
    // Elimina solamente eventuali canonical duplicati.

    for (let i = 1; i < links.length; i++) {

      if (links[i].parentNode) {
        links[i].parentNode.removeChild(links[i]);
      }

    }

  }

  private removeCanonical(): void {

    this.dom.head
      .querySelectorAll('link[rel="canonical"]')
      .forEach(link => {

        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }

      });

  }

  // ==================================================
  // ROBOTS
  // ==================================================

  setRobots(
    index: boolean = true,
    follow: boolean = true
  ): void {

    const directives = [
      index ? 'index' : 'noindex',
      follow ? 'follow' : 'nofollow'
    ];

    if (index) {

      directives.push(
        'max-image-preview:large',
        'max-snippet:-1',
        'max-video-preview:-1'
      );

    }

    this.setMetaName(
      'robots',
      directives.join(', ')
    );

  }

  // ==================================================
  // PAGINA NON TROVATA
  // ==================================================

  setPageNotFound(): void {

    const title = 'Pagina non trovata | Meteo Campoli';

    const description =
      'La pagina richiesta non è disponibile. ' +
      'Torna alle sezioni di Meteo Campoli.';

    if (this.titleService.getTitle() !== title) {
      this.titleService.setTitle(title);
    }

    this.setMetaName('description', description);

    this.removeMetaName('keywords');

    this.setRobots(false, true);

    this.removeCanonical();

    this.setMetaProperty('og:title', title);

    this.setMetaProperty('og:description', description);

    this.setMetaProperty(
      'og:url',
      SEO_SITE_URL + this.getCurrentPath()
    );

    this.setMetaName('twitter:title', title);

    this.setMetaName('twitter:description', description);

    this.removeStructuredData('seo-page-structured-data');
    this.removeStructuredData('seo-breadcrumb');
    this.removeStructuredData('seo-website');
    this.removeStructuredData('seo-organization');

  }

  // ==================================================
  // DATI STRUTTURATI JSON-LD
  // ==================================================

  private applyStructuredData(path: string): void {

    const config = SEO_PAGES[path];

    if (!config) {
      return;
    }

    const canonical = this.publicPageURL(path);

    if (path === '/dati-attuali') {

      this.setStructuredData({

        '@context': 'https://schema.org',

        '@type': 'WebSite',

        '@id': SEO_SITE_URL + '/#website',

        name: SEO_SITE_NAME,

        url: SEO_SITE_URL + '/',

        inLanguage: 'it-IT'

      }, 'seo-website');

      this.setStructuredData({

        '@context': 'https://schema.org',

        '@type': 'Organization',

        '@id': SEO_SITE_URL + '/#organization',

        name: SEO_SITE_NAME,

        url: SEO_SITE_URL + '/'

      }, 'seo-organization');

    }

    this.setStructuredData({

      '@context': 'https://schema.org',

      '@type': 'WebPage',

      '@id': canonical + '#webpage',

      url: canonical,

      name: config.title,

      description: config.description,

      inLanguage: 'it-IT',

      isPartOf: {

        '@type': 'WebSite',

        '@id': SEO_SITE_URL + '/#website',

        name: SEO_SITE_NAME,

        url: SEO_SITE_URL + '/'

      }

    }, 'seo-page-structured-data');

    if (path !== '/dati-attuali') {

      this.setBreadcrumb([

        {
          name: 'Home',
          url: '/dati-attuali'
        },

        {
          name: config.breadcrumb,
          url: path
        }

      ]);

    }

  }

  setStructuredData(
    data: object,
    id: string = 'seo-page-structured-data'
  ): void {

    this.removeStructuredData(id);

    const script = this.dom.createElement('script');

    script.id = id;

    script.type = 'application/ld+json';

    script.textContent = JSON.stringify(data)
      .replace(/</g, '\\u003c');

    this.dom.head.appendChild(script);

  }

  removeStructuredData(
    id: string = 'seo-page-structured-data'
  ): void {

    const script = this.dom.getElementById(id);

    if (script && script.parentNode) {

      script.parentNode.removeChild(script);

    }

  }

  setBreadcrumb(
    items: Array<{name: string; url: string}>
  ): void {

    if (!items || items.length < 2) {

      this.removeStructuredData('seo-breadcrumb');

      return;

    }

    this.setStructuredData({

      '@context': 'https://schema.org',

      '@type': 'BreadcrumbList',

      itemListElement: items.map((item, index) => ({

        '@type': 'ListItem',

        position: index + 1,

        name: item.name,

        item: this.publicPageURL(this.normalizePath(item.url))

      }))

    }, 'seo-breadcrumb');

  }

  // ==================================================
  // GESTIONE META TAG SENZA DUPLICATI
  // ==================================================

  private setMetaName(
    name: string,
    content: string
  ): void {
    this.setMetaValue('name', name, content);
  }

  private setMetaProperty(
    property: string,
    content: string
  ): void {
    this.setMetaValue('property', property, content);
  }

  // MC_V54: read each meta selector once and avoid unchanged DOM writes.
  private setMetaValue(
    attribute: 'name' | 'property',
    key: string,
    content: string
  ): void {
    const tags = this.meta.getTags(attribute + '="' + key + '"');
    const first = tags[0];

    if (!first) {
      this.meta.addTag({[attribute]: key, content}, true);
      return;
    }

    if (first.getAttribute('content') !== content) {
      first.setAttribute('content', content);
    }

    for (let i = 1; i < tags.length; i++) {
      this.meta.removeTagElement(tags[i]);
    }
  }

  private removeMetaName(name: string): void {

    this.meta.getTags(
      'name="' + name + '"'
    ).forEach(tag => {

      this.meta.removeTagElement(tag);

    });

  }

  // ==================================================
  // NORMALIZZAZIONE URL
  // ==================================================

  private getCurrentPath(): string {

    const navigation =
      this.router.getCurrentNavigation();

    if (navigation && navigation.finalUrl) {

      return this.normalizePath(
        this.router.serializeUrl(navigation.finalUrl)
      );

    }

    return this.normalizePath(
      this.router.url || '/dati-attuali'
    );

  }

  // MC_MAP_CANONICAL_V34_4
  private publicPageURL(path: string): string {
    return SEO_SITE_URL + path + (path === '/webcam/mappa' || path === '/stazioni-meteo/mappa' ? '/' : '');
  }

  private normalizePath(url?: string): string {

    let value = this.normalizeText(url) || '/dati-attuali';

    value = value.replace(
      /^(https?:\/\/)?(www\.)?meteocampoli\.altervista\.org/i,
      ''
    );

    value = value.split('?')[0].split('#')[0];

    value = '/' + value.replace(/^\/+/, '');

    value = value.replace(/\/{2,}/g, '/');

    if (value.length > 1) {

      value = value.replace(/\/+$/, '');

    }

    if (
      value === '/' ||
      value === '/index.htm' ||
      value === '/index.html'
    ) {

      return '/dati-attuali';

    }

    return value;

  }

  private normalizeImageURL(image?: string): string {

    if (!image) {

      return SEO_DEFAULT_IMAGE;

    }

    try {

      const value = new URL(
        image,
        SEO_SITE_URL + '/'
      );

      if (
        value.hostname ===
        'www.meteocampoli.altervista.org' ||

        value.hostname ===
        'meteocampoli.altervista.org'
      ) {

        value.protocol = 'https:';

        value.hostname =
          'meteocampoli.altervista.org';

      }

      if (value.protocol !== 'https:') {

        return SEO_DEFAULT_IMAGE;

      }

      return value.toString();

    } catch (error) {

      return SEO_DEFAULT_IMAGE;

    }

  }

  private normalizeText(value?: string): string {

    return typeof value === 'string'
      ? value.replace(/\s+/g, ' ').trim()
      : '';

  }

}
