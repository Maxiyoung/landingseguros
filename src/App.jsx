import { useState, useRef, useEffect } from 'react';
import { COBERTURAS_POR_RAMO } from './data/coberturas';
import { PRODUCTOR } from './config';
import TopBar from './components/TopBar';
import Header from './components/Header';
import Hero from './components/Hero';
import LogosCompanias from './components/LogosCompanias';
import Planes from './components/Planes';
import Emergencia from './components/Emergencia';
import Footer from './components/Footer';
import BotonWhatsApp from './components/BotonWhatsApp';

const DRAFT_STORAGE_KEY = 'somosmas_cotizador_draft_v1';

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

function readDraftFromSession() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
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
  if (!draft || typeof draft !== 'object') return defaults;

  return {
    ...defaults,
    ...draft,
    auto: {
      ...defaults.auto,
      ...(draft.auto && typeof draft.auto === 'object' ? draft.auto : {})
    },
    moto: {
      ...defaults.moto,
      ...(draft.moto && typeof draft.moto === 'object' ? draft.moto : {})
    },
    cobertura: {
      ...defaults.cobertura,
      ...(draft.cobertura && typeof draft.cobertura === 'object' ? draft.cobertura : {})
    }
  };
}

export default function App() {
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
        JSON.stringify({ ramo, formData })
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
  };

  const irAlCotizador = (conResaltado = false) => {
    const cotizadorEl = document.getElementById('cotizador');
    if (cotizadorEl) {
      cotizadorEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (conResaltado) {
      setCotizadorHighlight(true);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => {
        setCotizadorHighlight(false);
      }, 1300);
    }
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => {
      marcaSelectRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  const handleSeleccionarPlan = (nuevoRamo, valorCobertura) => {
    setRamo(nuevoRamo);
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
        <Emergencia />
      </main>

      <Footer />
      <BotonWhatsApp onIrAlCotizador={() => irAlCotizador(false)} />
    </div>
  );
}
