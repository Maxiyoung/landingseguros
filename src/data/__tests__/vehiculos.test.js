import { describe, expect, it } from 'vitest';
import {
  ANIO_ACTUAL,
  ANIO_MINIMO_LISTA,
  ANIOS_ANTERIORES,
  CP_POR_LOCALIDAD,
  LOCALIDADES_CORDOBA,
  MARCAS_AUTOS_AR,
  MARCAS_MOTOS_AR,
  inferirCilindradaMoto
} from '../vehiculos.js';

describe('inferirCilindradaMoto', () => {
  it('clasifica correctamente casos históricos críticos (regresión Triax 150 y Benelli 251)', () => {
    expect(inferirCilindradaMoto('Triax 150 (R2 / R3)')).toBe('Hasta 250cc');
    expect(inferirCilindradaMoto('251S')).toBe('Hasta 250cc');
    expect(inferirCilindradaMoto('TRK 251')).toBe('Hasta 250cc');
  });

  it('clasifica correctamente motos <= 250cc y > 250cc incluyendo nombres especiales y texto libre', () => {
    expect(inferirCilindradaMoto('Wave 110S')).toBe('Hasta 250cc');
    expect(inferirCilindradaMoto('XR 250 Tornado')).toBe('Hasta 250cc');
    expect(inferirCilindradaMoto('Rouser N250')).toBe('Hasta 250cc');
    expect(inferirCilindradaMoto('MT-03')).toBe('Más de 250cc');
    expect(inferirCilindradaMoto('YZF-R3')).toBe('Más de 250cc');
    expect(inferirCilindradaMoto('Africa Twin 1100')).toBe('Más de 250cc');
    expect(inferirCilindradaMoto('CB 300F Twister')).toBe('Más de 250cc');
    expect(inferirCilindradaMoto('Tornado 300 Especial')).toBe('Más de 250cc');
    expect(inferirCilindradaMoto('Wave 110 Custom')).toBe('Hasta 250cc');
  });

  it('retorna null para valores vacíos, no string o sin cilindrada detectable', () => {
    expect(inferirCilindradaMoto('')).toBeNull();
    expect(inferirCilindradaMoto(null)).toBeNull();
    expect(inferirCilindradaMoto('Scooter Eléctrico')).toBeNull();
  });

  it('infiere una cilindrada válida para el 100% de los modelos del catálogo MARCAS_MOTOS_AR', () => {
    const sinInferencia = [];
    for (const marca of MARCAS_MOTOS_AR) {
      for (const modelo of marca.modelos) {
        const cil = inferirCilindradaMoto(modelo);
        if (cil !== 'Hasta 250cc' && cil !== 'Más de 250cc') {
          sinInferencia.push(`${marca.nombre} ${modelo}`);
        }
      }
    }
    expect(sinInferencia).toEqual([]);
  });
});

describe('integridad de catálogos de vehículos y localidades', () => {
  it('mantiene piso defensivo de ANIO_ACTUAL y lista coherente de años anteriores', () => {
    expect(ANIO_ACTUAL).toBeGreaterThanOrEqual(2026);
    expect(ANIOS_ANTERIORES.length).toBe(ANIO_ACTUAL - ANIO_MINIMO_LISTA);
    expect(ANIOS_ANTERIORES[0]).toBe(String(ANIO_ACTUAL - 1));
    expect(ANIOS_ANTERIORES.at(-1)).toBe(String(ANIO_MINIMO_LISTA));
  });

  it('no tiene marcas ni modelos duplicados o vacíos en Autos y Motos', () => {
    for (const catalogo of [MARCAS_AUTOS_AR, MARCAS_MOTOS_AR]) {
      const nombresMarcas = catalogo.map((m) => m.nombre);
      expect(new Set(nombresMarcas).size).toBe(nombresMarcas.length);

      for (const marca of catalogo) {
        expect(marca.nombre.trim().length).toBeGreaterThan(0);
        expect(marca.modelos.length).toBeGreaterThan(0);
        expect(new Set(marca.modelos).size).toBe(marca.modelos.length);
        for (const modelo of marca.modelos) {
          expect(modelo.trim().length).toBeGreaterThan(0);
          expect(modelo).not.toMatch(/Tunning/i);
        }
      }
    }
  });

  it('sincroniza LOCALIDADES_CORDOBA con códigos postales válidos de 4 dígitos', () => {
    expect(LOCALIDADES_CORDOBA).toEqual(Object.keys(CP_POR_LOCALIDAD));
    expect(LOCALIDADES_CORDOBA).toContain('Córdoba Capital');
    for (const cp of Object.values(CP_POR_LOCALIDAD)) {
      expect(cp).toMatch(/^\d{4}$/);
    }
  });
});
