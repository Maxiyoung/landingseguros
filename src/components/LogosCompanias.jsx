import { useState } from 'react';
import { COMPANIAS } from '../data/companias';
import Reveal from './ui/Reveal';

function LogoCard({ comp, spanFullMobile }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={`group bg-white rounded-2xl px-4 py-4 min-h-[112px] sm:min-h-[124px] flex flex-col items-center justify-between border border-stone-200/90 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.06)] hover:-translate-y-1 hover:border-[#6DA6C9] hover:shadow-[0_16px_32px_-14px_rgba(33,105,155,0.22)] transition-all duration-300 ${
        spanFullMobile ? 'col-span-2 sm:col-span-1' : ''
      }`}
    >
      <div className="flex-1 flex items-center justify-center w-full min-h-[52px]">
        {!imgError ? (
          <img
            src={comp.logo}
            alt={comp.nombre}
            width={comp.width}
            height={comp.height}
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className={`${
              comp.logoClass || 'max-h-10 sm:max-h-11 max-w-[156px] sm:max-w-[172px]'
            } w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]`}
          />
        ) : (
          <span className="font-serif-brand font-bold text-slate-800 text-base text-center">
            {comp.nombre}
          </span>
        )}
      </div>

      {comp.tag && (
        <span className="mt-2.5 text-[11px] sm:text-xs font-medium text-slate-600 text-center leading-snug line-clamp-2 group-hover:text-[#1E567C] transition-colors">
          {comp.tag}
        </span>
      )}
    </div>
  );
}

export default function LogosCompanias() {
  return (
    <section id="companias" className="scroll-mt-24 relative z-10 bg-white/80 backdrop-blur-sm">
      <div aria-hidden="true" className="section-divider" />
      <Reveal className="max-w-5xl mx-auto px-4 sm:px-6 py-9 sm:py-11">
        <h2 className="font-sans text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-600 mb-5">
          Cotizamos en {COMPANIAS.length} compañías de primera línea
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {COMPANIAS.map((comp, idx) => (
            <LogoCard
              key={comp.nombre}
              comp={comp}
              spanFullMobile={COMPANIAS.length % 2 === 1 && idx === COMPANIAS.length - 1}
            />
          ))}
        </div>
      </Reveal>
      <div aria-hidden="true" className="section-divider" />
    </section>
  );
}
