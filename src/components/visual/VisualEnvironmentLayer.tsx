import React from 'react';
import type { VisualEnvironment } from '../../utils/visualEnvironment';
import {
  MansaoMarombaBackgroundLayer,
  MansaoMarombaLogo3D,
} from './MansaoMarombaVisual';
import { MoviLogBackgroundLayer, MoviLogLogo3D } from './MoviLogVisual';

export interface VisualEnvironmentLayerProps {
  environment: VisualEnvironment;
  variant?: 'workspace' | 'hero';
  className?: string;
}

/**
 * Renders exclusively the active environment background layer.
 * Never renders Mansão Maromba and MoviLog backgrounds together.
 */
export const VisualEnvironmentLayer: React.FC<VisualEnvironmentLayerProps> = ({
  environment,
  variant = 'workspace',
  className = '',
}) => {
  if (environment === 'mansao_maromba') {
    return <MansaoMarombaBackgroundLayer variant={variant} className={className} />;
  }
  return <MoviLogBackgroundLayer variant={variant} className={className} />;
};

export interface BrandWordmark3DProps {
  environment: VisualEnvironment;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

/**
 * Renders exclusively the 3D chrome wordmark for the active environment.
 */
export const BrandWordmark3D: React.FC<BrandWordmark3DProps> = ({
  environment,
  size = 'md',
  className = '',
}) => {
  if (environment === 'mansao_maromba') {
    return <MansaoMarombaLogo3D size={size} className={className} />;
  }
  return <MoviLogLogo3D size={size} className={className} />;
};
