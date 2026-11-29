import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Car,
  Bike,
  MessageCircle,
  FileText,
  Lock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ExternalLink as ExternalIcon
} from 'lucide-react';
import SelectorVehiculo from './SelectorVehiculo';
import SearchableSelect from '../ui/SearchableSelect';
import SegmentedControl from '../ui/SegmentedControl';
import ExternalLink from '../ui/ExternalLink';
import { getFieldInputClass } from '../ui/formStyles';
import { LIMITES_FORMULARIO, MENSAJES_WHATSAPP } from '../../config';
import {
  MARCAS_AUTOS_AR,
  MARCAS_MOTOS_AR,
  ANIO_ACTUAL,
  ANIO_MINIMO_LISTA,
  ANIOS_ANTERIORES,
  LOCALIDADES_CORDOBA,
  inferirCilindradaMoto
} from '../../data/vehiculos';
import { COBERTURAS_POR_RAMO } from '../../data/coberturas';
import {
  abrirWhatsAppEnNuevaPestana,
  armarMensajeCotizacion,
  copiarAlPortapapeles,
  linkWhatsApp
} from '../../utils/whatsapp';

const RAMO_OPTIONS = [
  { value: 'auto', label: 'Cotizar Auto', icon: Car },
  { value: 'moto', label: 'Cotizar Moto', icon: Bike }
];

const RAMO_SELECTOR_CONFIG = {
  auto: {
    catalogoMarcas: MARCAS_AUTOS_AR,
    labelMarca: 'Marca del auto',
    placeholderMarca: 'Seleccioná la marca...',
    placeholderOtraMarca: 'Escribí la marca (Ej: Mitsubishi, Subaru, Volvo...)',
    placeholderModeloDirecto: 'Escribí el modelo (Ej: Lancer, Forester, XC60...)',
    placeholderVersion: 'Ej: 1.6 Active, 4x4 SRX, Trendline...'
  },
  moto: {
    catalogoMarcas: MARCAS_MOTOS_AR,
    labelMarca: 'Marca de la moto',
    placeholderMarca: 'Seleccioná la marca...',
    placeholderOtraMarca: 'Escribí la marca (Ej: Triumph, Ducati, Husqvarna...)',
    placeholderModeloDirecto: 'Escribí el modelo (Ej: Speed 400, Scrambler, 250...)',
    placeholderVersion: 'Ej: ABS, Base, Full, Touring...'
  }
};

const GNC_OPTIONS = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' }
];

const CILINDRADA_OPTIONS = [
  { value: 'Hasta 250cc', label: 'Hasta 250cc' },
  { value: 'Más de 250cc', label: 'Más de 250cc' }
];

const USO_OPTIONS = [
  { value: 'Particular', label: 'Particular' },
  { value: 'Comercial / Apps', label: 'Apps / Trabajo' }
];

function esOtroAnioValido(valor) {
  const anioStr = (valor || '').trim();
  if (!anioStr) return false;
  const anioNum = Number(anioStr);
  return (
    Number.isInteger(anioNum) &&
    anioNum >= LIMITES_FORMULARIO.anioMinimo &&
    anioNum < ANIO_MINIMO_LISTA
  );
}

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
}

function focusFieldWithScroll(el) {
  if (!el) return;
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'center'
  });
  el.focus({ preventScroll: true });
}

export default function Cotizador({
  ramo,
  onRamoChange,
  formData,
  setFormData,
  marcaSelectRef,
  highlighted = false
}) {
  const idPrefix = useId();
  const [errors, setErrors] = useState({});
  const [envioReciente, setEnvioReciente] = useState(null);
  const [estadoCopia, setEstadoCopia] = useState('idle'); // 'idle' | 'ok' | 'error'

  const otraMarcaInputRef = useRef(null);
  const modeloSelectRef = useRef(null);
  const otroModeloInputRef = useRef(null);
  const anioSelectRef = useRef(null);
  const localidadSelectRef = useRef(null);
  const otraLocalidadInputRef = useRef(null);
  const otroAnioInputRef = useRef(null);
  const envioBannerRef = useRef(null);
  const copyTimerRef = useRef(null);
  const focusExtraTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (focusExtraTimerRef.current) clearTimeout(focusExtraTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!envioReciente) return;
    envioBannerRef.current?.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'nearest'
    });
  }, [envioReciente]);

  const scheduleFocusExtra = (ref) => {
    if (focusExtraTimerRef.current) clearTimeout(focusExtraTimerRef.current);
    focusExtraTimerRef.current = setTimeout(() => {
      ref.current?.focus();
    }, 60);
  };

  const updateFormData = (next) => {
    setEnvioReciente(null);
    setEstadoCopia('idle');
    setFormData(next);
  };

  const anioId = `${idPrefix}-anio`;
  const anioLabelId = `${idPrefix}-anio-label`;
  const localidadId = `${idPrefix}-localidad`;
  const localidadLabelId = `${idPrefix}-localidad-label`;
  const coberturaId = `${idPrefix}-cobertura`;
  const coberturaLabelId = `${idPrefix}-cobertura-label`;
  const errorAlertId = `${idPrefix}-error-alert`;

  const aniosOptions = useMemo(
    () => [
      { value: `${ANIO_ACTUAL} / 0km`, label: `${ANIO_ACTUAL} · 0km` },
      ...ANIOS_ANTERIORES.map((a) => ({ value: a, label: a }))
    ],
    []
  );

  const coberturaOptions = useMemo(
    () => [
      ...COBERTURAS_POR_RAMO[ramo].map((plan) => ({
        value: plan.valor,
        label: plan.labelSelect
      })),
      { value: 'Quiero asesoramiento', label: 'No sé cuál elegir — quiero asesoramiento' }
    ],
    [ramo]
  );

  const coberturaActual =
    typeof formData.cobertura === 'object' && formData.cobertura !== null
      ? formData.cobertura[ramo]
      : formData.cobertura;

  const datosRamo = formData[ramo];
  const anioSeleccionado = datosRamo.anio ?? '';
  const otroAnioValor = datosRamo.otroAnio ?? '';
  const usoSeleccionado = datosRamo.uso || 'Particular';
  const versionVal = (datosRamo.version || '').trim();

  const marcaVal =
    datosRamo.marca === 'OTRA'
      ? (datosRamo.otraMarca || '').trim()
      : (datosRamo.marca || '').trim();
  const modeloVal =
    datosRamo.marca === 'OTRA' || datosRamo.modelo === 'OTRO'
      ? (datosRamo.otroModelo || '').trim()
      : (datosRamo.modelo || '').trim();
  const anioVal =
    anioSeleccionado === 'OTRO'
      ? esOtroAnioValido(otroAnioValor)
        ? otroAnioValor.trim()
        : ''
      : anioSeleccionado;
  const localidadVal =
    formData.localidad === 'OTRA'
      ? (formData.otraLocalidad || '').trim()
      : (formData.localidad || '').trim();

  const pasoVehiculoListo = Boolean(marcaVal && modeloVal);
  const pasoAnioYZonaListo = Boolean(anioVal && localidadVal);
  const pasosCompletos = (pasoVehiculoListo ? 1 : 0) + (pasoAnioYZonaListo ? 1 : 0) + 1;
  const isFormReady = pasoVehiculoListo && pasoAnioYZonaListo;

  const clearError = (key) => {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
  };

  const clearErrors = (keys) => {
    if (!keys || keys.length === 0) return;
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const k of keys) {
        if (next[k]) {
          next[k] = false;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = {};
    if (!datosRamo.marca) nextErrors.marca = true;
    if (datosRamo.marca === 'OTRA' && !(datosRamo.otraMarca || '').trim()) {
      nextErrors.otraMarca = true;
    }
    if (datosRamo.marca === 'OTRA' && !(datosRamo.otroModelo || '').trim()) {
      nextErrors.modelo = true;
    }
    if (datosRamo.marca && datosRamo.marca !== 'OTRA' && !datosRamo.modelo) {
      nextErrors.modelo = true;
    }
    if (datosRamo.modelo === 'OTRO' && !(datosRamo.otroModelo || '').trim()) {
      nextErrors.otroModelo = true;
    }
    if (!anioSeleccionado) nextErrors.anio = true;
    if (anioSeleccionado === 'OTRO' && !esOtroAnioValido(otroAnioValor)) {
      nextErrors.otroAnio = true;
    }
    if (!formData.localidad) nextErrors.localidad = true;
    if (formData.localidad === 'OTRA' && !(formData.otraLocalidad || '').trim()) {
      nextErrors.otraLocalidad = true;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.marca) {
        focusFieldWithScroll(marcaSelectRef.current);
      } else if (nextErrors.otraMarca) {
        focusFieldWithScroll(otraMarcaInputRef.current);
      } else if (nextErrors.modelo) {
        focusFieldWithScroll(modeloSelectRef.current);
      } else if (nextErrors.otroModelo) {
        focusFieldWithScroll(otroModeloInputRef.current);
      } else if (nextErrors.anio) {
        focusFieldWithScroll(anioSelectRef.current);
      } else if (nextErrors.otroAnio) {
        focusFieldWithScroll(otroAnioInputRef.current);
      } else if (nextErrors.localidad) {
        focusFieldWithScroll(localidadSelectRef.current);
      } else if (nextErrors.otraLocalidad) {
        focusFieldWithScroll(otraLocalidadInputRef.current);
      }
      return;
    }

    setErrors({});
    const mensaje = armarMensajeCotizacion(ramo, formData);
    setEnvioReciente({ mensaje, url: linkWhatsApp(mensaje) });
    setEstadoCopia('idle');
    abrirWhatsAppEnNuevaPestana(mensaje);
  };

  const handleCopiarResumen = async () => {
    if (!envioReciente?.mensaje) return;
    const copiadoOk = await copiarAlPortapapeles(envioReciente.mensaje);
    setEstadoCopia(copiadoOk ? 'ok' : 'error');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setEstadoCopia('idle'), 3000);
  };

  const hasValidationErrors = Object.values(errors).some(Boolean);
  const mensajeError =
    errors.otroAnio &&
    !errors.marca &&
    !errors.otraMarca &&
    !errors.modelo &&
    !errors.otroModelo &&
    !errors.localidad &&
    !errors.otraLocalidad
      ? `Ingresá un año válido entre ${LIMITES_FORMULARIO.anioMinimo} y ${ANIO_MINIMO_LISTA - 1}.`
      : 'Completá los campos marcados para armar tu consulta.';
  const selectorConfig = RAMO_SELECTOR_CONFIG[ramo];

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="absolute -inset-2 rounded-[34px] bg-gradient-to-br from-[#6DA6C9]/22 via-transparent to-[#21699B]/18 blur-xl opacity-75 pointer-events-none"
      />

      <div
        className={`relative bg-white/95 backdrop-blur-md rounded-[28px] border transition-all duration-500 ${
          highlighted
            ? 'border-[#6DA6C9] ring-4 ring-[#6DA6C9]/30 shadow-[0_28px_70px_-14px_rgba(33,105,155,0.28)]'
            : 'border-stone-200/90 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.14),0_4px_16px_-4px_rgba(15,23,42,0.05)]'
        }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[27px] overflow-hidden"
        >
          <div className="h-1 w-full bg-gradient-to-r from-[#0F172A] via-[#21699B] to-[#6DA6C9]" />
        </div>

        <div className="p-5 sm:p-6">
          <SegmentedControl
            options={RAMO_OPTIONS}
            value={ramo}
            onChange={(nuevoRamo) => {
              setErrors({});
              setEnvioReciente(null);
              setEstadoCopia('idle');
              onRamoChange(nuevoRamo);
            }}
            variant="card"
            mode="radiogroup"
            ariaLabel="Seleccionar tipo de vehículo"
            className="grid w-full mb-3.5"
          />

          {/* Barra de progreso real por paso (3 segmentos independientes) */}
          <div className="mb-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <div className="flex items-center gap-2 text-slate-600">
                <span className={pasoVehiculoListo ? 'text-[#0F172A] font-bold' : ''}>
                  1. Vehículo
                </span>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span className={pasoAnioYZonaListo ? 'text-[#0F172A] font-bold' : ''}>
                  2. Año y zona
                </span>
                <span aria-hidden="true" className="text-stone-400">·</span>
                <span className="text-[#0F172A] font-bold">3. Plan</span>
              </div>
              <span
                className={`inline-flex items-center gap-1 transition-colors ${
                  isFormReady ? 'text-emerald-700 font-bold' : 'text-slate-600'
                }`}
              >
                {isFormReady ? (
                  <>
                    <CheckCircle2 aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Listo</span>
                  </>
                ) : (
                  <span>{pasosCompletos}/3</span>
                )}
              </span>
            </div>
            <div aria-hidden="true" className="grid grid-cols-3 gap-1.5 h-1 w-full">
              <span
                className={`h-full rounded-full transition-colors duration-300 ${
                  pasoVehiculoListo
                    ? isFormReady
                      ? 'bg-emerald-500'
                      : 'bg-[#21699B]'
                    : 'bg-stone-200/90'
                }`}
              />
              <span
                className={`h-full rounded-full transition-colors duration-300 ${
                  pasoAnioYZonaListo
                    ? isFormReady
                      ? 'bg-emerald-500'
                      : 'bg-[#21699B]'
                    : 'bg-stone-200/90'
                }`}
              />
              <span
                className={`h-full rounded-full transition-colors duration-300 ${
                  isFormReady ? 'bg-emerald-500' : 'bg-[#6DA6C9]'
                }`}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3">
            <div key={ramo} className="relative z-30 space-y-3 animate-panel-in">
              <SelectorVehiculo
                catalogoMarcas={selectorConfig.catalogoMarcas}
                datos={datosRamo}
                errors={errors}
                errorDescribedBy={hasValidationErrors ? errorAlertId : undefined}
                onChange={(nuevoVehiculo, camposLimpiar = []) => {
                  const nextFormData = { ...formData, [ramo]: nuevoVehiculo };
                  if (ramo === 'moto') {
                    if (
                      nuevoVehiculo.modelo &&
                      nuevoVehiculo.modelo !== 'OTRO' &&
                      nuevoVehiculo.modelo !== datosRamo.modelo
                    ) {
                      const cilInferida = inferirCilindradaMoto(nuevoVehiculo.modelo);
                      if (cilInferida) {
                        nextFormData.cilindrada = cilInferida;
                      }
                    } else if (
                      (nuevoVehiculo.marca === 'OTRA' || nuevoVehiculo.modelo === 'OTRO') &&
                      nuevoVehiculo.otroModelo !== datosRamo.otroModelo
                    ) {
                      const cilInferida = inferirCilindradaMoto(nuevoVehiculo.otroModelo);
                      if (cilInferida) {
                        nextFormData.cilindrada = cilInferida;
                      }
                    }
                  }
                  updateFormData(nextFormData);
                  clearErrors(camposLimpiar);
                }}
                marcaSelectRef={marcaSelectRef}
                otraMarcaInputRef={otraMarcaInputRef}
                modeloSelectRef={modeloSelectRef}
                otroModeloInputRef={otroModeloInputRef}
                labelMarca={selectorConfig.labelMarca}
                placeholderMarca={selectorConfig.placeholderMarca}
                placeholderOtraMarca={selectorConfig.placeholderOtraMarca}
                placeholderModeloDirecto={selectorConfig.placeholderModeloDirecto}
                placeholderVersion={selectorConfig.placeholderVersion}
              />
            </div>

            {/* Fila compacta: Año (5 col) + Localidad (7 col) */}
            <div className="relative z-20 grid grid-cols-12 gap-2 sm:gap-3">
              <div className="col-span-5">
                <label
                  id={anioLabelId}
                  htmlFor={anioId}
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5 ml-1"
                >
                  Año
                </label>
                <SearchableSelect
                  id={anioId}
                  labelId={anioLabelId}
                  triggerRef={anioSelectRef}
                  compact
                  ariaLabel="Año del vehículo"
                  value={anioSeleccionado}
                  options={aniosOptions}
                  extraOption={{ value: 'OTRO', label: `Ant. a ${ANIO_MINIMO_LISTA}` }}
                  placeholder="Año..."
                  searchPlaceholder="Buscar año..."
                  invalid={Boolean(errors.anio)}
                  describedBy={errors.anio && hasValidationErrors ? errorAlertId : undefined}
                  onChange={(val) => {
                    clearErrors(['anio', 'otroAnio']);
                    updateFormData({
                      ...formData,
                      [ramo]: {
                        ...datosRamo,
                        anio: val,
                        otroAnio: val === 'OTRO' ? otroAnioValor : ''
                      }
                    });
                    if (val === 'OTRO') {
                      scheduleFocusExtra(otroAnioInputRef);
                    }
                  }}
                />
              </div>

              <div className="col-span-7">
                <label
                  id={localidadLabelId}
                  htmlFor={localidadId}
                  className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5 ml-1"
                >
                  Localidad
                </label>
                <SearchableSelect
                  id={localidadId}
                  labelId={localidadLabelId}
                  triggerRef={localidadSelectRef}
                  compact
                  align="right"
                  ariaLabel="Localidad"
                  value={formData.localidad}
                  options={LOCALIDADES_CORDOBA}
                  extraOption={{ value: 'OTRA', label: 'Otra localidad...' }}
                  placeholder="Elegí localidad..."
                  searchPlaceholder="Buscar localidad..."
                  invalid={Boolean(errors.localidad)}
                  describedBy={
                    errors.localidad && hasValidationErrors ? errorAlertId : undefined
                  }
                  onChange={(val) => {
                    clearErrors(['localidad', 'otraLocalidad']);
                    updateFormData({
                      ...formData,
                      localidad: val,
                      otraLocalidad: val === 'OTRA' ? formData.otraLocalidad : ''
                    });
                    if (val === 'OTRA') {
                      scheduleFocusExtra(otraLocalidadInputRef);
                    }
                  }}
                />
              </div>
            </div>

            {anioSeleccionado === 'OTRO' && (
              <div className="animate-field-in">
                <input
                  ref={otroAnioInputRef}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  aria-label={`Escribir año anterior a ${ANIO_MINIMO_LISTA}`}
                  aria-invalid={Boolean(errors.otroAnio) || undefined}
                  aria-describedby={
                    errors.otroAnio && hasValidationErrors ? errorAlertId : undefined
                  }
                  placeholder="Escribí el año del vehículo (Ej: 1992)"
                  value={otroAnioValor}
                  onChange={(e) => {
                    clearError('otroAnio');
                    const soloDigitos = e.target.value.replace(/\D/g, '').slice(0, 4);
                    updateFormData({
                      ...formData,
                      [ramo]: {
                        ...datosRamo,
                        otroAnio: soloDigitos
                      }
                    });
                  }}
                  className={getFieldInputClass({
                    invalid: Boolean(errors.otroAnio),
                    accentFocus: true
                  })}
                />
              </div>
            )}

            {formData.localidad === 'OTRA' && (
              <div className="animate-field-in">
                <input
                  ref={otraLocalidadInputRef}
                  type="text"
                  maxLength={LIMITES_FORMULARIO.localidadMaxLength}
                  aria-label="Escribir otra localidad"
                  aria-invalid={Boolean(errors.otraLocalidad) || undefined}
                  aria-describedby={
                    errors.otraLocalidad && hasValidationErrors ? errorAlertId : undefined
                  }
                  placeholder="Escribí tu ciudad o localidad (Ej: Oncativo, Laboulaye...)"
                  value={formData.otraLocalidad || ''}
                  onChange={(e) => {
                    clearError('otraLocalidad');
                    updateFormData({ ...formData, otraLocalidad: e.target.value });
                  }}
                  className={getFieldInputClass({
                    invalid: Boolean(errors.otraLocalidad),
                    accentFocus: true
                  })}
                />
              </div>
            )}

            <div className="space-y-2 py-0.5">
              {ramo === 'auto' ? (
                <div className="flex items-center justify-between gap-2 py-0.5 px-1">
                  <span id={`${idPrefix}-gnc-label`} className="text-sm font-semibold text-slate-800">
                    ¿Tiene GNC?
                  </span>
                  <SegmentedControl
                    options={GNC_OPTIONS}
                    value={formData.gnc ? 'si' : 'no'}
                    onChange={(val) => updateFormData({ ...formData, gnc: val === 'si' })}
                    variant="mini"
                    mode="radiogroup"
                    ariaLabelledBy={`${idPrefix}-gnc-label`}
                    buttonClassName="px-5"
                  />
                </div>
              ) : (
                <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1.5 min-[380px]:gap-2 py-0.5 px-1">
                  <span
                    id={`${idPrefix}-cil-label`}
                    className="text-sm font-semibold text-slate-800 shrink-0"
                  >
                    Cilindrada
                  </span>
                  <SegmentedControl
                    options={CILINDRADA_OPTIONS}
                    value={formData.cilindrada}
                    onChange={(val) => updateFormData({ ...formData, cilindrada: val })}
                    variant="mini"
                    mode="radiogroup"
                    ariaLabelledBy={`${idPrefix}-cil-label`}
                    className="w-full min-[380px]:w-auto"
                    buttonClassName="px-2.5 sm:px-3.5 text-xs"
                  />
                </div>
              )}

              <div className="flex flex-col min-[380px]:flex-row min-[380px]:items-center justify-between gap-1.5 min-[380px]:gap-2 py-0.5 px-1">
                <span
                  id={`${idPrefix}-uso-label`}
                  className="text-sm font-semibold text-slate-800 shrink-0"
                >
                  Uso
                </span>
                <SegmentedControl
                  options={USO_OPTIONS}
                  value={usoSeleccionado}
                  onChange={(val) =>
                    updateFormData({
                      ...formData,
                      [ramo]: { ...datosRamo, uso: val }
                    })
                  }
                  variant="mini"
                  mode="radiogroup"
                  ariaLabelledBy={`${idPrefix}-uso-label`}
                  className="w-full min-[380px]:w-auto"
                  buttonClassName="px-2.5 sm:px-3.5 text-xs"
                />
              </div>
            </div>

            <div className="relative z-10">
              <label
                id={coberturaLabelId}
                htmlFor={coberturaId}
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5 ml-1"
              >
                Cobertura
              </label>
              <SearchableSelect
                id={coberturaId}
                labelId={coberturaLabelId}
                ariaLabel="Cobertura"
                searchable={false}
                value={coberturaActual}
                options={coberturaOptions}
                onChange={(val) =>
                  updateFormData({
                    ...formData,
                    cobertura:
                      typeof formData.cobertura === 'object' && formData.cobertura !== null
                        ? { ...formData.cobertura, [ramo]: val }
                        : val
                  })
                }
              />
            </div>

            {hasValidationErrors && (
              <div
                id={errorAlertId}
                role="alert"
                className="animate-field-in flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium"
              >
                <AlertCircle aria-hidden="true" className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{mensajeError}</span>
              </div>
            )}

            {marcaVal && (modeloVal || anioVal) && (
              <div
                className={`animate-field-in flex items-start justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                  isFormReady
                    ? 'bg-emerald-50/70 border-emerald-200/80 text-slate-800'
                    : 'bg-[#F5F2EB]/85 border-stone-200/80 text-slate-700'
                }`}
              >
                <span className="line-clamp-2 leading-snug">
                  <span className="text-slate-600">
                    {isFormReady ? 'Listo para cotizar: ' : 'Tu consulta: '}
                  </span>
                  <strong className="text-[#0F172A]">
                    {[marcaVal, modeloVal, versionVal, anioVal, localidadVal]
                      .filter(Boolean)
                      .join(' · ')}
                  </strong>
                </span>
                <span
                  className={`w-2 h-2 rounded-full shrink-0 mt-1 ${
                    isFormReady ? 'bg-emerald-500' : 'bg-[#6DA6C9]'
                  }`}
                  aria-hidden="true"
                />
              </div>
            )}

            <button
              type="submit"
              className={`btn-shimmer w-full bg-gradient-to-r from-[#21699B] via-[#1B5B87] to-[#21699B] hover:from-[#1A5883] hover:to-[#164A6F] text-white font-semibold py-4 px-6 rounded-full active:scale-[0.985] transition-all duration-300 flex items-center justify-center gap-2.5 text-base cursor-pointer mt-1 ${
                isFormReady
                  ? 'shadow-[0_14px_32px_-6px_rgba(33,105,155,0.65)] ring-2 ring-[#6DA6C9]/40'
                  : 'shadow-[0_12px_28px_-8px_rgba(33,105,155,0.5)] hover:shadow-[0_16px_32px_-6px_rgba(33,105,155,0.65)]'
              }`}
            >
              <MessageCircle aria-hidden="true" className="w-5 h-5" />
              <span>
                {ramo === 'auto' ? 'Cotizar Auto por WhatsApp' : 'Cotizar Moto por WhatsApp'}
              </span>
            </button>

            {envioReciente && (
              <div
                ref={envioBannerRef}
                role="status"
                aria-live="polite"
                className="animate-field-in rounded-2xl bg-emerald-50/90 border border-emerald-200 p-3.5 text-xs text-slate-800 space-y-2.5"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2
                    aria-hidden="true"
                    className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5"
                  />
                  <p className="leading-snug">
                    <strong className="text-[#0F172A]">¡Consulta lista para enviar!</strong>{' '}
                    Si WhatsApp no se abrió automáticamente, podés reabrirlo o copiar el resumen.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <ExternalLink
                    href={envioReciente.url}
                    className="inline-flex items-center gap-1.5 bg-[#0F172A] hover:bg-[#21699B] text-white font-semibold px-3.5 py-2 rounded-lg transition-colors"
                  >
                    <span>Abrir WhatsApp</span>
                    <ExternalIcon aria-hidden="true" className="w-3 h-3" />
                  </ExternalLink>
                  <button
                    type="button"
                    onClick={handleCopiarResumen}
                    className="inline-flex items-center gap-1.5 bg-white hover:bg-stone-50 text-slate-800 font-semibold px-3.5 py-2 rounded-lg border border-slate-400/90 transition-colors cursor-pointer"
                  >
                    {estadoCopia === 'ok' ? (
                      <>
                        <Check aria-hidden="true" className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">¡Resumen copiado!</span>
                      </>
                    ) : estadoCopia === 'error' ? (
                      <>
                        <AlertCircle aria-hidden="true" className="w-3.5 h-3.5 text-rose-600" />
                        <span className="text-rose-700">No se pudo copiar</span>
                      </>
                    ) : (
                      <>
                        <Copy aria-hidden="true" className="w-3.5 h-3.5 text-slate-600" />
                        <span>Copiar resumen</span>
                      </>
                    )}
                  </button>
                </div>
                <span className="sr-only" aria-live="polite">
                  {estadoCopia === 'ok'
                    ? 'Resumen copiado al portapapeles'
                    : estadoCopia === 'error'
                    ? 'No se pudo copiar automáticamente; podés usar el botón Abrir WhatsApp'
                    : ''}
                </span>
              </div>
            )}

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-600 text-center">
              <Lock aria-hidden="true" className="w-3 h-3 text-[#21699B] shrink-0" />
              <span>Sin compromiso ni spam · Atención directa con tu productor</span>
            </p>

            <div className="pt-0.5 text-center lg:hidden">
              <ExternalLink
                href={linkWhatsApp(MENSAJES_WHATSAPP.revisarPoliza)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#21699B] hover:underline py-1"
              >
                <FileText aria-hidden="true" className="w-3.5 h-3.5 shrink-0" />
                <span>¿Ya tenés seguro? Mandá foto de tu póliza y comparamos sin costo</span>
              </ExternalLink>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
