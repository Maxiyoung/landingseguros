import { useId, useState } from 'react';
import { ChevronDown, MessageCircle, ArrowUpRight } from 'lucide-react';
import Reveal from './ui/Reveal';
import ExternalLink from './ui/ExternalLink';
import { COMPANIAS } from '../data/companias';
import { MENSAJES_WHATSAPP } from '../config';
import { linkWhatsApp } from '../utils/whatsapp';

function formatearListaCompanias(lista) {
  const nombres = lista.map((c) => c.nombre);
  if (nombres.length <= 1) return nombres[0] || '';
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

export default function Faq() {
  const idPrefix = useId();
  const headingId = `${idPrefix}-heading`;
  const [openIndex, setOpenIndex] = useState(0);

  const listaCompanias = formatearListaCompanias(COMPANIAS);

  const preguntas = [
    {
      pregunta: '¿Tiene costo adicional contratar a través de un Productor Asesor?',
      respuesta: `No. El precio de la póliza es el mismo que en la compañía —o incluso más conveniente al comparar entre ${COMPANIAS.length} aseguradoras líderes— y no pagás ningún honorario extra. Contás con el asesoramiento directo de un Productor Asesor Matriculado (SSN) para elegir bien y resolver gestiones durante toda la vigencia.`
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

  return (
    <section
      id="preguntas"
      aria-labelledby={headingId}
      className="scroll-mt-24 bg-white"
    >
      <div aria-hidden="true" className="section-divider" />
      <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 py-13 sm:py-16">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#21699B]">
            Preguntas frecuentes
          </span>
          <h2
            id={headingId}
            className="text-2xl sm:text-3xl font-serif-brand font-bold text-[#0F172A] mt-1 tracking-tight"
          >
            Resolvé tus dudas antes de cotizar
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            Todo lo que necesitás saber para asegurar tu auto o moto en Córdoba, explicado simple y sin letra chica.
          </p>
        </div>

        <div className="space-y-3">
          {preguntas.map((item, idx) => {
            const isOpen = openIndex === idx;
            const buttonId = `${idPrefix}-btn-${idx}`;
            const panelId = `${idPrefix}-panel-${idx}`;

            return (
              <div
                key={item.pregunta}
                className={`rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'bg-white border-[#6DA6C9]/80 shadow-[0_12px_28px_-14px_rgba(33,105,155,0.18)]'
                    : 'bg-[#FAF8F5] border-stone-200/90 hover:border-stone-300'
                }`}
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer rounded-2xl"
                  >
                    <span className="text-sm sm:text-base font-semibold text-[#0F172A] leading-snug">
                      {item.pregunta}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#21699B]/12 text-[#21699B]'
                          : 'bg-white text-slate-600 border border-stone-200'
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="px-5 pb-4 pt-0.5 text-sm text-slate-700 leading-relaxed">
                      {item.respuesta}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-7 rounded-2xl bg-[#F5F2EB] border border-stone-200/90 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              ¿Te quedó alguna duda sobre tu vehículo o cobertura?
            </p>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Completá el cotizador en segundos o consultanos directo por WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="#cotizador"
              className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-[#0F172A] border border-slate-300 hover:border-[#0F172A] text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <span>Ir al cotizador</span>
              <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
            </a>
            <ExternalLink
              href={linkWhatsApp(MENSAJES_WHATSAPP.consultaGeneral)}
              className="inline-flex items-center gap-2 bg-[#0F172A] hover:bg-[#21699B] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full shadow-xs transition-colors"
            >
              <MessageCircle aria-hidden="true" className="w-4 h-4 text-[#6DA6C9]" />
              <span>Consultar por WhatsApp</span>
            </ExternalLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
