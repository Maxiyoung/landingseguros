import { describe, expect, it } from 'vitest';
import { COBERTURAS_POR_RAMO } from '../coberturas.js';

describe('COBERTURAS_POR_RAMO', () => {
  it('define 3 planes ordenados (niveles 1, 2 y 3) con exactamente 1 destacado por ramo', () => {
    for (const ramo of ['auto', 'moto']) {
      const planes = COBERTURAS_POR_RAMO[ramo];
      expect(planes).toHaveLength(3);

      const destacados = planes.filter((p) => p.destacado);
      expect(destacados).toHaveLength(1);
      expect(destacados[0].tagDestacado).toBeTruthy();

      const niveles = planes.map((p) => p.nivel).sort();
      expect(niveles).toEqual([1, 2, 3]);

      const ordenes = planes.map((p) => p.ordenDesktop).sort();
      expect(ordenes).toEqual([1, 2, 3]);

      for (const plan of planes) {
        expect(plan.valor.trim().length).toBeGreaterThan(0);
        expect(plan.labelSelect.trim().length).toBeGreaterThan(0);
        expect(plan.titulo.trim().length).toBeGreaterThan(0);
        expect(plan.botonTexto.trim().length).toBeGreaterThan(0);
        expect(plan.items.length).toBeGreaterThanOrEqual(3);
      }
    }
  });
});
