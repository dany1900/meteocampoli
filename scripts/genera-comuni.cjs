
/**
 * Meteo Campoli
 * Genera il mapping locale comune -> provincia.
 * Richiede Node.js e accesso a Internet solo durante la generazione.
 */

const fs = require('node:fs');
const path = require('node:path');
const https = require('node:https');

const URL_CSV =
  'https://raw.githubusercontent.com/opendatasicilia/comuni-italiani/main/dati/comuni.csv';

const DEST = path.join(
  __dirname,
  '..',
  'src',
  'app',
  'stazioni-meteo',
  'italia-meteo',
  'comuni-italia.generated.ts'
);

function scarica(url, redirect = 0) {
  return new Promise((resolve, reject) => {
    if (redirect > 4) {
      return reject(new Error('Troppi redirect'));
    }

    https.get(
      url,
      {
        headers: {
          'User-Agent': 'MeteoCampoli-mapping/1.0'
        }
      },
      res => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
          const next = res.headers.location;
          res.resume();

          if (!next) {
            return reject(new Error('Redirect senza URL'));
          }

          return resolve(
            scarica(new URL(next, url).toString(), redirect + 1)
          );
        }

        if (res.statusCode !== 200) {
          res.resume();
          return reject(
            new Error('Download CSV HTTP ' + res.statusCode)
          );
        }

        let content = '';
        res.setEncoding('utf8');

        res.on('data', chunk => {
          content += chunk;

          if (content.length > 4000000) {
            res.destroy(new Error('CSV troppo grande'));
          }
        });

        res.on('end', () => resolve(content));
        res.on('error', reject);
      }
    ).on('error', reject);
  });
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;

  text = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (ch === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = !quoted;
      }
    } else if (ch === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((ch === '\n' || ch === '\r') && !quoted) {
      if (ch === '\r' && text[i + 1] === '\n') {
        i++;
      }

      row.push(cell);

      if (row.some(x => x.trim())) {
        rows.push(row);
      }

      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (quoted) {
    throw new Error('CSV con virgolette non chiuse');
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function norma(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[^a-z0-9]/g, '');
}

(async () => {
  const csv = await scarica(URL_CSV);
  const rows = parseCSV(csv);

  const header = rows.shift().map(x => x.trim());
  const pos = x => header.indexOf(x);

  for (const col of ['comune', 'sigla', 'den_reg']) {
    if (pos(col) < 0) {
      throw new Error('Colonna mancante: ' + col);
    }
  }

  const map = Object.create(null);
  let n = 0;

  for (const row of rows) {
    const comune = norma(row[pos('comune')]);
    const regione = norma(row[pos('den_reg')]);
    const sigla = String(row[pos('sigla')] || '')
      .trim()
      .toUpperCase();

    if (
      !comune ||
      !regione ||
      !/^[A-Z]{2}$/.test(sigla)
    ) {
      continue;
    }

    const key = regione + ':' + comune;

    if (map[key] && map[key] !== sigla) {
      console.warn('Comune ambiguo, ignorato:', key);
      delete map[key];
      continue;
    }

    map[key] = sigla;
    n++;
  }

  if (n < 7000) {
    throw new Error(
      'Poche righe valide: ' + n + '. File non scritto.'
    );
  }

  const groups = Object.create(null);
  for (const [key, sigla] of Object.entries(map)) {
    const [regione, comune] = key.split(':');
    const province = groups[regione] ||= Object.create(null);
    (province[sigla] ||= []).push(comune);
  }
  for (const province of Object.values(groups)) {
    for (const sigla of Object.keys(province)) {
      province[sigla] = province[sigla].join(',');
    }
  }

  const out = [
    '/** File generato automaticamente: NON modificare a mano. */',
    '/** Fonte: ' + URL_CSV + ' */',
    'export const COMUNI_PER_REGIONE: Readonly<Record<string, Readonly<Record<string, string>>>> =',
    JSON.stringify(groups, null, 2) + ';',
    ''
  ].join('\n');

  fs.mkdirSync(path.dirname(DEST), {
    recursive: true
  });

  fs.writeFileSync(DEST, out, 'utf8');

  console.log('Generato:', DEST);
  console.log(
    'Comuni validi:', n,
    'Voci distinte:', Object.keys(map).length
  );
})().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
