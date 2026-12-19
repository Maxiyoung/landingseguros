import { describe, expect, it } from 'vitest';
import {
  armarMensajeCotizacion,
  linkWhatsApp,
  sanitizarCampoTexto
} from '../whatsapp.js';
import { WHATSAPP_NUMBER } from '../../config.js';
import { createDefaultFormData } from '../cotizador.js';

const EMOJI_RE = /(?:\p{Extended_Pictographic}|\u200D|\uFE0E|\uFE0F)/u;

describe('sanitizarCampoTexto', () => {
  it('elimina caracteres de control C0, C1, saltos Unicode y controles BiDi', () => {
    const sucio = 'Fiat\u0000\nCronos\r\t\u0085\u2028\u2029\u202E1.3\u2066GSE\u2069';
    expect(sanitizarCampoTexto(sucio, 60)).toBe('Fiat Cronos 1.3 GSE');
  });

  it('elimina emojis/pictogramas, normaliza NFC y conserva letras, números y símbolos seguros', () => {
    expect(sanitizarCampoTexto('🚗 Toyota Corolla 🔥 2.0 🛡️ XEi 👍')).toBe(
      'Toyota Corolla 2.0 XEi'
    );
    expect(sanitizarCampoTexto('Co\u0301rdoba (Nafta/GNC) - 1.6 + Full')).toBe(
      'Córdoba (Nafta/GNC) - 1.6 + Full'
    );
  });

  it('elimina símbolos de formato Markdown de WhatsApp (*, _, ~, `)', () => {
    expect(sanitizarCampoTexto('*Toyota* _Corolla_ ~Cross~ `GR`')).toBe(
      'Toyota Corolla Cross GR'
    );
  });

  it('respeta maxLength y retorna vacío ante tipos no string', () => {
    expect(sanitizarCampoTexto('a'.repeat(100), 20)).toHaveLength(20);
    expect(sanitizarCampoTexto(null)).toBe('');
    expect(sanitizarCampoTexto(undefined)).toBe('');
    expect(sanitizarCampoTexto(12345)).toBe('');
    expect(sanitizarCampoTexto(['Fiat'])).toBe('');
  });
});

describe('linkWhatsApp', () => {
  it('genera URL api.whatsapp.com/send con teléfono numérico y texto codificado', () => {
    const url = linkWhatsApp('Hola, quiero cotizar & consultar');
    expect(url).toBe(
      `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(
        'Hola, quiero cotizar & consultar'
      )}`
    );
  });

  it('omite el parámetro text cuando el mensaje está vacío o no es string', () => {
    const esperado = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}`;
    expect(linkWhatsApp('')).toBe(esperado);
    expect(linkWhatsApp('   ')).toBe(esperado);
    expect(linkWhatsApp(null)).toBe(esperado);
    expect(linkWhatsApp(undefined)).toBe(esperado);
  });
});

describe('armarMensajeCotizacion', () => {
  it('arma correctamente un mensaje serio y sin emojis para Auto con GNC y CP de Córdoba', () => {
    const data = createDefaultFormData();
    data.auto = {
      ...data.auto,
      marca: 'Toyota',
      modelo: 'Corolla',
      version: 'XEi 2.0',
      anio: '2024',
      uso: 'Comercial / Apps'
    };
    data.gnc = true;
    data.localidad = 'Villa Carlos Paz';

    const msg = armarMensajeCotizacion('auto', data);
    expect(msg).not.toMatch(EMOJI_RE);
    expect(msg).toContain(
      'Hola, solicito cotización de seguro de auto desde la web de *SOMOSMAS Seguros*:'
    );
    expect(msg).toContain('- *Vehículo:* Toyota Corolla XEi 2.0');
    expect(msg).toContain('- *Año:* 2024');
    expect(msg).toContain('- *GNC:* Sí (con GNC)');
    expect(msg).toContain('- *Uso:* Comercial / Apps');
    expect(msg).toContain('- *Localidad:* Villa Carlos Paz (CP 5152)');
    expect(msg).toContain(
      '- *Cobertura:* Terceros Completo Full (Granizo + Cristales)'
    );
    expect(msg).toContain('Aguardo las opciones disponibles. Muchas gracias.');
  });

  it('soporta Otra marca, Otro modelo, Otro año y Otra localidad sin CP y limpia emojis ingresados', () => {
    const data = createDefaultFormData();
    data.auto = {
      ...data.auto,
      marca: 'OTRA',
      otraMarca: '🚗 *Subaru*',
      otroModelo: 'Forester _AWD_ 🔥',
      version: '2.5i 🛡️',
      anio: 'OTRO',
      otroAnio: '1993',
      uso: 'Particular'
    };
    data.localidad = 'OTRA';
    data.otraLocalidad = '📍 Oncativo';

    const msg = armarMensajeCotizacion('auto', data);
    expect(msg).not.toMatch(EMOJI_RE);
    expect(msg).toContain('- *Vehículo:* Subaru Forester AWD 2.5i');
    expect(msg).toContain('- *Año:* 1993');
    expect(msg).toContain('- *Localidad:* Oncativo\n');
    expect(msg).not.toContain('(CP ');
  });

  it('whitelisteá cilindrada y ramo ante payloads manipulados o incompletos', () => {
    const data = createDefaultFormData();
    data.moto = {
      ...data.moto,
      marca: 'Honda',
      modelo: 'CB 300F Twister',
      anio: '2025'
    };
    data.cilindrada = 'Más de 250cc';
    const msgMayor = armarMensajeCotizacion('moto', data);
    expect(msgMayor).not.toMatch(EMOJI_RE);
    expect(msgMayor).toContain('- *Moto:* Honda CB 300F Twister');
    expect(msgMayor).toContain('- *Cilindrada:* Más de 250cc');

    // Payload adulterado en cilindrada cae de forma segura a 'Hasta 250cc'
    const msgAdulterado = armarMensajeCotizacion('moto', {
      ...data,
      cilindrada: '*INYECCION*\nMALICIOSA'
    });
    expect(msgAdulterado).toContain('- *Cilindrada:* Hasta 250cc');
    expect(msgAdulterado).not.toContain('INYECCION');

    // Ramo inválido o clave de prototipo cae de forma segura a 'auto'
    for (const ramoInvalido of ['__proto__', 'constructor', 'camion', undefined]) {
      const msgFallback = armarMensajeCotizacion(ramoInvalido, data);
      expect(msgFallback).toContain('seguro de auto');
      expect(msgFallback).toContain('- *Vehículo:*');
      expect(msgFallback).not.toMatch(EMOJI_RE);
    }

    // Payload vacío no arroja excepción
    const msgVacio = armarMensajeCotizacion('auto', {});
    expect(msgVacio).toContain('- *Vehículo:* A confirmar');
    expect(msgVacio).toContain('- *Año:* A confirmar');
    expect(msgVacio).toContain('- *Localidad:* A confirmar');
  });
});
