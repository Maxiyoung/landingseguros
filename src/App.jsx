import { Component, useState, useRef, useEffect } from 'react';
import { MENSAJES_WHATSAPP } from './config';
import { linkWhatsApp } from './utils/whatsapp';
import {
  DRAFT_SCHEMA_VERSION,
  DRAFT_STORAGE_KEY,
  getRamoFromSearchAndHash,
  isPlainObject,
  normalizeDraftFormData
} from './utils/cotizador';
import TopBar from './components/TopBar';
import Header from './components/Header';
import Hero from './components/Hero';
import LogosCompanias from './components/LogosCompanias';
import Planes from './components/Planes';
import InfoMotosCordoba from './components/InfoMotosCordoba';
import Faq from './components/Faq';
import Footer from './components/Footer';
import BotonWhatsApp from './components/BotonWhatsApp';
import ExternalLink from './components/ui/ExternalLink';

function getRamoFromUrl() {
  if (typeof window === 'undefined') return null;
  return getRamoFromSearchAndHash(window.location.search, window.location.hash);
}

function syncUrlWithRamo(nuevoRamo) {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    let changed = false;

    if (url.searchParams.has('ramo')) {
      url.searchParams.set('ramo', nuevoRamo);
      changed = true;
    }

    const hashLower = url.hash.toLowerCase();
    if (
      hashLower === '#moto' ||
      hashLower === '#motos' ||
      hashLower === '#auto' ||
      hashLower === '#autos'
    ) {
      url.hash = `#${nuevoRamo}`;
      changed = true;
    }

    if (changed) {
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
  } catch {
    // Entorno sin history.replaceState disponible
  }
}

function readDraftFromSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isPlainObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function getInitialRamo(pagina) {
  const urlRamo = getRamoFromUrl();
  if (urlRamo) return urlRamo;
  if (pagina === 'moto') return 'moto';
  const draft = readDraftFromSession();
  return draft?.ramo === 'moto' ? 'moto' : 'auto';
}

function getInitialFormData() {
  return normalizeDraftFormData(readDraftFromSession()?.formData);
}

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F2EB] text-[#0F172A] px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 shadow-lg p-7 text-center space-y-4">
          <h1 className="text-2xl font-serif-brand font-bold text-[#0F172A]">
            Tuvimos un inconveniente al cargar la página
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Podés recargar el sitio o escribirnos directo por WhatsApp para cotizar tu seguro en el día.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <ExternalLink
              href={linkWhatsApp(MENSAJES_WHATSAPP.consultaGeneral)}
              className="w-full sm:w-auto inline-flex items-center justify-center bg-[#21699B] hover:bg-[#19527A] text-white text-sm font-semibold px-5 py-3 rounded-full transition-colors"
            >
              Escribir por WhatsApp
            </ExternalLink>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full sm:w-auto inline-flex items-center justify-center bg-white hover:bg-stone-50 text-slate-800 text-sm font-semibold px-5 py-3 rounded-full border border-slate-400 transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      </div>
    );
  }
}

function AppContent({ pagina = 'home' }) {
  const [ramo, setRamo] = useState(() => getInitialRamo(pagina)); // 'auto' | 'moto'
  const [cotizadorHighlight, setCotizadorHighlight] = useState(false);
  const [formData, setFormData] = useState(getInitialFormData);

  const marcaSelectRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const focusTimerRef = useRef(null);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          version: DRAFT_SCHEMA_VERSION,
          ramo,
          formData
        })
      );
    } catch {
      // sessionStorage no disponible (modo privado estricto o cuota)
    }
  }, [ramo, formData]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    };
  }, []);

  const handleRamoChange = (nuevoRamo) => {
    if (nuevoRamo === ramo) return;
    setRamo(nuevoRamo);
    syncUrlWithRamo(nuevoRamo);
  };

  const irAlCotizador = (conResaltado = false) => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const cotizadorEl = document.getElementById('cotizador');
    if (cotizadorEl) {
      cotizadorEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
    if (conResaltado) {
      setCotizadorHighlight(true);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => {
        setCotizadorHighlight(false);
      }, 1300);
    }
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(
      () => {
        marcaSelectRef.current?.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 50 : 450
    );
  };

  const handleSeleccionarPlan = (nuevoRamo, valorCobertura) => {
    setRamo(nuevoRamo);
    syncUrlWithRamo(nuevoRamo);
    setFormData((prev) => ({
      ...prev,
      cobertura: {
        ...prev.cobertura,
        [nuevoRamo]: valorCobertura
      }
    }));
    irAlCotizador(true);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col text-[#0F172A] selection:bg-[#6DA6C9]/30 relative z-10">
      <a
        href="#cotizador"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:bg-[#0F172A] focus:text-white focus:px-4 focus:py-2.5 focus:rounded-full focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Saltar al cotizador
      </a>

      <TopBar />
      <Header pagina={pagina} />

      <main className="flex-grow">
        <Hero
          pagina={pagina}
          ramo={ramo}
          onRamoChange={handleRamoChange}
          formData={formData}
          setFormData={setFormData}
          marcaSelectRef={marcaSelectRef}
          cotizadorHighlight={cotizadorHighlight}
        />
        <LogosCompanias />
        <Planes
          pagina={pagina}
          ramo={ramo}
          onRamoChange={handleRamoChange}
          onSeleccionarPlan={handleSeleccionarPlan}
        />
        {pagina === 'moto' && <InfoMotosCordoba />}
        <Faq pagina={pagina} />
      </main>

      <Footer pagina={pagina} />
      <BotonWhatsApp onIrAlCotizador={() => irAlCotizador(false)} />
    </div>
  );
}

export default function App({ pagina = 'home' }) {
  return (
    <ErrorBoundary>
      <AppContent pagina={pagina} />
    </ErrorBoundary>
  );
}
