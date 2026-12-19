import { ShieldCheck, Bike, BadgeDollarSign, ArrowUpRight } from 'lucide-react';
import Reveal from './ui/Reveal';
import { COMPANIAS } from '../data/companias';

const CLAVES_MOTO = [
  {
    icon: ShieldCheck,
    titulo: 'Responsabilidad Civil económica para circular',
    texto:
      'Es la opción más accesible para estar en regla ante controles en Córdoba Capital e interior. Una vez emitida la póliza, recibís el certificado digital listo para cargar en Mi Argentina.'
  },
  {
    icon: Bike,
    titulo: 'Robo e Incendio para motos 110cc, 150cc y más',
    texto:
      'Cotizamos los modelos más usados en Córdoba —Honda Wave 110S, XR 150, Motomel Blitz, Corven Energy, Zanella ZB, Keller, Yamaha FZ y Bajaj Rouser—, uso particular o reparto y apps.'
  },
  {
    icon: BadgeDollarSign,
    titulo: `Comparamos ${COMPANIAS.length} aseguradoras para bajar tu cuota`,
    texto:
      'Una misma moto puede tener valores muy distintos según compañía, cilindrada y código postal. Te comparamos opciones sin honorarios extra con Productor Asesor Matriculado SSN 68835.'
  }
];

export default function InfoMotosCordoba() {
  return (
    <section
      id="guia-motos"
      className="scroll-mt-24 bg-[#FAF8F5]"
    >
      <div aria-hidden="true" className="section-divider" />
      <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 py-13 sm:py-16">
        <div className="max-w-2xl mb-8">
          <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#21699B]">
            Seguros de motos en Córdoba
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif-brand font-bold text-[#0F172A] mt-1 tracking-tight">
            Cómo conseguir un seguro de moto barato en Córdoba sin resignar respaldo
          </h2>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
            No hace falta pagar de más ni quedar sin soporte si tenés un inconveniente. Elegí la cobertura justa para el uso que le das a tu moto y compará cuotas reales antes de contratar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {CLAVES_MOTO.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.titulo}
                className="bg-white rounded-2xl border border-stone-200/90 p-5 sm:p-6 shadow-[0_6px_20px_-12px_rgba(15,23,42,0.08)] space-y-3"
              >
                <span className="w-10 h-10 rounded-xl bg-[#21699B]/10 ring-1 ring-[#21699B]/15 text-[#21699B] flex items-center justify-center">
                  <Icon aria-hidden="true" className="w-5 h-5" />
                </span>
                <h3 className="text-base sm:text-lg font-serif-brand font-bold text-[#0F172A] leading-snug">
                  {item.titulo}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.texto}
                </p>
              </article>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-stone-200/90 px-5 py-4">
          <p className="text-xs sm:text-sm text-slate-700">
            Atención en <strong className="text-[#0F172A]">Córdoba Capital</strong>, Villa Carlos Paz, Alta Gracia, Sierras Chicas, Río Cuarto, Villa María, San Francisco y toda la provincia.
          </p>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#cotizador"
              className="inline-flex items-center gap-1.5 bg-[#0F172A] hover:bg-[#21699B] text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <span>Cotizar mi moto ahora</span>
              <ArrowUpRight aria-hidden="true" className="w-3.5 h-3.5" />
            </a>
            <a
              href="/"
              className="text-xs sm:text-sm font-semibold text-[#21699B] hover:underline py-1"
            >
              ¿También buscás seguro de auto en Córdoba?
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
