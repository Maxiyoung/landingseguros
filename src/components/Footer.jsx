import { ShieldCheck, ExternalLink as ExternalIcon, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import ExternalLink from './ui/ExternalLink';
import { PRODUCTOR, SSN_INFO } from '../config';

export default function Footer({ pagina = 'home' }) {
  return (
    <footer className="bg-[#0F172A] text-slate-300 relative overflow-hidden border-t border-slate-800/90 text-xs">
      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#6DA6C9]/45 to-transparent"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-11 sm:pt-12 pb-24 sm:pb-20 space-y-7">
        <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-7">
          <div className="flex flex-col items-center sm:items-start gap-2.5 max-w-md">
            <BrandLogo darkBg={true} href={pagina === 'moto' ? '/' : '#top'} />
            <p className="mt-1.5 text-slate-200 font-semibold text-sm text-center sm:text-left">
              {PRODUCTOR.nombreCompleto} — {PRODUCTOR.cargo}
            </p>
            <p className="text-slate-300/90 text-center sm:text-left leading-relaxed">
              SOMOSMAS Seguros es el canal comercial de {PRODUCTOR.nombreCompleto}, Productor Asesor de Seguros independiente autorizado por la Superintendencia de Seguros de la Nación (Matrícula N° {PRODUCTOR.matricula}). No somos una entidad aseguradora: las pólizas son emitidas exclusivamente por las compañías autorizadas.
            </p>
          </div>

          <div className="text-center sm:text-right space-y-2 bg-white/[0.03] border border-white/[0.08] rounded-2xl px-5 py-4 shrink-0">
            <p className="text-white font-semibold text-sm inline-flex items-center gap-1.5 justify-center sm:justify-end">
              <ShieldCheck aria-hidden="true" className="w-4 h-4 text-[#6DA6C9]" />
              <span>Matrícula SSN N° {PRODUCTOR.matricula}</span>
            </p>
            <p className="text-slate-300">
              {SSN_INFO.nombre}
              <span className="block text-slate-400">{SSN_INFO.subtitulo}</span>
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-0.5 pt-0.5 text-slate-300">
              <a
                href={SSN_INFO.telefonoHref}
                className="inline-flex items-center gap-1 py-1.5 hover:text-white transition-colors"
              >
                <Phone aria-hidden="true" className="w-3 h-3 text-[#6DA6C9]" />
                <span>{SSN_INFO.telefono}</span>
              </a>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <ExternalLink
                href={SSN_INFO.webUrl}
                className="inline-flex items-center gap-1 py-1.5 hover:text-white transition-colors"
              >
                <span>{SSN_INFO.webLabel}</span>
                <ExternalIcon aria-hidden="true" className="w-3 h-3 text-[#6DA6C9]" />
              </ExternalLink>
              <span aria-hidden="true" className="hidden sm:inline text-slate-600">·</span>
              <ExternalLink
                href={SSN_INFO.verificacionUrl}
                className="inline-flex items-center gap-1 py-1.5 text-[#7DB8DC] hover:text-white font-medium transition-colors"
              >
                <span>Verificar matrícula</span>
                <ExternalIcon aria-hidden="true" className="w-3 h-3" />
              </ExternalLink>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800/80 pt-5 space-y-3 text-[11px] text-slate-400 text-center sm:text-left leading-relaxed">
          <p>
            <strong className="text-slate-200 font-semibold">Cobertura en Córdoba:</strong>{' '}
            Atendemos asegurados en Córdoba Capital, Villa Carlos Paz, Alta Gracia, Sierras Chicas (Villa Allende, Mendiolaza, Unquillo, Río Ceballos, La Calera), Jesús María, Río Cuarto, Villa María, Río Tercero, San Francisco y toda la provincia de Córdoba.
          </p>
          <p>
            <strong className="text-slate-200 font-semibold">Privacidad y uso de datos:</strong>{' '}
            Este sitio no utiliza cookies de seguimiento ni almacena tus datos en servidores propios. Solo conserva un borrador temporal en el almacenamiento de sesión de tu navegador mientras la pestaña está abierta para no perder lo que escribiste. La información de tu consulta se envía únicamente cuando tocás el botón de WhatsApp y se usa exclusivamente para cotizar y asesorarte (Ley N° 25.326).
          </p>
          <p className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2.5 gap-y-1 pt-1">
            <strong className="text-slate-200 font-semibold">Secciones:</strong>
            <a href="/" className="text-[#7DB8DC] hover:text-white transition-colors">
              Seguro de Auto y Moto en Córdoba
            </a>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <a
              href="/seguro-de-motos-cordoba"
              className="text-[#7DB8DC] hover:text-white transition-colors"
            >
              Seguro de Motos Barato en Córdoba
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
