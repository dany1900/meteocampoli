import {enableProdMode} from '@angular/core';
import {platformBrowserDynamic} from '@angular/platform-browser-dynamic';
import {AppModule} from './app/app.module';
import {environment} from './environments/environment';

if (environment.production) { enableProdMode(); }

function bootstrap(): void {
  platformBrowserDynamic().bootstrapModule(AppModule).catch(error => {
    console.error('Errore inizializzazione Meteo Campoli:', error);
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, {once: true, passive: true});
} else {
  bootstrap();
}
