import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveVisualEnvironment } from './visualEnvironment';

test('unauthenticated login toggles exclusively between Mansão Maromba and MoviLog based on active portal selector', () => {
  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: false,
      currentPath: '/login',
      portalProfile: 'movilog_legacy',
      loginSelectedProfile: 'mansao_maromba',
    }),
    'mansao_maromba'
  );

  for (const profile of ['master_owner', 'distribuidor', 'representante', 'lojista']) {
    assert.equal(
      resolveVisualEnvironment({
        isAuthenticated: false,
        currentPath: '/login',
        portalProfile: 'movilog_legacy',
        loginSelectedProfile: profile,
      }),
      'movilog'
    );
  }
});

test('authenticated Mansão Maromba portal resolves exclusively to mansao_maromba', () => {
  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: true,
      currentPath: '/mansao-maromba',
      portalProfile: 'mansao_maromba',
      activeSection: 'overview',
    }),
    'mansao_maromba'
  );
});

test('authenticated Master Owner switches cleanly between MoviLog governance/legacy modules and Mansão Maromba tenant area', () => {
  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: true,
      currentPath: '/master',
      portalProfile: 'master_owner',
      activeSection: 'master_overview',
      activeLegacyModule: null,
    }),
    'movilog'
  );

  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: true,
      currentPath: '/master',
      portalProfile: 'master_owner',
      activeSection: 'mansao_maromba_admin',
      activeLegacyModule: null,
    }),
    'mansao_maromba'
  );

  // Entering MoviLog operational module inside Master must switch back to movilog
  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: true,
      currentPath: '/master',
      portalProfile: 'master_owner',
      activeSection: 'mansao_maromba_admin',
      activeLegacyModule: 'routing',
    }),
    'movilog'
  );
});

test('MoviLog operational portal and partner portals resolve exclusively to movilog', () => {
  assert.equal(
    resolveVisualEnvironment({
      isAuthenticated: true,
      currentPath: '/',
      portalProfile: 'movilog_legacy',
    }),
    'movilog'
  );

  for (const portal of ['distribuidor', 'representante', 'lojista'] as const) {
    assert.equal(
      resolveVisualEnvironment({
        isAuthenticated: true,
        currentPath: `/${portal}`,
        portalProfile: portal,
        activeSection: 'overview',
      }),
      'movilog'
    );
  }
});
