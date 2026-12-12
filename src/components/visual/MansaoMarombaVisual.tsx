import React, { useState } from 'react';

const mansaoMarombaBg = '/assets/aistudio/Emblema_Alien_gena_Neon_com_Espadas__1__0d7f6053.png';

export interface MansaoMarombaLogo3DProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MansaoMarombaLogo3DProps['size']>, string> = {
  sm: 'text-base sm:text-lg',
  md: 'text-xl sm:text-2xl',
  lg: 'text-3xl sm:text-4xl',
  xl: 'text-4xl sm:text-5xl xl:text-6xl',
};

export const MansaoMarombaLogo3D: React.FC<MansaoMarombaLogo3DProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <span
      data-testid="brand-logo-mansao-maromba"
      className={`brand-3d-wordmark select-none ${SIZE_CLASSES[size]} ${className}`}
      aria-label="Mansão Maromba"
    >
      <span aria-hidden="true" className="brand-3d-depth-layer">
        MANSÃO MAROMBA
      </span>
      <span className="brand-3d-mm">MANSÃO MAROMBA</span>
    </span>
  );
};

export interface MansaoMarombaBackgroundLayerProps {
  variant?: 'workspace' | 'hero';
  className?: string;
}

export const MansaoMarombaBackgroundLayer: React.FC<MansaoMarombaBackgroundLayerProps> = ({
  variant = 'workspace',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isHero = variant === 'hero';

  return (
    <div
      data-testid="visual-bg-mansao-maromba"
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${
        isHero ? 'absolute inset-0 z-0' : 'fixed inset-0 z-0'
      } bg-[#050409] ${className}`}
    >
      {/* Fallback cosmic neon aura */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 38%, rgba(139, 92, 246, 0.32), rgba(76, 29, 149, 0.14) 42%, #050409 78%)',
        }}
      />

      {!imgFailed && (
        <img
          src={mansaoMarombaBg}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover object-center transition-opacity duration-500 ${
            isHero ? 'opacity-90 scale-[1.01]' : 'opacity-35'
          }`}
        />
      )}

      {/* Controlled contrast scrim to preserve WCAG legibility over complex smoke/neon art */}
      <div
        className={`absolute inset-0 ${
          isHero
            ? 'bg-gradient-to-t from-[#050409]/95 via-[#050409]/35 to-[#050409]/55 lg:bg-gradient-to-r lg:from-[#050409]/92 lg:via-[#050409]/40 lg:to-[#050409]/25'
            : 'bg-gradient-to-b from-[#07060d]/80 via-[#07060d]/72 to-[#050409]/92'
        }`}
      />
    </div>
  );
};
