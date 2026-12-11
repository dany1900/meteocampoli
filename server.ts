
import 'zone.js/node';

import {CommonEngine} from '@angular/ssr/node';

import express from 'express';

import {join} from 'path';

import {existsSync} from 'fs';

import {AppServerModule} from './src/main.server';

import {APP_BASE_HREF} from '@angular/common';

// =====================================================
// METEO CAMPOLI - ANGULAR UNIVERSAL SERVER
// =====================================================

export function app(): express.Express {

  const server = express();

  const distFolder = join(
    process.cwd(),
    'dist/meteocampoli/browser'
  );

  const indexHtml = existsSync(
    join(distFolder, 'index.original.html')
  )
    ? 'index.original.html'
    : 'index.html';

  // ===================================================
  // ANGULAR EXPRESS ENGINE
  // ===================================================

  const engine = new CommonEngine();

  server.set('view engine', 'html');

  server.set('views', distFolder);

  server.disable('x-powered-by');

  // ===================================================
  // FILE STATICI
  // ===================================================

  server.get(
    '*.*',
    express.static(distFolder, {
      maxAge: '1y',
      index: false
    })
  );

  // ===================================================
  // ANGULAR UNIVERSAL
  // ===================================================

  server.get('*', (req, res, next) => {
    engine.render({
      bootstrap: AppServerModule,
      documentFilePath: join(distFolder, indexHtml),
      url: req.protocol + '://' + req.get('host') + req.originalUrl,
      publicPath: distFolder,
      providers: [{provide: APP_BASE_HREF, useValue: req.baseUrl || '/'}]
    }).then(html => res.send(html)).catch(next);
  });

  return server;

}

// =====================================================
// AVVIO SERVER NODE
// =====================================================

function run(): void {

  const port = process.env.PORT || 4000;

  const server = app();

  server.listen(port, () => {

    console.log(
      `Meteo Campoli SSR server listening on http://localhost:${port}`
    );

  });

}

// =====================================================
// COMPATIBILITA WEBPACK / ANGULAR UNIVERSAL
// =====================================================

declare const __non_webpack_require__: NodeRequire;

const mainModule = __non_webpack_require__.main;

const moduleFilename =
  mainModule && mainModule.filename || '';

if (
  moduleFilename === __filename ||
  moduleFilename.includes('iisnode')
) {

  run();

}

export * from './src/main.server';
