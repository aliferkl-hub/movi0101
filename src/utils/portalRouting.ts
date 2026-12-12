import type { MmPortalProfile } from '../types';

export interface PortalPathEntry {
  prefix: string;
  profile: Exclude<MmPortalProfile, 'movilog_legacy'>;
  label: string;
}

export const PORTAL_PATH_ENTRIES: PortalPathEntry[] = [
  { prefix: '/master', profile: 'master_owner', label: 'Master Owner · MoviLog' },
  { prefix: '/mansao-maromba', profile: 'mansao_maromba', label: 'Mansão Maromba' },
  { prefix: '/distribuidor', profile: 'distribuidor', label: 'Distribuidor Regional' },
  { prefix: '/representante', profile: 'representante', label: 'Representante Comercial' },
  { prefix: '/lojista', profile: 'lojista', label: 'Lojista · Adega & Tabacaria' },
];

export function normalizeAppPath(rawPath: string): string {
  const cleaned = String(rawPath || '/').replace(/\/+$/, '').toLowerCase();
  return cleaned || '/';
}

export interface PortalRouteEvaluationInput {
  currentPath: string;
  portalProfile: MmPortalProfile;
  isAuthenticated: boolean;
  isMaster: boolean;
  defaultPath: string;
}

export interface PortalRouteEvaluationResult {
  normalizedPath: string;
  isOnboardingRoute: boolean;
  matchedPortalProfile: Exclude<MmPortalProfile, 'movilog_legacy'> | null;
  isUnauthorizedPortalPath: boolean;
  shouldRedirect: boolean;
  redirectTarget: string | null;
}

export function evaluatePortalRouteAccess(
  input: PortalRouteEvaluationInput
): PortalRouteEvaluationResult {
  const normalizedPath = normalizeAppPath(input.currentPath);
  const isOnboardingRoute =
    normalizedPath === '/primeiro-acesso' || normalizedPath === '/onboarding';

  const matchedEntry = PORTAL_PATH_ENTRIES.find(
    (entry) => normalizedPath === entry.prefix || normalizedPath.startsWith(`${entry.prefix}/`)
  );
  const matchedPortalProfile = matchedEntry?.profile ?? null;

  if (!input.isAuthenticated) {
    return {
      normalizedPath,
      isOnboardingRoute,
      matchedPortalProfile,
      isUnauthorizedPortalPath: false,
      shouldRedirect: false,
      redirectTarget: null,
    };
  }

  if (isOnboardingRoute && input.isMaster) {
    return {
      normalizedPath,
      isOnboardingRoute,
      matchedPortalProfile,
      isUnauthorizedPortalPath: false,
      shouldRedirect: false,
      redirectTarget: null,
    };
  }

  if (input.portalProfile !== 'movilog_legacy') {
    if (matchedPortalProfile && matchedPortalProfile !== input.portalProfile) {
      return {
        normalizedPath,
        isOnboardingRoute,
        matchedPortalProfile,
        isUnauthorizedPortalPath: true,
        shouldRedirect: false,
        redirectTarget: null,
      };
    }

    if (matchedPortalProfile === input.portalProfile) {
      return {
        normalizedPath,
        isOnboardingRoute,
        matchedPortalProfile,
        isUnauthorizedPortalPath: false,
        shouldRedirect: false,
        redirectTarget: null,
      };
    }

    // Redirect '/', '/login', non-master onboarding routes, or unmapped root paths
    // to the authenticated profile's dedicated portal (e.g. '/master' for master_owner).
    return {
      normalizedPath,
      isOnboardingRoute,
      matchedPortalProfile,
      isUnauthorizedPortalPath: false,
      shouldRedirect: normalizedPath !== input.defaultPath,
      redirectTarget: input.defaultPath,
    };
  }

  // Legacy MoviLog profile ('movilog_legacy')
  if (matchedPortalProfile) {
    return {
      normalizedPath,
      isOnboardingRoute,
      matchedPortalProfile,
      isUnauthorizedPortalPath: true,
      shouldRedirect: false,
      redirectTarget: null,
    };
  }

  if (normalizedPath === '/login' || isOnboardingRoute) {
    return {
      normalizedPath,
      isOnboardingRoute,
      matchedPortalProfile,
      isUnauthorizedPortalPath: false,
      shouldRedirect: true,
      redirectTarget: '/',
    };
  }

  return {
    normalizedPath,
    isOnboardingRoute,
    matchedPortalProfile,
    isUnauthorizedPortalPath: false,
    shouldRedirect: false,
    redirectTarget: null,
  };
}
