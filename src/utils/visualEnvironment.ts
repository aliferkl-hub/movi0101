import type { MmPortalProfile } from '../types';

export type VisualEnvironment = 'mansao_maromba' | 'movilog';

export interface VisualEnvironmentInput {
  isAuthenticated: boolean;
  currentPath: string;
  portalProfile: MmPortalProfile;
  activeSection?: string | null;
  activeLegacyModule?: string | null;
  loginSelectedProfile?: string | null;
}

function normalizeRoute(path: string): string {
  const cleaned = String(path || '/').replace(/\/+$/, '').toLowerCase();
  return cleaned || '/';
}

/**
 * Resolves which visual identity layer must be active exclusively for the current area.
 * Never mixes Mansão Maromba and MoviLog visual identities in the same viewport.
 */
export function resolveVisualEnvironment(
  input: VisualEnvironmentInput
): VisualEnvironment {
  const path = normalizeRoute(input.currentPath);

  if (!input.isAuthenticated) {
    if (path === '/mansao-maromba' || path.startsWith('/mansao-maromba/')) {
      return 'mansao_maromba';
    }
    return input.loginSelectedProfile === 'mansao_maromba'
      ? 'mansao_maromba'
      : 'movilog';
  }

  if (
    input.portalProfile === 'mansao_maromba' ||
    path === '/mansao-maromba' ||
    path.startsWith('/mansao-maromba/')
  ) {
    return 'mansao_maromba';
  }

  if (
    input.portalProfile === 'master_owner' &&
    !input.activeLegacyModule &&
    input.activeSection === 'mansao_maromba_admin'
  ) {
    return 'mansao_maromba';
  }

  return 'movilog';
}
