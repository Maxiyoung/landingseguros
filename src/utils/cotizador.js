import { COBERTURAS_POR_RAMO } from '../data/coberturas.js';
import { ANIO_MINIMO_LISTA } from '../data/vehiculos.js';
import { LIMITES_FORMULARIO, PRODUCTOR } from '../config.js';
import { sanitizarCampoTexto } from './whatsapp.js';

export const DRAFT_STORAGE_KEY = 'somosmas_cotizador_draft_v1';
export const DRAFT_SCHEMA_VERSION = 1;

export const VALID_USOS = new Set(['Particular', 'Comercial / Apps']);
export const VALID_CILINDRADAS = new Set(['Hasta 250cc', 'Más de 250cc']);
export const VALID_COBERTURAS = {
  auto: new Set([
    ...COBERTURAS_POR_RAMO.auto.map((c) => c.valor),
    'Quiero asesoramiento'
  ]),
  moto: new Set([
    ...COBERTURAS_POR_RAMO.moto.map((c) => c.valor),
    'Quiero asesoramiento'
  ])
};

export function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

export function createDefaultRamoData() {
  return {
    marca: '',
    otraMarca: '',
    modelo: '',
    otroModelo: '',
    version: '',
    anio: '',
    otroAnio: '',
    uso: 'Particular'
  };
}

export function createDefaultFormData() {
  return {
    auto: createDefaultRamoData(),
    moto: createDefaultRamoData(),
    gnc: false,
    cilindrada: 'Hasta 250cc',
    localidad: PRODUCTOR.localidadDefault,
    otraLocalidad: '',
    cobertura: {
      auto: COBERTURAS_POR_RAMO.auto[0].valor,
      moto: COBERTURAS_POR_RAMO.moto[0].valor
    }
  };
}

export function normalizeRamoData(raw, fallback = createDefaultRamoData()) {
  if (!isPlainObject(raw)) return { ...fallback };
  const uso = asString(raw.uso, fallback.uso);
  return {
    marca: asString(raw.marca, fallback.marca),
    otraMarca: asString(raw.otraMarca, fallback.otraMarca),
    modelo: asString(raw.modelo, fallback.modelo),
    otroModelo: asString(raw.otroModelo, fallback.otroModelo),
    version: asString(raw.version, fallback.version),
    anio: asString(raw.anio, fallback.anio),
    otroAnio: asString(raw.otroAnio, fallback.otroAnio),
    uso: VALID_USOS.has(uso) ? uso : fallback.uso
  };
}

export function normalizeDraftFormData(rawDraft) {
  const defaults = createDefaultFormData();
  if (!isPlainObject(rawDraft)) return defaults;

  const rawCobertura = isPlainObject(rawDraft.cobertura) ? rawDraft.cobertura : {};
  const coberturaAuto = asString(rawCobertura.auto);
  const coberturaMoto = asString(rawCobertura.moto);
  const cilindrada = asString(rawDraft.cilindrada);
  const localidad = asString(rawDraft.localidad).trim();

  return {
    auto: normalizeRamoData(rawDraft.auto, defaults.auto),
    moto: normalizeRamoData(rawDraft.moto, defaults.moto),
    gnc: typeof rawDraft.gnc === 'boolean' ? rawDraft.gnc : defaults.gnc,
    cilindrada: VALID_CILINDRADAS.has(cilindrada)
      ? cilindrada
      : defaults.cilindrada,
    localidad: localidad || defaults.localidad,
    otraLocalidad: asString(rawDraft.otraLocalidad, defaults.otraLocalidad),
    cobertura: {
      auto: VALID_COBERTURAS.auto.has(coberturaAuto)
        ? coberturaAuto
        : defaults.cobertura.auto,
      moto: VALID_COBERTURAS.moto.has(coberturaMoto)
        ? coberturaMoto
        : defaults.cobertura.moto
    }
  };
}

export function getRamoFromSearchAndHash(search = '', hash = '') {
  const params = new URLSearchParams(search);
  const queryRamo = (params.get('ramo') || '').toLowerCase();
  if (queryRamo === 'moto' || queryRamo === 'motos') return 'moto';
  if (queryRamo === 'auto' || queryRamo === 'autos') return 'auto';

  const hashLower = String(hash || '').toLowerCase();
  if (hashLower === '#moto' || hashLower === '#motos') return 'moto';
  if (hashLower === '#auto' || hashLower === '#autos') return 'auto';
  return null;
}

export function esOtroAnioValido(valor) {
  if (typeof valor !== 'string' && typeof valor !== 'number') return false;
  const anioStr = String(valor).trim();
  if (!/^\d{4}$/.test(anioStr)) return false;
  const anioNum = Number(anioStr);
  return (
    Number.isInteger(anioNum) &&
    anioNum >= LIMITES_FORMULARIO.anioMinimo &&
    anioNum < ANIO_MINIMO_LISTA
  );
}

/**
 * Valida los campos obligatorios de la cotización usando la misma sanitización
 * que arma el mensaje de WhatsApp, para rechazar entradas compuestas solo por
 * emojis o símbolos de formato (ej. "🚗🔥" o "***").
 */
export function validarCotizacion(ramo, formData) {
  const ramoSeguro = ramo === 'moto' ? 'moto' : 'auto';
  const datosRamo = isPlainObject(formData?.[ramoSeguro]) ? formData[ramoSeguro] : {};
  const anioSeleccionado = datosRamo.anio ?? '';
  const otroAnioValor = datosRamo.otroAnio ?? '';
  const errors = {};

  if (!datosRamo.marca) {
    errors.marca = true;
  }
  if (
    datosRamo.marca === 'OTRA' &&
    !sanitizarCampoTexto(datosRamo.otraMarca, LIMITES_FORMULARIO.marcaMaxLength)
  ) {
    errors.otraMarca = true;
  }
  if (
    datosRamo.marca === 'OTRA' &&
    !sanitizarCampoTexto(datosRamo.otroModelo, LIMITES_FORMULARIO.modeloMaxLength)
  ) {
    errors.modelo = true;
  }
  if (datosRamo.marca && datosRamo.marca !== 'OTRA' && !datosRamo.modelo) {
    errors.modelo = true;
  }
  if (
    datosRamo.modelo === 'OTRO' &&
    !sanitizarCampoTexto(datosRamo.otroModelo, LIMITES_FORMULARIO.modeloMaxLength)
  ) {
    errors.otroModelo = true;
  }
  if (!anioSeleccionado) {
    errors.anio = true;
  }
  if (anioSeleccionado === 'OTRO' && !esOtroAnioValido(otroAnioValor)) {
    errors.otroAnio = true;
  }
  if (!formData?.localidad) {
    errors.localidad = true;
  }
  if (
    formData?.localidad === 'OTRA' &&
    !sanitizarCampoTexto(formData?.otraLocalidad, LIMITES_FORMULARIO.localidadMaxLength)
  ) {
    errors.otraLocalidad = true;
  }

  return errors;
}
