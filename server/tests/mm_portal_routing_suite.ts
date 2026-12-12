import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';

async function startIsolatedServer() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'movilog-mm-portal-suite-'));
  fs.copyFileSync(path.resolve('data/db.json'), path.join(tmpDir, 'db.json'));
  fs.copyFileSync(path.resolve('data/sessions.json'), path.join(tmpDir, 'sessions.json'));
  process.env.MOVILOG_DATA_DIR = tmpDir;
  process.env.PERSISTENCE_MODE = 'json';

  const dbMod = await import('../db.ts');
  const apiMod = await import('../api.ts');

  const app = express();
  app.use(express.json());
  app.use('/api', apiMod.apiRouter);

  const server = await new Promise<import('http').Server>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address() as import('net').AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    dbMod,
    cleanup: () =>
      new Promise<void>((resolve) => {
        server.close(() => {
          fs.rmSync(tmpDir, { recursive: true, force: true });
          resolve();
        });
      }),
  };
}

async function httpJson(url: string, method: string, body?: unknown, headers?: Record<string, string>) {
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test('MM portal context, Master Owner login redirect metadata, and cross-portal server RBAC', async () => {
  const srv = await startIsolatedServer();
  try {
    const masterEmail = srv.dbMod.ORIGINAL_MASTER_OWNER_EMAIL;
    const masterPass = 'MasterPortal#2026!';
    const masterUser = srv.dbMod.db.users.find(
      (u) => u.id === srv.dbMod.ORIGINAL_MASTER_OWNER_ID
    )!;
    assert(masterUser, 'Official Master Owner must exist in isolated DB');
    const masterCreds = srv.dbMod.hashPassword(masterPass);
    masterUser.passwordHash = masterCreds.hash;
    masterUser.salt = masterCreds.salt;
    masterUser.mustSetPassword = false;
    await srv.dbMod.db.save();

    // 1. Master Owner login with matching requestedProfile returns portalProfile='master_owner'
    const masterLogin = await httpJson(`${srv.baseUrl}/api/auth/login`, 'POST', {
      email: masterEmail,
      password: masterPass,
      requestedProfile: 'master_owner',
    });
    assert.strictEqual(masterLogin.status, 200);
    assert.strictEqual(masterLogin.data.user.portalProfile, 'master_owner');
    assert.ok(Array.isArray(masterLogin.data.user.permissions));

    const masterHeaders = { Authorization: `Bearer ${masterLogin.data.token}` };

    // 2. Mismatched requestedProfile at login is blocked by server (403 PROFILE_MISMATCH)
    const mismatchLogin = await httpJson(`${srv.baseUrl}/api/auth/login`, 'POST', {
      email: masterEmail,
      password: masterPass,
      requestedProfile: 'lojista',
    });
    assert.strictEqual(mismatchLogin.status, 403);
    assert.strictEqual(mismatchLogin.data.code, 'PROFILE_MISMATCH');

    // 3. /api/auth/me includes portalProfile='master_owner'
    const meRes = await httpJson(`${srv.baseUrl}/api/auth/me`, 'GET', undefined, masterHeaders);
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meRes.data.user.portalProfile, 'master_owner');

    // 4. /api/mm/context & /api/mm/portal/master_owner authorize Master Owner
    const ctxRes = await httpJson(`${srv.baseUrl}/api/mm/context`, 'GET', undefined, masterHeaders);
    assert.strictEqual(ctxRes.status, 200);
    assert.strictEqual(ctxRes.data.portalProfile, 'master_owner');

    const portalOk = await httpJson(
      `${srv.baseUrl}/api/mm/portal/master_owner`,
      'GET',
      undefined,
      masterHeaders
    );
    assert.strictEqual(portalOk.status, 200);
    assert.strictEqual(portalOk.data.authorized, true);

    // 5. Cross-portal check: Master Owner requesting /api/mm/portal/mansao_maromba gets 403
    const crossPortal = await httpJson(
      `${srv.baseUrl}/api/mm/portal/mansao_maromba`,
      'GET',
      undefined,
      masterHeaders
    );
    assert.strictEqual(crossPortal.status, 403);
    assert.strictEqual(crossPortal.data.authorized, false);

    // 6. Provision lojista user and verify isolation
    const { hash, salt } = srv.dbMod.hashPassword('LojistaPass#2026!');
    const companyId = 'comp_lojista_test';
    srv.dbMod.db.companies.push({
      id: companyId,
      razaoSocial: 'Adega Teste Ltda',
      nomeFantasia: 'Adega Teste',
      responsavel: 'João Lojista',
      email: 'adega@test.local',
      telefone: '11999999999',
      endereco: 'Rua Teste, 10',
      segmento: 'Adega',
      quantidadeFuncionarios: 2,
      tipoOperacao: 'integrada',
      modulos: ['logistica'],
      planoId: 'plan_basico',
      statusCadastro: 'ativo',
      statusAssinatura: 'assinatura_ativa',
      limites: { maxUsuarios: 10, maxUnidades: 50, maxOperacoesMes: 500 },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    srv.dbMod.db.users.push({
      id: 'user_lojista_test',
      companyId,
      name: 'João Lojista',
      email: 'lojista@test.local',
      passwordHash: hash,
      salt,
      role: 'lojista',
      active: true,
      createdAt: new Date().toISOString(),
    });
    await srv.dbMod.db.save();

    const lojistaLogin = await httpJson(`${srv.baseUrl}/api/auth/login`, 'POST', {
      email: 'lojista@test.local',
      password: 'LojistaPass#2026!',
      requestedProfile: 'lojista',
    });
    assert.strictEqual(lojistaLogin.status, 200);
    assert.strictEqual(lojistaLogin.data.user.portalProfile, 'lojista');

    const lojistaHeaders = { Authorization: `Bearer ${lojistaLogin.data.token}` };
    const lojistaOnMaster = await httpJson(
      `${srv.baseUrl}/api/mm/portal/master_owner`,
      'GET',
      undefined,
      lojistaHeaders
    );
    assert.strictEqual(lojistaOnMaster.status, 403);

    const lojistaOnOwn = await httpJson(
      `${srv.baseUrl}/api/mm/portal/lojista`,
      'GET',
      undefined,
      lojistaHeaders
    );
    assert.strictEqual(lojistaOnOwn.status, 200);
    assert.strictEqual(lojistaOnOwn.data.authorized, true);
  } finally {
    await srv.cleanup();
  }
});
