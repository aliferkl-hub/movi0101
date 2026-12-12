async page => {
  const results = [];
  const consoleErrors = [];
  const pageErrors = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    pageErrors.push(err.message);
  });

  // 1. Live unauthenticated endpoint check against real running server on :3000
  const liveMmStatus = await page.evaluate(async () => {
    const r1 = await fetch('/api/mm/context');
    const r2 = await fetch('/api/mm/portal/master_owner');
    return { ctxStatus: r1.status, portalStatus: r2.status };
  });
  if (liveMmStatus.ctxStatus !== 401 || liveMmStatus.portalStatus !== 401) {
    throw new Error(`Expected live /api/mm/* unauthenticated 401, got ${JSON.stringify(liveMmStatus)}`);
  }
  results.push({ step: 'live_unauthenticated_endpoints', status: 'ok', liveMmStatus });

  // Active simulated session mode for clean browser verification without mutating data/db.json
  let currentRole = 'master_owner';

  const makeAuthUser = (role) => {
    if (role === 'master_owner') {
      return {
        id: '312f0489-d5ba-4a34-b493-4ffe7318cf2e',
        email: 'Alifermadeiro@hotmail.com',
        name: 'Alifer Madeiro',
        role: 'master_owner',
        companyId: null,
        portalProfile: 'master_owner',
        permissions: ['platform:full_control', 'tenant:provision', 'users:manage_all'],
      };
    }
    if (role === 'lojista') {
      return {
        id: 'user_lojista_demo',
        email: 'lojista@teste.local',
        name: 'Adega Quebrada',
        role: 'lojista',
        companyId: 'comp_lojista_demo',
        portalProfile: 'lojista',
        permissions: ['store:overview', 'store:catalog_order', 'store:orders_track'],
      };
    }
    return {
      id: 'user_legacy_admin',
      email: 'admin@empresa.local',
      name: 'Admin Legado',
      role: 'company_admin',
      companyId: 'comp_legacy_demo',
      portalProfile: 'movilog_legacy',
      permissions: ['company:admin'],
    };
  };

  await page.route('**/api/**', async route => {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname;
    const json = (status, body) =>
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(body),
      });

    if (p === '/api/auth/status') {
      return json(200, {
        masterInitialized: true,
        onboardingCompleted: true,
        masterEmail: 'Alifermadeiro@hotmail.com',
      });
    }
    if (p === '/api/onboarding/status') {
      return json(200, {
        onboardingCompleted: true,
        onboardingPending: false,
        hasCompanies: false,
        masterInitialized: true,
        plataforma: 'MoviLog',
      });
    }
    if (p === '/api/auth/login') {
      const body = req.postDataJSON() || {};
      if (body.requestedProfile === 'lojista') currentRole = 'lojista';
      else if (body.requestedProfile === 'master_owner') currentRole = 'master_owner';
      const u = makeAuthUser(currentRole);
      return json(200, {
        token: `tok_${currentRole}`,
        user: u,
        company: u.companyId
          ? {
              id: u.companyId,
              nomeFantasia: 'Adega Teste',
              razaoSocial: 'Adega Teste Ltda',
              statusCadastro: 'ativo',
              statusAssinatura: 'assinatura_ativa',
              tipoOperacao: 'adega',
            }
          : null,
      });
    }
    if (p === '/api/auth/logout') {
      return json(200, { message: 'Sessão encerrada com sucesso' });
    }
    if (p === '/api/auth/me') {
      const u = makeAuthUser(currentRole);
      return json(200, {
        user: u,
        company: u.companyId
          ? {
              id: u.companyId,
              nomeFantasia: 'Adega Teste',
              razaoSocial: 'Adega Teste Ltda',
              statusCadastro: 'ativo',
              statusAssinatura: 'assinatura_ativa',
              tipoOperacao: 'adega',
            }
          : null,
        systemConfig: { whatsappComercial: '5511999999999', nomePlataforma: 'MoviLog', diasDemonstracao: 7 },
      });
    }
    if (p === '/api/mm/context') {
      const u = makeAuthUser(currentRole);
      return json(200, {
        portalProfile: u.portalProfile,
        role: u.role,
        permissions: u.permissions,
        allowedModules: [],
        company: null,
        mansaoMarombaTenant: null,
      });
    }
    if (p.startsWith('/api/mm/portal/')) {
      const reqProf = decodeURIComponent(p.replace('/api/mm/portal/', ''));
      const u = makeAuthUser(currentRole);
      if (reqProf !== u.portalProfile) {
        return json(403, {
          authorized: false,
          verifiedProfile: u.portalProfile,
          error: 'Acesso restrito pelo servidor',
        });
      }
      return json(200, {
        authorized: true,
        portalProfile: u.portalProfile,
        role: u.role,
        permissions: u.permissions,
        allowedModules: [],
        company: null,
        mansaoMarombaTenantConfigured: false,
        mansaoMarombaTenantId: null,
      });
    }
    if (p === '/api/notifications') return json(200, { notifications: [] });
    if (p === '/api/master/stats') {
      return json(200, {
        totalCompanies: 0,
        demoActive: 0,
        demoExpired: 0,
        pendingPayments: 0,
        activeSubs: 0,
        totalVerifiedRevenue: 0,
        totalUsers: 1,
        totalReceipts: 0,
        totalPackages: 0,
        totalVisitors: 0,
      });
    }
    if (p === '/api/master/companies') return json(200, { companies: [] });
    if (p === '/api/master/payments') return json(200, { payments: [] });
    if (p === '/api/master/plans') return json(200, { plans: [] });
    if (p === '/api/master/config') {
      return json(200, { config: { nomePlataforma: 'MoviLog', whatsappComercial: '', mensagemWhatsappPadrao: '', diasDemonstracao: 7 } });
    }
    if (p === '/api/master/audit-logs') return json(200, { logs: [] });
    if (p === '/api/master/onboarding') {
      return json(200, {
        onboardingCompleted: true,
        onboardingPending: false,
        hasCompanies: false,
        masterInitialized: true,
        plataforma: 'MoviLog',
      });
    }
    if (p === '/api/company/users') return json(200, { users: [] });
    if (p === '/api/company/profile') return json(404, { error: 'Empresa não encontrada.' });
    if (p === '/api/financial/records') return json(200, { records: [] });
    if (p === '/api/financial/summary') {
      return json(200, { totalReceitas: 0, totalDespesas: 0, saldoOperacional: 0, margemPercentual: 0, totalLancamentos: 0, despesasPorCategoria: {} });
    }
    if (p === '/api/fleet/vehicles') return json(200, { vehicles: [] });
    if (p === '/api/routes') return json(200, { routes: [] });
    return json(200, {});
  });

  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });

    // Step A: Login as Master Owner on CinematicLoginPage -> should redirect to /master
    await page.getByRole('button', { name: /Master Owner/i }).first().click();
    await page.getByPlaceholder('usuario@empresa.com.br').fill('Alifermadeiro@hotmail.com');
    await page.locator('input[type="password"]').fill('DemoTest#2026!');
    await page.locator('form button[type="submit"]').click();

    await page.waitForFunction(() => window.location.pathname === '/master', null, { timeout: 8000 });
    await page.waitForSelector('text=Governança da Plataforma & Expansão Nacional', { timeout: 8000 });
    const restrictedAfterLogin = await page.locator('text=Acesso Restrito pelo Servidor').count();
    if (restrictedAfterLogin > 0) throw new Error('Unexpected Acesso Restrito after Master login');
    await page.screenshot({ path: '.playwright-cli/master-overview.png', fullPage: false });
    results.push({ step: 'master_login_redirect', path: new URL(page.url()).pathname });

    // Step B: Direct navigation to /master and full page reload on /master
    await page.goto('http://localhost:3000/master', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Governança da Plataforma & Expansão Nacional', { timeout: 8000 });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('text=Governança da Plataforma & Expansão Nacional', { timeout: 8000 });
    results.push({ step: 'master_direct_and_reload', path: new URL(page.url()).pathname });

    // Step C: Navigating to '/' while logged in as master_owner must redirect to /master (never expose '/')
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.location.pathname === '/master', null, { timeout: 8000 });
    await page.waitForSelector('text=Governança da Plataforma & Expansão Nacional', { timeout: 8000 });
    results.push({ step: 'master_root_redirects_to_master', path: new URL(page.url()).pathname });

    // Step D: Click all 12 Master Owner nav items
    const masterNavLabels = [
      'Dashboard Geral',
      'Empresas',
      'Usuários',
      'Permissões',
      'Mansão Maromba',
      'Distribuidores',
      'Representantes',
      'Lojistas',
      'Contratos',
      'Financeiro',
      'Auditoria',
      'Configurações',
    ];

    for (const label of masterNavLabels) {
      const btn = page.locator('aside').first().getByRole('button', { name: label, exact: true });
      await btn.click();
      await page.waitForTimeout(150);
      const pNow = new URL(page.url()).pathname;
      if (pNow !== '/master') {
        throw new Error(`Nav item ${label} changed path unexpectedly to ${pNow}`);
      }
      const deniedCount = await page.locator('text=Acesso Restrito pelo Servidor').count();
      if (deniedCount > 0) {
        throw new Error(`Nav item ${label} triggered Acesso Restrito`);
      }
      if (label === 'Permissões') {
        await page.screenshot({ path: '.playwright-cli/master-permissions.png', fullPage: false });
      }
    }
    results.push({ step: 'master_all_12_sections_verified', count: masterNavLabels.length });

    // Step E: Master Owner attempting /lojista sees Acesso Restrito and button returns to /master
    await page.goto('http://localhost:3000/lojista', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Acesso Restrito pelo Servidor', { timeout: 8000 });
    await page.screenshot({ path: '.playwright-cli/master-cross-portal-denied.png', fullPage: false });
    await page.getByRole('button', { name: /Ir para meu ambiente autorizado \(\/master\)/i }).click();
    await page.waitForFunction(() => window.location.pathname === '/master', null, { timeout: 8000 });
    results.push({ step: 'master_cross_portal_return_to_master', path: new URL(page.url()).pathname });

    // Step F: Non-master profile (lojista) restricted to /lojista and blocked from /master
    await page.getByRole('button', { name: /Sair/i }).first().click();
    await page.waitForSelector('text=DA QUEBRADA PARA O BRASIL', { timeout: 8000 });
    await page.getByRole('button', { name: /Lojista/i }).first().click();
    await page.getByPlaceholder('usuario@empresa.com.br').fill('lojista@teste.local');
    await page.locator('input[type="password"]').fill('LojistaPass#2026!');
    await page.locator('form button[type="submit"]').click();
    await page.waitForFunction(() => window.location.pathname === '/lojista', null, { timeout: 8000 });

    await page.goto('http://localhost:3000/master', { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Acesso Restrito pelo Servidor', { timeout: 8000 });
    await page.getByRole('button', { name: /Ir para meu ambiente autorizado \(\/lojista\)/i }).click();
    await page.waitForFunction(() => window.location.pathname === '/lojista', null, { timeout: 8000 });
    results.push({ step: 'lojista_restricted_from_master', path: new URL(page.url()).pathname });

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught pageErrors detected: ${JSON.stringify(pageErrors)}`);
    }

    return {
      ok: true,
      results,
      consoleErrorCount: consoleErrors.length,
      consoleErrors,
      pageErrorCount: pageErrors.length,
    };
  } catch (err) {
    return {
      ok: false,
      error: err && err.message ? err.message : String(err),
      currentUrl: page.url(),
      bodyExcerpt: (await page.locator('body').innerText().catch(() => '')).slice(0, 600),
      results,
      consoleErrors,
      pageErrors,
    };
  }
}
