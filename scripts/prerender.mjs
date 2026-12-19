import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');

try {
  await build({
    root: ROOT_DIR,
    build: {
      ssr: 'src/entry-server.jsx',
      outDir: 'dist-ssr',
      emptyOutDir: true
    },
    logLevel: 'silent'
  });

  const serverEntryUrl = pathToFileURL(path.join(SSR_DIR, 'entry-server.js')).href;
  const { render } = await import(serverEntryUrl);
  const appHtml = render();

  if (!appHtml || !appHtml.includes('<h1')) {
    throw new Error('Prerender falló: HTML generado vacío o sin <h1>.');
  }

  for (const required of [
    'Galicia Seguros',
    'Mercantil Andina',
    'Provincia Seguros',
    'Sancor Seguros',
    'El Norte Seguros',
    'Triunfo Seguros',
    'Nación Seguros',
    'Mapfre Seguros',
    'Cooperación Seguros',
    'Resolvé tus dudas antes de cotizar'
  ]) {
    if (!appHtml.includes(required)) {
      throw new Error(`Prerender falló: falta "${required}" en el HTML generado.`);
    }
  }

  if (/\sstyle\s*=/i.test(appHtml)) {
    throw new Error('Prerender falló: se detectó un atributo style="" incompatible con CSP.');
  }

  const template = fs.readFileSync(INDEX_PATH, 'utf8');
  if (!template.includes('<div id="root"></div>')) {
    throw new Error('Prerender falló: no se encontró <div id="root"></div> en dist/index.html.');
  }

  const finalHtml = template.replace(
    '<div id="root"></div>',
    () => `<div id="root">${appHtml}</div>`
  );
  fs.writeFileSync(INDEX_PATH, finalHtml, 'utf8');
  console.log(`Prerender SSG OK (${appHtml.length} bytes inyectados en dist/index.html)`);
} finally {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}
