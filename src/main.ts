import {enableProdMode} from '@angular/core';
import {platformBrowser} from '@angular/platform-browser';
import {AppModule} from './app/app.module';
import {environment} from './environments/environment';

if (environment.production) { enableProdMode(); }

function bootstrap(): void {
  platformBrowser().bootstrapModule(AppModule).catch(error => {
    console.error('Errore inizializzazione Meteo Campoli:', error);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, {once: true, passive: true});
} else {
  bootstrap();
}
