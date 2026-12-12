import React, { useState } from 'react';
import movilogBg from '../../assets/images/movilog_background_1797031650298.jpg';

export interface MoviLogLogo3DProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MoviLogLogo3DProps['size']>, string> = {
  sm: 'text-base sm:text-lg',
  md: 'text-xl sm:text-2xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl xl:text-6xl',
};

export const MoviLogLogo3D: React.FC<MoviLogLogo3DProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <span
      data-testid="brand-logo-movilog"
      className={`brand-3d-wordmark select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-label="MoviLog"
    >
      <span aria-hidden="true" className="brand-3d-depth-layer">
        MOVILOG
      </span>
      <span className="brand-3d-movi">MOVI</span>
      <span className="brand-3d-log">LOG</span>
    </span>
  );
};

export interface MoviLogBackgroundLayerProps {
  variant?: 'workspace' | 'hero';
  className?: string;
}

export const MoviLogBackgroundLayer: React.FC<MoviLogBackgroundLayerProps> = ({
  variant = 'workspace',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isHero = variant === 'hero';

  return (
    <div
      data-testid="visual-bg-movilog"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${
        isHero ? 'absolute inset-0 z-0' : 'fixed inset-0 z-0'
      } bg-[#05050b] ${className}`}
    >
      {/* Fallback deep violet Eden aura */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 44%, rgba(124, 58, 237, 0.28), rgba(59, 7, 100, 0.14) 45%, #05050b 80%)',
        }}
      />

      {!imgFailed && (
        <img
          src={movilogBg}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
            isHero ? 'opacity-90 scale-[1.01]' : 'opacity-32'
          }`}
        />
      )}

      {/* Controlled obsidian scrim preserving crisp contrast for SaaS tables, inputs, and forms */}
      <div
        className={`absolute inset-0 ${
          isHero
            ? 'bg-gradient-to-t from-[#05050b]/95 via-[#05050b]/35 to-[#05050b]/55 lg:bg-gradient-to-r lg:from-[#05050b]/92 lg:via-[#05050b]/42 lg:to-[#05050b]/25'
            : 'bg-gradient-to-b from-[#07070e]/82 via-[#07070e]/76 to-[#05050b]/94'
        }`}
      />
    </div>
  );
};
