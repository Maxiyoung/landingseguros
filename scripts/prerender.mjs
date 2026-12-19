import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { obtenerSeoMotos } from '../src/data/seoMotos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SSR_DIR = path.join(ROOT_DIR, 'dist-ssr');
const INDEX_PATH = path.join(DIST_DIR, 'index.html');
const MOTO_OUT_DIR = path.join(DIST_DIR, 'seguro-de-motos-cordoba');
const MOTO_INDEX_PATH = path.join(MOTO_OUT_DIR, 'index.html');

const COMPANIAS_REQUERIDAS = [
  'Galicia Seguros',
  'Mercantil Andina',
  'Provincia Seguros',
  'Sancor Seguros',
  'El Norte Seguros',
  'Triunfo Seguros',
  'Nación Seguros',
  'Mapfre Seguros',
  'Cooperación Seguros'
];

function escapeAttr(texto) {
  return texto.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
}

function assertRenderedHtml(label, appHtml, extraTokens = []) {
  if (!appHtml || !appHtml.includes('<h1')) {
    throw new Error(`Prerender [${label}] falló: HTML generado vacío o sin <h1>.`);
  }
  for (const required of [...COMPANIAS_REQUERIDAS, ...extraTokens]) {
    if (!appHtml.includes(required)) {
      throw new Error(`Prerender [${label}] falló: falta "${required}" en el HTML generado.`);
    }
  }
  if (/\sstyle\s*=/i.test(appHtml)) {
    throw new Error(
      `Prerender [${label}] falló: se detectó un atributo style="" incompatible con CSP.`
    );
  }
}

function buildMotoDocument(baseTemplate, motoHtml) {
  const seo = obtenerSeoMotos();
  const jsonLdString = JSON.stringify(seo.jsonLd, null, 2);

  let doc = baseTemplate;
  const replacements = [
    [
      /<title>[\s\S]*?<\/title>/,
      `<title>${seo.title}</title>`,
      'title'
    ],
    [
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escapeAttr(seo.description)}" />`,
      'meta description'
    ],
    [
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${seo.canonicalUrl}" />`,
      'canonical'
    ],
    [
      /<link rel="alternate" hreflang="es-AR" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="es-AR" href="${seo.canonicalUrl}" />`,
      'hreflang es-AR'
    ],
    [
      /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/,
      `<link rel="alternate" hreflang="x-default" href="${seo.canonicalUrl}" />`,
      'hreflang x-default'
    ],
    [
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${seo.canonicalUrl}" />`,
      'og:url'
    ],
    [
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escapeAttr(seo.ogTitle)}" />`,
      'og:title'
    ],
    [
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${escapeAttr(seo.ogDescription)}" />`,
      'og:description'
    ],
    [
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escapeAttr(seo.ogTitle)}" />`,
      'twitter:title'
    ],
    [
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${escapeAttr(seo.ogDescription)}" />`,
      'twitter:description'
    ],
    [
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">\n${jsonLdString}\n    </script>`,
      'JSON-LD'
    ],
    [
      '<div id="root"></div>',
      `<div id="root">${motoHtml}</div>`,
      'root'
    ]
  ];

  for (const [pattern, value, label] of replacements) {
    const matched = typeof pattern === 'string' ? doc.includes(pattern) : pattern.test(doc);
    if (!matched) {
      throw new Error(`Prerender [moto] falló: no se encontró el bloque "${label}" en el template.`);
    }
    doc = doc.replace(pattern, () => value);
  }

  return doc;
}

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

  const baseTemplate = fs.readFileSync(INDEX_PATH, 'utf8');
  if (!baseTemplate.includes('<div id="root"></div>')) {
    throw new Error('Prerender falló: no se encontró <div id="root"></div> en dist/index.html.');
  }

  // 1. Home (/)
  const homeHtml = render('home');
  assertRenderedHtml('home', homeHtml, ['Resolvé tus dudas antes de cotizar']);
  const finalHome = baseTemplate.replace(
    '<div id="root"></div>',
    () => `<div id="root">${homeHtml}</div>`
  );
  fs.writeFileSync(INDEX_PATH, finalHome, 'utf8');

  // 2. Landing dedicada SEO de motos (/seguro-de-motos-cordoba)
  const motoHtml = render('moto');
  assertRenderedHtml('moto', motoHtml, [
    'Seguro de motos barato en Córdoba',
    'Responsabilidad Civil',
    '110cc',
    '¿Cuál es el seguro de moto más barato para circular en Córdoba?'
  ]);
  const finalMoto = buildMotoDocument(baseTemplate, motoHtml);
  fs.mkdirSync(MOTO_OUT_DIR, { recursive: true });
  fs.writeFileSync(MOTO_INDEX_PATH, finalMoto, 'utf8');

  console.log(
    `Prerender SSG OK — home: ${homeHtml.length} bytes | seguro-de-motos-cordoba: ${motoHtml.length} bytes`
  );
} finally {
  fs.rmSync(SSR_DIR, { recursive: true, force: true });
}
