import { describe, expect, it } from 'vitest';
import {
  armarMensajeCotizacion,
  linkWhatsApp,
  sanitizarCampoTexto
} from '../whatsapp.js';
import { WHATSAPP_NUMBER } from '../../config.js';
import { createDefaultFormData } from '../cotizador.js';

describe('sanitizarCampoTexto', () => {
  it('elimina caracteres de control C0, C1, saltos Unicode y controles BiDi', () => {
    const sucio = 'Fiat\u0000\nCronos\r\t\u0085\u2028\u2029\u202E1.3\u2066GSE\u2069';
    expect(sanitizarCampoTexto(sucio, 60)).toBe('Fiat Cronos 1.3 GSE');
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
  it('genera URL wa.me con el número configurado y texto codificado', () => {
    const url = linkWhatsApp('¡Hola! Quiero cotizar & consultar');
    expect(url).toBe(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        '¡Hola! Quiero cotizar & consultar'
      )}`
    );
  });
});

describe('armarMensajeCotizacion', () => {
  it('arma correctamente un mensaje completo para Auto con GNC y CP de Córdoba', () => {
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
    expect(msg).toContain('quiero cotizar mi auto:');
    expect(msg).toContain('🚗 *Vehículo:* Toyota Corolla XEi 2.0');
    expect(msg).toContain('📅 *Año:* 2024');
    expect(msg).toContain('⛽ *¿Tiene GNC?:* Sí (con GNC)');
    expect(msg).toContain('📋 *Uso:* Comercial / Apps');
    expect(msg).toContain('📍 *Localidad:* Villa Carlos Paz (CP 5152)');
    expect(msg).toContain(
      '🛡️ *Cobertura:* Terceros Completo Full (Granizo + Cristales)'
    );
  });

  it('soporta Otra marca, Otro modelo, Otro año y Otra localidad sin CP', () => {
    const data = createDefaultFormData();
    data.auto = {
      ...data.auto,
      marca: 'OTRA',
      otraMarca: '*Subaru*',
      otroModelo: 'Forester _AWD_',
      version: '',
      anio: 'OTRO',
      otroAnio: '1993',
      uso: 'Particular'
    };
    data.localidad = 'OTRA';
    data.otraLocalidad = 'Oncativo';

    const msg = armarMensajeCotizacion('auto', data);
    expect(msg).toContain('🚗 *Vehículo:* Subaru Forester AWD');
    expect(msg).toContain('📅 *Año:* 1993');
    expect(msg).toContain('📍 *Localidad:* Oncativo\n');
    expect(msg).not.toContain('(CP ');
  });

  it('whitelisteá cilindrada en Moto y protege ante payloads manipulados o incompletos', () => {
    const data = createDefaultFormData();
    data.moto = {
      ...data.moto,
      marca: 'Honda',
      modelo: 'CB 300F Twister',
      anio: '2025'
    };
    data.cilindrada = 'Más de 250cc';
    const msgMayor = armarMensajeCotizacion('moto', data);
    expect(msgMayor).toContain('🏍️ *Moto:* Honda CB 300F Twister');
    expect(msgMayor).toContain('⚙️ *Cilindrada:* Más de 250cc');

    // Payload adulterado en cilindrada cae de forma segura a 'Hasta 250cc'
    const msgAdulterado = armarMensajeCotizacion('moto', {
      ...data,
      cilindrada: '*INYECCION*\nMALICIOSA'
    });
    expect(msgAdulterado).toContain('⚙️ *Cilindrada:* Hasta 250cc');
    expect(msgAdulterado).not.toContain('INYECCION');

    // Payload vacío no arroja excepción
    const msgVacio = armarMensajeCotizacion('auto', {});
    expect(msgVacio).toContain('🚗 *Vehículo:* A confirmar');
    expect(msgVacio).toContain('📅 *Año:* A confirmar');
    expect(msgVacio).toContain('📍 *Localidad:* A confirmar');
  });
});
