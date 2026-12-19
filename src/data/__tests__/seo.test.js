import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { obtenerPreguntasFaq, obtenerPreguntasFaqMoto } from '../faq.js';
import { obtenerSeoMotos, URL_SEGURO_MOTOS } from '../seoMotos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../../..');
const CANONICAL_URL = 'https://www.somosmasseguros.com.ar/';

describe('SEO técnico y datos estructurados', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  it('mantiene canonical, hreflang, robots, manifest y meta description óptima en index.html', () => {
    expect(indexHtml).not.toMatch(/vercel\.app/i);
    expect(indexHtml).toContain(`<link rel="canonical" href="${CANONICAL_URL}" />`);
    expect(indexHtml).toContain(
      `<link rel="alternate" hreflang="es-AR" href="${CANONICAL_URL}" />`
    );
    expect(indexHtml).toContain('<link rel="manifest" href="/site.webmanifest" />');
    expect(indexHtml).toMatch(
      /<meta name="robots" content="[^"]*index,\s*follow[^"]*max-image-preview:large[^"]*" \/>/
    );

    const descMatch = indexHtml.match(/<meta name="description" content="([^"]+)" \/>/);
    expect(descMatch).not.toBeNull();
    expect(descMatch[1].length).toBeGreaterThanOrEqual(110);
    expect(descMatch[1].length).toBeLessThanOrEqual(160);
  });

  it('declara JSON-LD válido con FAQPage sincronizado literalmente con la UI de inicio', () => {
    const match = indexHtml.match(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
    );
    expect(match).not.toBeNull();
    const jsonLd = JSON.parse(match[1]);
    const tipos = jsonLd['@graph'].map((n) => n['@type']);

    for (const esperado of ['InsuranceAgency', 'Person', 'WebSite', 'WebPage', 'FAQPage']) {
      expect(tipos).toContain(esperado);
    }

    const faqNode = jsonLd['@graph'].find((n) => n['@type'] === 'FAQPage');
    const uiFaqs = obtenerPreguntasFaq();
    expect(faqNode.mainEntity).toHaveLength(uiFaqs.length);

    uiFaqs.forEach((item, idx) => {
      expect(faqNode.mainEntity[idx]['@type']).toBe('Question');
      expect(faqNode.mainEntity[idx].name).toBe(item.pregunta);
      expect(faqNode.mainEntity[idx].acceptedAnswer['@type']).toBe('Answer');
      expect(faqNode.mainEntity[idx].acceptedAnswer.text).toBe(item.respuesta);
    });
  });

  it('declara metadatos y JSON-LD óptimos para la landing /seguro-de-motos-cordoba', () => {
    const seoMoto = obtenerSeoMotos();
    expect(seoMoto.title.length).toBeLessThanOrEqual(65);
    expect(seoMoto.description.length).toBeGreaterThanOrEqual(110);
    expect(seoMoto.description.length).toBeLessThanOrEqual(160);
    expect(JSON.stringify(seoMoto)).not.toMatch(/vercel\.app/i);

    const tipos = seoMoto.jsonLd['@graph'].map((n) => n['@type']);
    for (const esperado of [
      'InsuranceAgency',
      'Service',
      'BreadcrumbList',
      'WebPage',
      'FAQPage'
    ]) {
      expect(tipos).toContain(esperado);
    }

    const faqNode = seoMoto.jsonLd['@graph'].find((n) => n['@type'] === 'FAQPage');
    const uiFaqsMoto = obtenerPreguntasFaqMoto();
    expect(faqNode.mainEntity).toHaveLength(uiFaqsMoto.length);

    uiFaqsMoto.forEach((item, idx) => {
      expect(faqNode.mainEntity[idx].name).toBe(item.pregunta);
      expect(faqNode.mainEntity[idx].acceptedAnswer.text).toBe(item.respuesta);
    });
  });

  it('mantiene robots.txt, sitemap.xml (home + motos) y site.webmanifest apuntando al dominio productivo', () => {
    const robots = fs.readFileSync(path.join(ROOT_DIR, 'public/robots.txt'), 'utf8');
    expect(robots).toContain(`Sitemap: ${CANONICAL_URL}sitemap.xml`);
    expect(robots).not.toMatch(/vercel\.app/i);

    const sitemap = fs.readFileSync(path.join(ROOT_DIR, 'public/sitemap.xml'), 'utf8');
    expect(sitemap).toContain(`<loc>${CANONICAL_URL}</loc>`);
    expect(sitemap).toContain(`<loc>${URL_SEGURO_MOTOS}</loc>`);
    expect(sitemap).not.toMatch(/vercel\.app/i);

    const manifestRaw = fs.readFileSync(
      path.join(ROOT_DIR, 'public/site.webmanifest'),
      'utf8'
    );
    const manifest = JSON.parse(manifestRaw);
    expect(manifest.lang).toBe('es-AR');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  });

  it('configura cleanUrls, trailingSlash: false y redirección 308 desde vercel.app en vercel.json', () => {
    const vercelConfig = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'vercel.json'), 'utf8')
    );
    expect(vercelConfig.cleanUrls).toBe(true);
    expect(vercelConfig.trailingSlash).toBe(false);

    const redir = vercelConfig.redirects?.find((r) =>
      r.has?.some((h) => h.type === 'host' && h.value === 'somosmasseguross.vercel.app')
    );
    expect(redir).toBeDefined();
    expect(redir.destination).toBe(`${CANONICAL_URL}$1`);
    expect(redir.statusCode).toBe(308);
  });
});
