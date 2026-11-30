import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { COMPANIAS } from '../companias.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../../../public');

describe('COMPANIAS', () => {
  it('incluye exactamente las 6 aseguradoras esperadas (incluida Triunfo Seguros)', () => {
    expect(COMPANIAS).toHaveLength(6);
    const nombres = COMPANIAS.map((c) => c.nombre);
    expect(nombres).toContain('Triunfo Seguros');
    expect(new Set(nombres).size).toBe(6);
  });

  it('no contiene teléfonos de grúas ni propiedad grua (landing 100% leads)', () => {
    for (const comp of COMPANIAS) {
      expect(comp).not.toHaveProperty('grua');
      expect(JSON.stringify(comp)).not.toMatch(/0800|0810|grua|grúa/i);
    }
  });

  it('referencia archivos de logo reales, válidos y CSP-safe en public/img/', () => {
    for (const comp of COMPANIAS) {
      expect(comp.logo).toMatch(/^\/img\/[a-z0-9-]+\.(png|svg|webp)$/);
      expect(comp.width).toBeGreaterThan(0);
      expect(comp.height).toBeGreaterThan(0);
      expect(comp.tag?.trim().length).toBeGreaterThan(5);

      const diskPath = path.join(PUBLIC_DIR, comp.logo.replace(/^\//, ''));
      expect(fs.existsSync(diskPath), `Falta archivo ${diskPath}`).toBe(true);

      const buf = fs.readFileSync(diskPath);
      if (diskPath.endsWith('.png')) {
        // Verifica firma real PNG (89 50 4E 47), evitando JPEGs renombrados
        expect(buf.subarray(0, 4).toString('hex')).toBe('89504e47');
      } else if (diskPath.endsWith('.svg')) {
        const svgText = buf.toString('utf8');
        expect(svgText).toContain('<svg');
        // Evita <style> inline bloqueable por CSP style-src 'self'
        expect(svgText.toLowerCase()).not.toContain('<style');
      }
    }
  });
});
