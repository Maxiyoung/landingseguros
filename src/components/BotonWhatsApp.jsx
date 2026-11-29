import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Calculator } from 'lucide-react';
import { MENSAJES_WHATSAPP } from '../config';
import { linkWhatsApp } from '../utils/whatsapp';
import ExternalLink from './ui/ExternalLink';

export default function BotonWhatsApp({ onIrAlCotizador }) {
  const [mostrarFlotante, setMostrarFlotante] = useState(false);
  const asideRef = useRef(null);

  useEffect(() => {
    const cotizadorEl = document.getElementById('cotizador');

    if (cotizadorEl && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          setMostrarFlotante(
            !entry.isIntersecting && entry.boundingClientRect.bottom < 0
          );
        },
        { threshold: 0 }
      );
      observer.observe(cotizadorEl);
      return () => observer.disconnect();
    }

    const handleScroll = () => {
      setMostrarFlotante(window.scrollY > 620);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (
      !mostrarFlotante &&
      asideRef.current &&
      document.activeElement &&
      asideRef.current.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
  }, [mostrarFlotante]);

  return (
    <aside
      ref={asideRef}
      aria-label="Accesos rápidos de contacto"
      inert={!mostrarFlotante}
      className={`fixed bottom-4 sm:bottom-5 right-4 sm:right-5 z-30 flex items-center gap-2.5 transition-all duration-300 ${
        mostrarFlotante
          ? 'opacity-100 translate-y-0 scale-100 visible pointer-events-auto'
          : 'opacity-0 translate-y-3 scale-95 invisible pointer-events-none'
      }`}
    >
      <button
        type="button"
        onClick={onIrAlCotizador}
        className="bg-[#0F172A]/95 backdrop-blur-md hover:bg-[#21699B] text-white text-xs sm:text-sm font-bold px-4 py-3 rounded-full shadow-[0_14px_30px_-8px_rgba(15,23,42,0.45)] border border-slate-700/80 transition-colors duration-200 flex items-center gap-2 cursor-pointer"
      >
        <Calculator aria-hidden="true" className="w-4 h-4 text-[#6DA6C9]" />
        <span>Ir al Cotizador ↑</span>
      </button>

      <ExternalLink
        href={linkWhatsApp(MENSAJES_WHATSAPP.consultaGeneral)}
        className="relative group bg-[#25D366] hover:bg-[#1EBE5D] text-[#0F172A] p-3.5 sm:px-4 sm:py-3.5 rounded-full shadow-[0_12px_28px_-6px_rgba(37,211,102,0.45)] hover:shadow-[0_16px_34px_-6px_rgba(37,211,102,0.58)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center gap-2"
      >
        <span
          aria-hidden="true"
          className="motion-safe:animate-ping absolute inset-0 rounded-full bg-[#25D366] opacity-20 pointer-events-none"
        />
        <MessageCircle aria-hidden="true" className="relative w-6 h-6 text-[#0F172A] shrink-0" />
        <span className="sr-only sm:not-sr-only sm:relative text-xs font-extrabold tracking-wide sm:pr-1">
          WhatsApp Directo
        </span>
      </ExternalLink>
    </aside>
  );
}
