import { ArrowDownRight } from 'lucide-react';
import { PRODUCTOR } from '../config';

export default function TopBar() {
  return (
    <aside
      aria-label="Información del productor y acceso al cotizador"
      className="bg-[#0F172A] text-slate-300 text-[11px] sm:text-xs py-2 px-4 border-b border-slate-800/90 relative z-50"
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-medium min-w-0 truncate">
          <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 shrink-0" aria-hidden="true">
            <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-65" />
            <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-400" />
          </span>
          <span className="truncate">
            <strong className="text-white font-semibold">{PRODUCTOR.nombreCompleto}</strong>
            <span className="text-slate-300">
              {' '}· <span className="hidden sm:inline">Matrícula </span>SSN {PRODUCTOR.matricula}
            </span>
          </span>
        </span>
        <a
          href="#cotizador"
          className="group shrink-0 text-[#7DB8DC] hover:text-white transition-colors font-semibold inline-flex items-center gap-1 py-1.5 -my-1.5 px-1 rounded-md"
        >
          <span>Cotizá en el día</span>
          <ArrowDownRight
            aria-hidden="true"
            className="w-3.5 h-3.5 opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:translate-y-0.5 transition-all"
          />
        </a>
      </div>
    </aside>
  );
}
