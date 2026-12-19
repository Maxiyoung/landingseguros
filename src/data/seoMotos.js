import { COMPANIAS } from './companias.js';
import { obtenerPreguntasFaqMoto } from './faq.js';

export const SITIO_ORIGIN = 'https://www.somosmasseguros.com.ar';
export const RUTA_SEGURO_MOTOS = '/seguro-de-motos-cordoba';
export const URL_SEGURO_MOTOS = `${SITIO_ORIGIN}${RUTA_SEGURO_MOTOS}`;

export function obtenerSeoMotos(companias = COMPANIAS) {
  const cantidad = companias.length;
  const faqs = obtenerPreguntasFaqMoto(companias);

  const title = `Seguro de Motos Barato en Córdoba | Cotizá en ${cantidad} Compañías`;
  const description = `Seguro de motos barato en Córdoba comparando ${cantidad} compañías líderes. Responsabilidad Civil, Robo e Incendio para 110cc, 150cc y más. Cotizá gratis por WhatsApp.`;
  const ogTitle = 'Seguro de Motos Barato en Córdoba | SOMOSMAS Seguros (SSN 68835)';
  const ogDescription = `Compará el seguro más conveniente para tu moto en Córdoba (110cc, 150cc y alta cilindrada) entre ${cantidad} aseguradoras líderes. Cotización rápida por WhatsApp.`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'InsuranceAgency',
        '@id': `${SITIO_ORIGIN}/#agencia`,
        name: 'SOMOSMAS Seguros',
        alternateName: 'Somos Más Seguros',
        url: `${SITIO_ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${SITIO_ORIGIN}/#logo`,
          url: `${SITIO_ORIGIN}/img/logo-somosmas.jpg`,
          contentUrl: `${SITIO_ORIGIN}/img/logo-somosmas.jpg`,
          width: 1024,
          height: 559,
          caption: 'SOMOSMAS Seguros'
        },
        telephone: '+5493515449977',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Córdoba',
          addressRegion: 'Córdoba',
          addressCountry: 'AR'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -31.4201,
          longitude: -64.1888
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+5493515449977',
          url: 'https://api.whatsapp.com/send?phone=5493515449977',
          contactType: 'customer service',
          availableLanguage: ['es-AR', 'es'],
          areaServed: 'AR'
        },
        identifier: {
          '@type': 'PropertyValue',
          propertyID: 'Matrícula SSN (Superintendencia de Seguros de la Nación)',
          value: '68835'
        },
        knowsAbout: [
          'Seguro de motos barato en Córdoba',
          'Seguro de moto económico',
          'Seguro moto 110cc Córdoba',
          'Responsabilidad civil moto',
          'Seguro robo e incendio moto',
          ...companias.map((c) => c.nombre)
        ]
      },
      {
        '@type': 'Service',
        '@id': `${URL_SEGURO_MOTOS}#servicio-moto`,
        name: 'Seguro de motos barato y económico en Córdoba',
        serviceType: 'Seguro de motovehículos',
        provider: { '@id': `${SITIO_ORIGIN}/#agencia` },
        url: URL_SEGURO_MOTOS,
        description: `Comparativa de seguros de moto en Córdoba entre ${cantidad} aseguradoras líderes: Responsabilidad Civil obligatoria, Robo e Incendio Total y Moto Full para motos 110cc, 150cc, 250cc y alta cilindrada.`,
        areaServed: [
          { '@type': 'AdministrativeArea', name: 'Provincia de Córdoba' },
          { '@type': 'City', name: 'Córdoba' },
          { '@type': 'City', name: 'Villa Carlos Paz' },
          { '@type': 'City', name: 'Alta Gracia' },
          { '@type': 'City', name: 'Villa Allende' },
          { '@type': 'City', name: 'La Calera' },
          { '@type': 'City', name: 'Río Cuarto' },
          { '@type': 'City', name: 'Villa María' },
          { '@type': 'City', name: 'San Francisco' }
        ]
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${URL_SEGURO_MOTOS}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Inicio',
            item: `${SITIO_ORIGIN}/`
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Seguro de Motos en Córdoba',
            item: URL_SEGURO_MOTOS
          }
        ]
      },
      {
        '@type': 'WebPage',
        '@id': `${URL_SEGURO_MOTOS}#webpage`,
        url: URL_SEGURO_MOTOS,
        name: title,
        description,
        inLanguage: 'es-AR',
        isPartOf: { '@id': `${SITIO_ORIGIN}/#web` },
        about: { '@id': `${URL_SEGURO_MOTOS}#servicio-moto` },
        breadcrumb: { '@id': `${URL_SEGURO_MOTOS}#breadcrumb` },
        mainEntity: { '@id': `${URL_SEGURO_MOTOS}#servicio-moto` }
      },
      {
        '@type': 'FAQPage',
        '@id': `${URL_SEGURO_MOTOS}#faq`,
        isPartOf: { '@id': `${URL_SEGURO_MOTOS}#webpage` },
        inLanguage: 'es-AR',
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.pregunta,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.respuesta
          }
        }))
      }
    ]
  };

  return {
    title,
    description,
    ogTitle,
    ogDescription,
    canonicalUrl: URL_SEGURO_MOTOS,
    jsonLd
  };
}
