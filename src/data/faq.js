import { COMPANIAS } from './companias.js';

export function formatearListaCompanias(lista) {
  const nombres = lista.map((c) => c.nombre);
  if (nombres.length <= 1) return nombres[0] || '';
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

export function obtenerPreguntasFaq(companias = COMPANIAS) {
  const listaCompanias = formatearListaCompanias(companias);

  return [
    {
      pregunta: '¿Tiene costo adicional contratar a través de un Productor Asesor?',
      respuesta: `No. El precio de la póliza es el mismo que en la compañía —o incluso más conveniente al comparar entre ${companias.length} aseguradoras líderes— y no pagás ningún honorario extra. Contás con el asesoramiento directo de un Productor Asesor Matriculado (SSN) para elegir bien y resolver gestiones durante toda la vigencia.`
    },
    {
      pregunta: '¿Qué necesito para dar de alta el seguro desde mi celular?',
      respuesta:
        'Una vez que elegís la opción que más te conviene, gestionamos el alta por WhatsApp con fotos del vehículo, la cédula (o factura si es 0km), tu DNI y el medio de pago elegido. Según el modelo, uso y cobertura, la aseguradora puede requerir fotos adicionales o inspección previa.'
    },
    {
      pregunta: '¿Cuánto demora el certificado para circular?',
      respuesta:
        'Una vez aprobada la documentación e inspección por parte de la compañía y emitida la póliza, recibís tu certificado de cobertura y póliza digital en el celular, listos para circular y cargar en Mi Argentina. En días hábiles suele quedar resuelto en el día.'
    },
    {
      pregunta: 'Ya tengo seguro en otra compañía, ¿puedo comparar sin compromiso?',
      respuesta: `Sí, totalmente gratis y sin compromiso. Podés completar el cotizador o mandarnos una foto del frente de tu póliza actual por WhatsApp: revisamos tu suma asegurada, deducibles y coberturas (como granizo o cristales) y comparamos opciones en ${listaCompanias}.`
    },
    {
      pregunta: '¿Qué diferencia hay entre Terceros Completo Full y Todo Riesgo?',
      respuesta:
        'Terceros Completo Full cubre daños a terceros, robo, hurto, incendio, destrucción total y adicionales clave en Córdoba como granizo, cristales, parabrisas y ruedas (según plan y antigüedad). Todo Riesgo suma la reparación de daños parciales a tu propio vehículo por choque o accidente, abonando una franquicia fija o variable.'
    }
  ];
}

export function obtenerPreguntasFaqMoto(companias = COMPANIAS) {
  const listaCompanias = formatearListaCompanias(companias);

  return [
    {
      pregunta: '¿Cuál es el seguro de moto más barato para circular en Córdoba?',
      respuesta: `El plan más económico para circular en regla es Responsabilidad Civil (obligatorio), con certificado digital listo para cargar en Mi Argentina. Como cada aseguradora cotiza distinto según el modelo, la cilindrada y tu localidad en Córdoba, comparamos entre ${companias.length} compañías para encontrar la cuota más baja disponible.`
    },
    {
      pregunta: '¿Se pueden asegurar motos 110cc, usadas o de trabajo y delivery?',
      respuesta:
        'Sí. Cotizamos los modelos más buscados en Córdoba —como Honda Wave 110S, XR 150, Motomel Blitz, Corven Energy, Zanella ZB, Keller, Yamaha FZ y Bajaj Rouser—, tanto para uso particular como comercial o de reparto/apps, según el año y las condiciones de cada compañía.'
    },
    {
      pregunta: '¿Tiene costo adicional cotizar el seguro de mi moto con un Productor Asesor?',
      respuesta: `No. No cobramos honorarios extra: el valor de la póliza es el mismo que en la compañía —o más conveniente al comparar ${companias.length} aseguradoras— y contás con el respaldo directo de Victor Marcelo Young, Productor Asesor Matriculado (SSN 68835).`
    },
    {
      pregunta: '¿Qué necesito para dar de alta el seguro de mi moto desde el celular?',
      respuesta:
        'Una vez que elegís la opción que más te conviene, gestionamos todo por WhatsApp con fotos de la moto, la cédula (o factura si es 0km), tu DNI y el medio de pago. En días hábiles, una vez aprobada por la compañía, recibís la póliza y el certificado digital en el día.'
    },
    {
      pregunta: '¿En qué compañías comparan seguros de motos en Córdoba?',
      respuesta: `Comparamos opciones de Responsabilidad Civil, Robo e Incendio Total y Moto Full en ${listaCompanias}, buscando el mejor equilibrio entre precio mensual y respaldo en Córdoba Capital y toda la provincia.`
    }
  ];
}
