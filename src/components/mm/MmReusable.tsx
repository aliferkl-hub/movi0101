import React, { useState } from 'react';
import { ShieldAlert, ArrowLeft, Layers, Building2, Sparkles } from 'lucide-react';
import { MM_MEDIA_REGISTRY, MmMediaKey } from '../../lib/mmMedia';
import { MansaoMarombaLogo3D } from '../visual/MansaoMarombaVisual';
import { MoviLogLogo3D } from '../visual/MoviLogVisual';

interface MmMediaFrameProps {
  mediaKey: MmMediaKey;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  scrimClassName?: string;
  children?: React.ReactNode;
}

export const CommunityImpactVisual: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#0e0c18] via-[#17122a] to-[#09090f] ${className}`}
      aria-label={MM_MEDIA_REGISTRY.impacto.alt}
    >
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 22%, rgba(124, 58, 237, 0.36), transparent 46%), radial-gradient(circle at 84% 78%, rgba(245, 158, 11, 0.22), transparent 42%)',
        }}
      />
      <svg
        viewBox="0 0 640 320"
        className="w-full h-full object-cover"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={MM_MEDIA_REGISTRY.impacto.alt}
      >
        <defs>
          <linearGradient id="mmImpactLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#c4b5fd" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <g stroke="#2a2440" strokeWidth="1">
          <line x1="0" y1="80" x2="640" y2="80" />
          <line x1="0" y1="160" x2="640" y2="160" />
          <line x1="0" y1="240" x2="640" y2="240" />
          <line x1="160" y1="0" x2="160" y2="320" />
          <line x1="320" y1="0" x2="320" y2="320" />
          <line x1="480" y1="0" x2="480" y2="320" />
        </g>
        <path
          d="M 60 230 Q 190 120 320 175 T 580 95"
          fill="none"
          stroke="url(#mmImpactLine)"
          strokeWidth="2.5"
        />
        <path
          d="M 90 265 Q 240 210 380 225 T 590 155"
          fill="none"
          stroke="#7c3aed"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        {[
          { cx: 60, cy: 230, r: 5 },
          { cx: 195, cy: 158, r: 6 },
          { cx: 320, cy: 175, r: 8 },
          { cx: 455, cy: 142, r: 6 },
          { cx: 580, cy: 95, r: 7 },
        ].map((node, idx) => (
          <g key={idx}>
            <circle cx={node.cx} cy={node.cy} r={node.r * 2.2} fill="#8b5cf6" fillOpacity="0.16" />
            <circle cx={node.cx} cy={node.cy} r={node.r} fill="#c4b5fd" stroke="#07070b" strokeWidth="2" />
          </g>
        ))}
        <rect x="44" y="246" width="22" height="44" rx="2" fill="#181826" stroke="#312c48" />
        <rect x="74" y="232" width="28" height="58" rx="2" fill="#1d1a30" stroke="#3b3358" />
        <rect x="110" y="252" width="20" height="38" rx="2" fill="#151422" stroke="#2d2842" />
        <rect x="515" y="198" width="30" height="92" rx="2" fill="#1c182e" stroke="#3c345c" />
        <rect x="553" y="220" width="24" height="70" rx="2" fill="#161524" stroke="#2f2a46" />
      </svg>
    </div>
  );
};

export const MmMediaFrame: React.FC<MmMediaFrameProps> = ({
  mediaKey,
  className = '',
  imgClassName = '',
  priority = false,
  scrimClassName = 'bg-gradient-to-t from-[#07070b] via-[#07070b]/45 to-transparent',
  children,
}) => {
  const [hasError, setHasError] = useState(false);
  const media = MM_MEDIA_REGISTRY[mediaKey];

  return (
    <div className={`relative overflow-hidden bg-[#111118] ${className}`}>
      {mediaKey === 'impacto' || !media.src || hasError ? (
        <CommunityImpactVisual className="w-full h-full" />
      ) : (
        <img
          src={media.src}
          alt={media.alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      )}

      <div className={`pointer-events-none absolute inset-0 ${scrimClassName}`} />
      {children}
    </div>
  );
};

interface MmLogoSlotProps {
  brand: 'mansao_maromba' | 'movilog' | 'dual';
  compact?: boolean;
}

export const MmLogoSlot: React.FC<MmLogoSlotProps> = ({ brand, compact = false }) => {
  if (brand === 'mansao_maromba') {
    return (
      <div
        className={`inline-flex items-center gap-2.5 border border-[#8b5cf6]/35 bg-[#0b0914]/85 backdrop-blur-sm rounded-xl ${
          compact ? 'px-3 py-1.5' : 'px-4 py-2'
        }`}
      >
        <MansaoMarombaLogo3D size={compact ? 'sm' : 'md'} />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 border border-[#8b5cf6]/35 bg-[#0b0b12]/85 backdrop-blur-sm rounded-xl ${
        compact ? 'px-3 py-1.5' : 'px-4 py-2'
      }`}
    >
      <MoviLogLogo3D size={compact ? 'sm' : 'md'} />
    </div>
  );
};

interface MmModuleHeaderProps {
  mediaKey: MmMediaKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  logoBrand?: 'mansao_maromba' | 'movilog' | 'dual';
  action?: React.ReactNode;
}

export const MmModuleHeader: React.FC<MmModuleHeaderProps> = ({
  mediaKey,
  eyebrow,
  title,
  subtitle,
  logoBrand = 'dual',
  action,
}) => {
  return (
    <section className="relative rounded-2xl overflow-hidden border border-[#282636] bg-[#111118] mm-reveal">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#c4b5fd]">
                {eyebrow}
              </span>
              <MmLogoSlot brand={logoBrand} compact />
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white uppercase leading-[1.02]">
              {title}
            </h1>
            <p className="text-sm text-[#c7c3d4] max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>

          {action && <div className="pt-1">{action}</div>}
        </div>

        <div className="lg:col-span-5 min-h-[200px] lg:min-h-[230px] border-t lg:border-t-0 lg:border-l border-[#282636]">
          <MmMediaFrame
            mediaKey={mediaKey}
            className="w-full h-full min-h-[200px]"
            scrimClassName="bg-gradient-to-r from-[#111118]/90 via-[#111118]/25 to-transparent lg:bg-gradient-to-r lg:from-[#111118] lg:via-[#111118]/20 lg:to-transparent"
          >
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
              <span className="text-[11px] font-medium text-[#e5e2f0] bg-[#07070b]/80 px-2.5 py-1 rounded border border-[#282636]">
                {MM_MEDIA_REGISTRY[mediaKey].title}
              </span>
            </div>
          </MmMediaFrame>
        </div>
      </div>
    </section>
  );
};

export const MmSurfaceCard: React.FC<{
  title: string;
  description?: string;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}> = ({ title, description, rightSlot, children, className = '' }) => {
  return (
    <div className={`rounded-2xl border border-[#282636] bg-[#111118] p-5 sm:p-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-[#f5f3fa]">{title}</h2>
          {description && <p className="text-xs text-[#a6a2b5] mt-0.5">{description}</p>}
        </div>
        {rightSlot}
      </div>
      {children}
    </div>
  );
};

interface MmModulePlaceholderProps {
  mediaKey: MmMediaKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  scopeSummary: string;
  plannedCapabilities: string[];
  logoBrand?: 'mansao_maromba' | 'movilog' | 'dual';
  phaseTag?: string;
  action?: React.ReactNode;
}

export const MmModulePlaceholder: React.FC<MmModulePlaceholderProps> = ({
  mediaKey,
  eyebrow,
  title,
  subtitle,
  scopeSummary,
  plannedCapabilities,
  logoBrand = 'dual',
  phaseTag = 'Ambiente preparado na Fase 2',
  action,
}) => {
  return (
    <div className="space-y-6 mm-reveal">
      <MmModuleHeader
        mediaKey={mediaKey}
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        logoBrand={logoBrand}
        action={action}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <MmSurfaceCard
          title="Arquitetura e Escopo do Módulo"
          description={phaseTag}
          className="lg:col-span-7"
          rightSlot={
            <span className="text-[11px] font-medium text-[#a6a2b5] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#8b5cf6]" />
              <span>Estrutura multi-tenant pronta</span>
            </span>
          }
        >
          <p className="text-sm text-[#d6d2e2] leading-relaxed mb-5">{scopeSummary}</p>

          <div className="border-t border-[#282636] pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#a6a2b5] mb-3">
              Capacidades previstas para este módulo
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {plannedCapabilities.map((item, idx) => (
                <li
                  key={idx}
                  className="text-xs text-[#e5e2f0] bg-[#181822] border border-[#282636] rounded-xl px-3.5 py-2.5 flex items-start gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#8b5cf6] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </MmSurfaceCard>

        <MmSurfaceCard
          title="Estado Real da Base"
          description="Sem dados comerciais fictícios"
          className="lg:col-span-5"
          rightSlot={<Building2 className="w-4 h-4 text-[#8b5cf6]" />}
        >
          <div className="space-y-3 text-xs text-[#c7c3d4]">
            <div className="rounded-xl bg-[#181822] border border-[#282636] p-4">
              <p className="font-semibold text-white mb-1">Aguardando próxima fase operacional</p>
              <p className="text-[#a6a2b5] leading-relaxed">
                As rotas, permissões de servidor, layout e isolamento por empresa já estão ativos.
                Os registros operacionais e métricas passarão a aparecer aqui conforme os módulos
                forem conectados aos fluxos reais da operação.
              </p>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#a6a2b5] pt-1">
              <span>Isolamento Multi-Tenant</span>
              <span className="text-[#c4b5fd] font-medium">Ativo via companyId</span>
            </div>
          </div>
        </MmSurfaceCard>
      </div>
    </div>
  );
};

export const MmAccessDeniedView: React.FC<{
  attemptedPath: string;
  authorizedPath: string;
  verifiedProfileLabel: string;
  onReturnAuthorized: () => void;
}> = ({ attemptedPath, authorizedPath, verifiedProfileLabel, onReturnAuthorized }) => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-2xl border border-rose-500/35 bg-[#111118] p-7 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-white">Acesso Restrito pelo Servidor</h2>
        <p className="text-sm text-[#c7c3d4] leading-relaxed">
          A rota <span className="font-mono text-white">{attemptedPath}</span> não pertence ao perfil
          autenticado <strong className="text-white">{verifiedProfileLabel}</strong>. As permissões
          são determinadas exclusivamente pela sua conta no servidor.
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={onReturnAuthorized}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ir para meu ambiente autorizado ({authorizedPath})</span>
          </button>
        </div>
      </div>
    </div>
  );
};
