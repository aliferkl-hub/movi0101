import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluatePortalRouteAccess, normalizeAppPath } from './portalRouting.ts';

test('normalizeAppPath trims trailing slashes and lowercases routes', () => {
  assert.equal(normalizeAppPath('/'), '/');
  assert.equal(normalizeAppPath('/Master/'), '/master');
  assert.equal(normalizeAppPath('/mansao-maromba///'), '/mansao-maromba');
  assert.equal(normalizeAppPath(''), '/');
});

test('master_owner at / or /login redirects to /master and never unlocks /', () => {
  const rootEval = evaluatePortalRouteAccess({
    currentPath: '/',
    portalProfile: 'master_owner',
    isAuthenticated: true,
    isMaster: true,
    defaultPath: '/master',
  });
  assert.equal(rootEval.shouldRedirect, true);
  assert.equal(rootEval.redirectTarget, '/master');
  assert.equal(rootEval.isUnauthorizedPortalPath, false);

  const loginEval = evaluatePortalRouteAccess({
    currentPath: '/login',
    portalProfile: 'master_owner',
    isAuthenticated: true,
    isMaster: true,
    defaultPath: '/master',
  });
  assert.equal(loginEval.shouldRedirect, true);
  assert.equal(loginEval.redirectTarget, '/master');
});

test('master_owner at /master or /master/subpath is allowed directly without redirect', () => {
  for (const path of ['/master', '/master/', '/master/empresas']) {
    const res = evaluatePortalRouteAccess({
      currentPath: path,
      portalProfile: 'master_owner',
      isAuthenticated: true,
      isMaster: true,
      defaultPath: '/master',
    });
    assert.equal(res.shouldRedirect, false);
    assert.equal(res.isUnauthorizedPortalPath, false);
  }
});

test('master_owner keeps access to /primeiro-acesso and /onboarding', () => {
  for (const path of ['/primeiro-acesso', '/onboarding']) {
    const res = evaluatePortalRouteAccess({
      currentPath: path,
      portalProfile: 'master_owner',
      isAuthenticated: true,
      isMaster: true,
      defaultPath: '/master',
    });
    assert.equal(res.shouldRedirect, false);
    assert.equal(res.isUnauthorizedPortalPath, false);
  }
});

test('master_owner visiting another portal prefix gets denied and stays off unauthorized portal', () => {
  for (const path of ['/mansao-maromba', '/distribuidor', '/representante', '/lojista']) {
    const res = evaluatePortalRouteAccess({
      currentPath: path,
      portalProfile: 'master_owner',
      isAuthenticated: true,
      isMaster: true,
      defaultPath: '/master',
    });
    assert.equal(res.isUnauthorizedPortalPath, true);
    assert.equal(res.shouldRedirect, false);
  }
});

test('non-master portal profiles redirect from / to their own portal and are blocked from /master', () => {
  const cases = [
    { profile: 'mansao_maromba' as const, defaultPath: '/mansao-maromba' },
    { profile: 'distribuidor' as const, defaultPath: '/distribuidor' },
    { profile: 'representante' as const, defaultPath: '/representante' },
    { profile: 'lojista' as const, defaultPath: '/lojista' },
  ];

  for (const c of cases) {
    const atRoot = evaluatePortalRouteAccess({
      currentPath: '/',
      portalProfile: c.profile,
      isAuthenticated: true,
      isMaster: false,
      defaultPath: c.defaultPath,
    });
    assert.equal(atRoot.shouldRedirect, true);
    assert.equal(atRoot.redirectTarget, c.defaultPath);

    const atMaster = evaluatePortalRouteAccess({
      currentPath: '/master',
      portalProfile: c.profile,
      isAuthenticated: true,
      isMaster: false,
      defaultPath: c.defaultPath,
    });
    assert.equal(atMaster.isUnauthorizedPortalPath, true);

    const atOwn = evaluatePortalRouteAccess({
      currentPath: c.defaultPath,
      portalProfile: c.profile,
      isAuthenticated: true,
      isMaster: false,
      defaultPath: c.defaultPath,
    });
    assert.equal(atOwn.shouldRedirect, false);
    assert.equal(atOwn.isUnauthorizedPortalPath, false);
  }
});

test('movilog_legacy user is allowed at / and blocked from all MM portals including /master', () => {
  const atRoot = evaluatePortalRouteAccess({
    currentPath: '/',
    portalProfile: 'movilog_legacy',
    isAuthenticated: true,
    isMaster: false,
    defaultPath: '/',
  });
  assert.equal(atRoot.shouldRedirect, false);
  assert.equal(atRoot.isUnauthorizedPortalPath, false);

  for (const portalPath of ['/master', '/mansao-maromba', '/distribuidor', '/representante', '/lojista']) {
    const blocked = evaluatePortalRouteAccess({
      currentPath: portalPath,
      portalProfile: 'movilog_legacy',
      isAuthenticated: true,
      isMaster: false,
      defaultPath: '/',
    });
    assert.equal(blocked.isUnauthorizedPortalPath, true);
  }
});
