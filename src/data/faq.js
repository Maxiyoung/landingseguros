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
