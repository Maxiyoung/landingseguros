import { Component, useState, useRef, useEffect } from 'react';
import { COBERTURAS_POR_RAMO } from './data/coberturas';
import { MENSAJES_WHATSAPP, PRODUCTOR } from './config';
import { linkWhatsApp } from './utils/whatsapp';
import TopBar from './components/TopBar';
import Header from './components/Header';
import Hero from './components/Hero';
import LogosCompanias from './components/LogosCompanias';
import Planes from './components/Planes';
import Faq from './components/Faq';
import Footer from './components/Footer';
import BotonWhatsApp from './components/BotonWhatsApp';
import ExternalLink from './components/ui/ExternalLink';

const DRAFT_STORAGE_KEY = 'somosmas_cotizador_draft_v1';
const DRAFT_SCHEMA_VERSION = 1;

const VALID_USOS = new Set(['Particular', 'Comercial / Apps']);
const VALID_CILINDRADAS = new Set(['Hasta 250cc', 'Más de 250cc']);
const VALID_COBERTURAS = {
  auto: new Set([
    ...COBERTURAS_POR_RAMO.auto.map((c) => c.valor),
    'Quiero asesoramiento'
  ]),
  moto: new Set([
    ...COBERTURAS_POR_RAMO.moto.map((c) => c.valor),
    'Quiero asesoramiento'
  ])
};

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function asString(value, fallback = '') {
  return typeof value === 'string' ? value : fallback;
}

function createDefaultRamoData() {
  return {
    marca: '',
    otraMarca: '',
    modelo: '',
    otroModelo: '',
    version: '',
    anio: '',
    otroAnio: '',
    uso: 'Particular'
  };
}

function createDefaultFormData() {
  return {
    auto: createDefaultRamoData(),
    moto: createDefaultRamoData(),
    gnc: false,
    cilindrada: 'Hasta 250cc',
    localidad: PRODUCTOR.localidadDefault,
    otraLocalidad: '',
    cobertura: {
      auto: COBERTURAS_POR_RAMO.auto[0].valor,
      moto: COBERTURAS_POR_RAMO.moto[0].valor
    }
  };
}

function normalizeRamoData(raw, fallback) {
  if (!isPlainObject(raw)) return fallback;
  const uso = asString(raw.uso, fallback.uso);
  return {
    marca: asString(raw.marca, fallback.marca),
    otraMarca: asString(raw.otraMarca, fallback.otraMarca),
    modelo: asString(raw.modelo, fallback.modelo),
    otroModelo: asString(raw.otroModelo, fallback.otroModelo),
    version: asString(raw.version, fallback.version),
    anio: asString(raw.anio, fallback.anio),
    otroAnio: asString(raw.otroAnio, fallback.otroAnio),
    uso: VALID_USOS.has(uso) ? uso : fallback.uso
  };
}

function getRamoFromUrl() {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const queryRamo = (params.get('ramo') || '').toLowerCase();
  if (queryRamo === 'moto' || queryRamo === 'motos') return 'moto';
  if (queryRamo === 'auto' || queryRamo === 'autos') return 'auto';

  const hash = window.location.hash.toLowerCase();
  if (hash === '#moto' || hash === '#motos') return 'moto';
  if (hash === '#auto' || hash === '#autos') return 'auto';
  return null;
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

function getInitialRamo() {
  const urlRamo = getRamoFromUrl();
  if (urlRamo) return urlRamo;
  const draft = readDraftFromSession();
  return draft?.ramo === 'moto' ? 'moto' : 'auto';
}

function getInitialFormData() {
  const defaults = createDefaultFormData();
  const draft = readDraftFromSession()?.formData;
  if (!isPlainObject(draft)) return defaults;

  const rawCobertura = isPlainObject(draft.cobertura) ? draft.cobertura : {};
  const coberturaAuto = asString(rawCobertura.auto);
  const coberturaMoto = asString(rawCobertura.moto);
  const cilindrada = asString(draft.cilindrada);
  const localidad = asString(draft.localidad).trim();

  return {
    auto: normalizeRamoData(draft.auto, defaults.auto),
    moto: normalizeRamoData(draft.moto, defaults.moto),
    gnc: typeof draft.gnc === 'boolean' ? draft.gnc : defaults.gnc,
    cilindrada: VALID_CILINDRADAS.has(cilindrada)
      ? cilindrada
      : defaults.cilindrada,
    localidad: localidad || defaults.localidad,
    otraLocalidad: asString(draft.otraLocalidad, defaults.otraLocalidad),
    cobertura: {
      auto: VALID_COBERTURAS.auto.has(coberturaAuto)
        ? coberturaAuto
        : defaults.cobertura.auto,
      moto: VALID_COBERTURAS.moto.has(coberturaMoto)
        ? coberturaMoto
        : defaults.cobertura.moto
    }
  };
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

function AppContent() {
  const [ramo, setRamo] = useState(getInitialRamo); // 'auto' | 'moto'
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
      <Header />

      <main className="flex-grow">
        <Hero
          ramo={ramo}
          onRamoChange={handleRamoChange}
          formData={formData}
          setFormData={setFormData}
          marcaSelectRef={marcaSelectRef}
          cotizadorHighlight={cotizadorHighlight}
        />
        <LogosCompanias />
        <Planes
          ramo={ramo}
          onRamoChange={handleRamoChange}
          onSeleccionarPlan={handleSeleccionarPlan}
        />
        <Faq />
      </main>

      <Footer />
      <BotonWhatsApp onIrAlCotizador={() => irAlCotizador(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
