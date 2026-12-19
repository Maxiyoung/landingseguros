import { LIMITES_FORMULARIO, WHATSAPP_NUMBER } from '../config.js';
import { CP_POR_LOCALIDAD } from '../data/vehiculos.js';

/**
 * Limpia un texto ingresado por el usuario para normalizar acentos (NFC),
 * evitar saltos de línea, caracteres de control (C0/C1), controles bidireccionales,
 * emojis/pictogramas o símbolos de formato que alteren el mensaje de WhatsApp.
 */
export function sanitizarCampoTexto(valor, maxLength = 60) {
  if (typeof valor !== 'string') return '';
  const sinControl = valor
    .normalize('NFC')
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029\u202A-\u202E\u2066-\u2069]/g, ' ');
  return sinControl
    .replace(/(?:\p{Extended_Pictographic}|\u200D|\uFE0E|\uFE0F)/gu, ' ')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Copia texto al portapapeles con fallback para WebViews o contextos sin Clipboard API.
 */
export async function copiarAlPortapapeles(texto) {
  if (typeof texto !== 'string' || !texto) return false;

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Continuar al fallback clásico
    }
  }

  if (typeof document === 'undefined') return false;

  const textarea = document.createElement('textarea');
  textarea.value = texto;
  textarea.setAttribute('readonly', '');
  textarea.className = 'sr-only';
  document.body.appendChild(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, texto.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

export function linkWhatsApp(texto) {
  const telefono = String(WHATSAPP_NUMBER).replace(/\D/g, '');
  const textoLimpio = typeof texto === 'string' ? texto.trim() : '';
  if (!textoLimpio) {
    return `https://api.whatsapp.com/send?phone=${telefono}`;
  }
  return `https://api.whatsapp.com/send?phone=${telefono}&text=${encodeURIComponent(textoLimpio)}`;
}

/**
 * Abre una URL externa en una nueva pestaña protegiendo window.opener sin depender
 * del valor de retorno de window.open (que devuelve null cuando se usa noopener).
 */
export function abrirWhatsAppEnNuevaPestana(texto) {
  const url = linkWhatsApp(texto);
  if (typeof document === 'undefined') return url;
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.target = '_blank';
  enlace.rel = 'noopener noreferrer';
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
  return url;
}

export function armarMensajeCotizacion(ramo, formData) {
  const ramoSeguro = ramo === 'moto' ? 'moto' : 'auto';
  const esMoto = ramoSeguro === 'moto';
  const nombreRamo = esMoto ? 'moto' : 'auto';
  const datosVehiculo =
    formData && typeof formData[ramoSeguro] === 'object' && formData[ramoSeguro]
      ? formData[ramoSeguro]
      : {};

  const marcaFinal =
    datosVehiculo.marca === 'OTRA'
      ? sanitizarCampoTexto(datosVehiculo.otraMarca, LIMITES_FORMULARIO.marcaMaxLength)
      : sanitizarCampoTexto(datosVehiculo.marca, LIMITES_FORMULARIO.marcaMaxLength);

  const modeloFinal =
    datosVehiculo.marca === 'OTRA' || datosVehiculo.modelo === 'OTRO'
      ? sanitizarCampoTexto(datosVehiculo.otroModelo, LIMITES_FORMULARIO.modeloMaxLength)
      : sanitizarCampoTexto(datosVehiculo.modelo, LIMITES_FORMULARIO.modeloMaxLength);

  const versionFinal = sanitizarCampoTexto(
    datosVehiculo.version,
    LIMITES_FORMULARIO.versionMaxLength
  );

  const vehiculoTexto =
    [marcaFinal, modeloFinal, versionFinal].filter(Boolean).join(' ').trim() ||
    'A confirmar';
  const anioRaw = datosVehiculo.anio ?? formData?.anio ?? '';
  const otroAnioRaw = datosVehiculo.otroAnio ?? formData?.otroAnio ?? '';
  const anioFinal =
    anioRaw === 'OTRO'
      ? sanitizarCampoTexto(otroAnioRaw, 4)
      : sanitizarCampoTexto(anioRaw, 20);
  const localidadBase =
    (formData?.localidad === 'OTRA'
      ? sanitizarCampoTexto(formData?.otraLocalidad, LIMITES_FORMULARIO.localidadMaxLength)
      : sanitizarCampoTexto(formData?.localidad, LIMITES_FORMULARIO.localidadMaxLength)) ||
    'A confirmar';
  const cpLocalidad =
    formData?.localidad !== 'OTRA' ? CP_POR_LOCALIDAD[localidadBase] : null;
  const localidadFinal = cpLocalidad
    ? `${localidadBase} (CP ${cpLocalidad})`
    : localidadBase;
  const coberturaRaw =
    typeof formData?.cobertura === 'object' && formData.cobertura !== null
      ? formData.cobertura[ramoSeguro]
      : formData?.cobertura;
  const coberturaFinal = sanitizarCampoTexto(coberturaRaw, 80) || 'A confirmar';
  const usoFinal =
    sanitizarCampoTexto(datosVehiculo.uso, 40) || 'Particular';
  const cilindradaFinal =
    formData?.cilindrada === 'Más de 250cc' ? 'Más de 250cc' : 'Hasta 250cc';

  const detalleExtra = esMoto
    ? `- *Cilindrada:* ${cilindradaFinal}\n`
    : `- *GNC:* ${formData?.gnc ? 'Sí (con GNC)' : 'No'}\n`;

  return (
    `Hola, solicito cotización de seguro de ${nombreRamo} desde la web de *SOMOSMAS Seguros*:\n\n` +
    `- *${esMoto ? 'Moto' : 'Vehículo'}:* ${vehiculoTexto}\n` +
    `- *Año:* ${anioFinal || 'A confirmar'}\n` +
    detalleExtra +
    `- *Uso:* ${usoFinal}\n` +
    `- *Localidad:* ${localidadFinal}\n` +
    `- *Cobertura:* ${coberturaFinal}\n\n` +
    `Aguardo las opciones disponibles. Muchas gracias.`
  );
}
