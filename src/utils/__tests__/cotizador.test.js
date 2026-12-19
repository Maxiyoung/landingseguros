import { describe, expect, it } from 'vitest';
import {
  createDefaultFormData,
  esOtroAnioValido,
  getRamoFromSearchAndHash,
  normalizeDraftFormData,
  validarCotizacion
} from '../cotizador.js';
import { COBERTURAS_POR_RAMO } from '../../data/coberturas.js';
import { PRODUCTOR } from '../../config.js';

describe('esOtroAnioValido', () => {
  it('acepta años enteros entre 1950 y 1994 inclusive', () => {
    expect(esOtroAnioValido('1950')).toBe(true);
    expect(esOtroAnioValido('1994')).toBe(true);
    expect(esOtroAnioValido(' 1988 ')).toBe(true);
    expect(esOtroAnioValido(1975)).toBe(true);
  });

  it('rechaza límites fuera de rango, textos, decimales y valores vacíos', () => {
    expect(esOtroAnioValido('1949')).toBe(false);
    expect(esOtroAnioValido('1995')).toBe(false);
    expect(esOtroAnioValido('2026')).toBe(false);
    expect(esOtroAnioValido('1990.5')).toBe(false);
    expect(esOtroAnioValido('19a0')).toBe(false);
    expect(esOtroAnioValido('90')).toBe(false);
    expect(esOtroAnioValido('')).toBe(false);
    expect(esOtroAnioValido(null)).toBe(false);
    expect(esOtroAnioValido(undefined)).toBe(false);
  });
});

describe('getRamoFromSearchAndHash', () => {
  it('detecta ramo desde query string ?ramo= y prioriza query sobre hash', () => {
    expect(getRamoFromSearchAndHash('?ramo=moto', '')).toBe('moto');
    expect(getRamoFromSearchAndHash('?ramo=motos', '')).toBe('moto');
    expect(getRamoFromSearchAndHash('?ramo=auto', '#moto')).toBe('auto');
    expect(getRamoFromSearchAndHash('?ramo=AUTOS', '')).toBe('auto');
  });

  it('detecta ramo desde hash y retorna null para valores desconocidos', () => {
    expect(getRamoFromSearchAndHash('', '#moto')).toBe('moto');
    expect(getRamoFromSearchAndHash('', '#motos')).toBe('moto');
    expect(getRamoFromSearchAndHash('', '#auto')).toBe('auto');
    expect(getRamoFromSearchAndHash('?utm_source=ig', '#preguntas')).toBeNull();
  });
});

describe('normalizeDraftFormData', () => {
  it('retorna defaults limpios ante borradores corruptos, arrays o primitivos', () => {
    const defaults = createDefaultFormData();
    expect(normalizeDraftFormData(null)).toEqual(defaults);
    expect(normalizeDraftFormData(undefined)).toEqual(defaults);
    expect(normalizeDraftFormData([])).toEqual(defaults);
    expect(normalizeDraftFormData('corrupto')).toEqual(defaults);
  });

  it('sanitiza tipos inválidos y aplica whitelists de uso, cilindrada y cobertura sin lanzar TypeError', () => {
    const corrupto = {
      auto: {
        marca: 123,
        otraMarca: ['array'],
        modelo: null,
        otroModelo: { nested: true },
        version: 'Active',
        anio: '2022',
        otroAnio: false,
        uso: 'UsoInventado'
      },
      moto: ['no-es-objeto'],
      gnc: 'si',
      cilindrada: '1000cc Invalido',
      localidad: '   ',
      otraLocalidad: 999,
      cobertura: {
        auto: 'PlanInexistente',
        moto: 'Quiero asesoramiento'
      }
    };

    const result = normalizeDraftFormData(corrupto);
    expect(result.auto.marca).toBe('');
    expect(result.auto.otraMarca).toBe('');
    expect(result.auto.modelo).toBe('');
    expect(result.auto.otroModelo).toBe('');
    expect(result.auto.version).toBe('Active');
    expect(result.auto.anio).toBe('2022');
    expect(result.auto.uso).toBe('Particular');
    expect(result.moto).toEqual(createDefaultFormData().moto);
    expect(result.gnc).toBe(false);
    expect(result.cilindrada).toBe('Hasta 250cc');
    expect(result.localidad).toBe(PRODUCTOR.localidadDefault);
    expect(result.otraLocalidad).toBe('');
    expect(result.cobertura.auto).toBe(COBERTURAS_POR_RAMO.auto[0].valor);
    expect(result.cobertura.moto).toBe('Quiero asesoramiento');
  });

  it('conserva un borrador válido completo', () => {
    const valido = {
      auto: {
        marca: 'Fiat',
        otraMarca: '',
        modelo: 'Cronos',
        otroModelo: '',
        version: 'Drive 1.3',
        anio: '2024',
        otroAnio: '',
        uso: 'Comercial / Apps'
      },
      moto: createDefaultFormData().moto,
      gnc: true,
      cilindrada: 'Más de 250cc',
      localidad: 'Río Cuarto',
      otraLocalidad: '',
      cobertura: {
        auto: 'Todo Riesgo con Franquicia',
        moto: 'Responsabilidad Civil Moto'
      }
    };

    expect(normalizeDraftFormData(valido)).toEqual(valido);
  });
});

describe('validarCotizacion', () => {
  it('marca marca y año como requeridos en el formulario Auto vacío (localidad viene precargada)', () => {
    const errors = validarCotizacion('auto', createDefaultFormData());
    expect(errors).toEqual({ marca: true, anio: true });
    expect(errors).not.toHaveProperty('localidad');
  });

  it('rechaza valores compuestos solo por emojis o símbolos Markdown en campos libres', () => {
    const data = createDefaultFormData();
    data.auto = {
      ...data.auto,
      marca: 'OTRA',
      otraMarca: '🚗🔥',
      otroModelo: '***',
      anio: '2024'
    };
    data.localidad = 'OTRA';
    data.otraLocalidad = '📍 ___';

    expect(validarCotizacion('auto', data)).toEqual({
      otraMarca: true,
      modelo: true,
      otraLocalidad: true
    });
  });

  it('valida rango de otroAnio correctamente', () => {
    const data = createDefaultFormData();
    data.auto = {
      ...data.auto,
      marca: 'Fiat',
      modelo: 'Cronos',
      anio: 'OTRO',
      otroAnio: '1940'
    };
    expect(validarCotizacion('auto', data)).toEqual({ otroAnio: true });

    data.auto.otroAnio = '1992';
    expect(validarCotizacion('auto', data)).toEqual({});
  });

  it('acepta un formulario Auto de catálogo y un formulario Moto OTRA/OTRO válidos', () => {
    const autoData = createDefaultFormData();
    autoData.auto = {
      ...autoData.auto,
      marca: 'Toyota',
      modelo: 'Corolla',
      anio: '2024'
    };
    expect(validarCotizacion('auto', autoData)).toEqual({});

    const motoData = createDefaultFormData();
    motoData.moto = {
      ...motoData.moto,
      marca: 'OTRA',
      otraMarca: 'Triumph',
      otroModelo: 'Speed 400',
      anio: '2025'
    };
    motoData.localidad = 'OTRA';
    motoData.otraLocalidad = 'Alta Gracia';
    expect(validarCotizacion('moto', motoData)).toEqual({});
  });
});
