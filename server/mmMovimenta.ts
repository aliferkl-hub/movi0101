import type { Request, Response, NextFunction } from 'express';
import { db, type Company, type User, type UserRole, isOfficialMasterOwner } from './db.ts';

export type MmPortalProfile =
  | 'master_owner'
  | 'mansao_maromba'
  | 'distribuidor'
  | 'representante'
  | 'lojista'
  | 'movilog_legacy';

export const SELECTABLE_MM_PROFILES = [
  'master_owner',
  'mansao_maromba',
  'distribuidor',
  'representante',
  'lojista',
] as const;

export type SelectableMmProfile = (typeof SELECTABLE_MM_PROFILES)[number];

export const MANSAO_MAROMBA_TENANT_ID = 'tenant_mansao_maromba';

export interface MmRoleDefinition {
  role: UserRole;
  portalProfile: MmPortalProfile;
  label: string;
  description: string;
  defaultPath: string;
  allowedModules: string[];
  permissions: string[];
}

export const MM_ROLE_DEFINITIONS: Record<UserRole, MmRoleDefinition> = {
  master_owner: {
    role: 'master_owner',
    portalProfile: 'master_owner',
    label: 'Master Owner · MoviLog',
    description: 'Controle global da plataforma MoviLog, empresas, contratos, permissões e auditoria.',
    defaultPath: '/master',
    allowedModules: [
      'master_overview',
      'companies',
      'users',
      'permissions',
      'mansao_maromba_admin',
      'distribuidores',
      'representantes',
      'lojistas',
      'contracts',
      'financial',
      'audit',
      'settings',
    ],
    permissions: [
      'platform:full_control',
      'tenant:provision',
      'tenant:cross_read',
      'users:manage_all',
      'permissions:assign',
      'contracts:manage',
      'audit:global_read',
      'mansao_maromba:manage_tenant',
    ],
  },
  mansao_maromba: {
    role: 'mansao_maromba',
    portalProfile: 'mansao_maromba',
    label: 'Mansão Maromba',
    description: 'Gestão executiva da marca protagonista: expansão nacional, radar, produtos, pedidos e inteligência.',
    defaultPath: '/mansao-maromba',
    allowedModules: [
      'overview',
      'radar',
      'expansion_map',
      'establishments',
      'products',
      'orders',
      'distributors',
      'representatives',
      'campaigns',
      'giro_ai',
      'reports',
      'audit',
    ],
    permissions: [
      'mm:overview',
      'mm:radar_read',
      'mm:expansion_read',
      'mm:establishments_manage',
      'mm:products_manage',
      'mm:orders_manage',
      'mm:distributors_manage',
      'mm:representatives_manage',
      'mm:campaigns_manage',
      'mm:giro_ai_use',
      'mm:reports_read',
      'mm:audit_read',
    ],
  },
  distribuidor: {
    role: 'distribuidor',
    portalProfile: 'distribuidor',
    label: 'Distribuidor Regional',
    description: 'Recebimento de pedidos B2B, estoque regional, expedição e roteirização logística MoviLog.',
    defaultPath: '/distribuidor',
    allowedModules: [
      'overview',
      'orders',
      'stock',
      'routing',
      'establishments',
      'billing',
    ],
    permissions: [
      'distributor:overview',
      'distributor:orders_fulfill',
      'distributor:stock_manage',
      'distributor:routing_dispatch',
      'distributor:establishments_read',
      'distributor:billing_read',
    ],
  },
  representante: {
    role: 'representante',
    portalProfile: 'representante',
    label: 'Representante Comercial',
    description: 'Prospecção em campo, carteira de adegas e tabacarias, visitas e pedidos B2B.',
    defaultPath: '/representante',
    allowedModules: [
      'overview',
      'portfolio',
      'visits',
      'orders',
      'opportunities',
    ],
    permissions: [
      'rep:overview',
      'rep:portfolio_manage',
      'rep:visits_log',
      'rep:orders_create',
      'rep:opportunities_read',
    ],
  },
  lojista: {
    role: 'lojista',
    portalProfile: 'lojista',
    label: 'Lojista · Adega & Tabacaria',
    description: 'Pedidos de reposição, acompanhamento de entregas, catálogo e operação comercial do ponto de venda.',
    defaultPath: '/lojista',
    allowedModules: [
      'overview',
      'catalog',
      'orders',
      'store_ops',
      'financial',
    ],
    permissions: [
      'store:overview',
      'store:catalog_order',
      'store:orders_track',
      'store:pdv_access',
      'store:financial_read',
    ],
  },
  company_admin: {
    role: 'company_admin',
    portalProfile: 'movilog_legacy',
    label: 'Administrador da Empresa',
    description: 'Gestão operacional e comercial da empresa vinculada na MoviLog.',
    defaultPath: '/',
    allowedModules: ['dashboard', 'routing', 'logistica', 'predial', 'fiscal', 'financial', 'adega', 'tabacaria', 'warehousing', 'fulfillment'],
    permissions: ['company:admin', 'company:users_manage', 'company:modules_all'],
  },
  dispatcher: {
    role: 'dispatcher',
    portalProfile: 'movilog_legacy',
    label: 'Roteirista / Despachante',
    description: 'Planejamento de rotas, entregas, frota e expedição.',
    defaultPath: '/',
    allowedModules: ['dashboard', 'routing', 'logistica', 'fiscal', 'adega', 'tabacaria'],
    permissions: ['routing:dispatch', 'deliveries:manage', 'fleet:read'],
  },
  driver: {
    role: 'driver',
    portalProfile: 'movilog_legacy',
    label: 'Motorista / Entregador',
    description: 'Execução de rotas atribuídas e registro de entregas.',
    defaultPath: '/',
    allowedModules: ['driver'],
    permissions: ['driver:active_route', 'driver:pod_submit'],
  },
  operator: {
    role: 'operator',
    portalProfile: 'movilog_legacy',
    label: 'Operador Logístico',
    description: 'Recebimento, estoque, separação e PDV.',
    defaultPath: '/',
    allowedModules: ['dashboard', 'logistica', 'warehousing', 'fulfillment', 'adega', 'tabacaria'],
    permissions: ['warehouse:operate', 'commerce:operate'],
  },
  concierge: {
    role: 'concierge',
    portalProfile: 'movilog_legacy',
    label: 'Portaria & Guarita',
    description: 'Encomendas, visitantes e unidades.',
    defaultPath: '/',
    allowedModules: ['predial', 'prevention'],
    permissions: ['condo:operate'],
  },
  financial: {
    role: 'financial',
    portalProfile: 'movilog_legacy',
    label: 'Financeiro',
    description: 'Controle financeiro, faturamento e documentos fiscais.',
    defaultPath: '/',
    allowedModules: ['dashboard', 'financial', 'fiscal', 'adega', 'tabacaria'],
    permissions: ['financial:read', 'financial:write', 'fiscal:read'],
  },
  client: {
    role: 'client',
    portalProfile: 'movilog_legacy',
    label: 'Cliente B2B',
    description: 'Portal de solicitações de coleta e acompanhamento.',
    defaultPath: '/',
    allowedModules: ['b2b_portal'],
    permissions: ['b2b:client_portal'],
  },
  viewer: {
    role: 'viewer',
    portalProfile: 'movilog_legacy',
    label: 'Visualizador',
    description: 'Acesso de leitura operacional.',
    defaultPath: '/',
    allowedModules: ['dashboard'],
    permissions: ['read:only'],
  },
};

export function isSelectableMmProfile(value: unknown): value is SelectableMmProfile {
  return (
    typeof value === 'string' &&
    (SELECTABLE_MM_PROFILES as readonly string[]).includes(value.trim().toLowerCase())
  );
}

export function resolveServerPortalProfile(user: Pick<User, 'id' | 'email' | 'role' | 'active'>): MmPortalProfile {
  if (isOfficialMasterOwner(user, db.systemConfig)) {
    return 'master_owner';
  }
  const def = MM_ROLE_DEFINITIONS[user.role];
  return def ? def.portalProfile : 'movilog_legacy';
}

export function getPermissionsForUser(user: Pick<User, 'id' | 'email' | 'role' | 'active'>): string[] {
  if (isOfficialMasterOwner(user, db.systemConfig)) {
    return MM_ROLE_DEFINITIONS.master_owner.permissions;
  }
  return MM_ROLE_DEFINITIONS[user.role]?.permissions || ['read:only'];
}

export function getAllowedModulesForUser(user: Pick<User, 'id' | 'email' | 'role' | 'active'>): string[] {
  if (isOfficialMasterOwner(user, db.systemConfig)) {
    return MM_ROLE_DEFINITIONS.master_owner.allowedModules;
  }
  return MM_ROLE_DEFINITIONS[user.role]?.allowedModules || [];
}

export function findMansaoMarombaTenant(): Company | null {
  return (
    db.companies.find(
      (c) =>
        c.id === MANSAO_MAROMBA_TENANT_ID ||
        c.tenantType === 'mansao_maromba' ||
        c.segmento?.toLowerCase().includes('mansão maromba')
    ) || null
  );
}

export async function ensureMansaoMarombaTenant(actor: User): Promise<{
  tenant: Company;
  created: boolean;
}> {
  const existing = findMansaoMarombaTenant();
  if (existing) {
    return { tenant: existing, created: false };
  }

  const now = new Date().toISOString();
  const tenant: Company = {
    id: MANSAO_MAROMBA_TENANT_ID,
    razaoSocial: 'Mansão Maromba Operação Comercial Nacional',
    nomeFantasia: 'Mansão Maromba · MM Movimenta',
    responsavel: 'Gestão Mansão Maromba',
    email: 'operacao@mansaomaromba.local',
    telefone: '',
    endereco: 'São Paulo / SP — Operação Nacional',
    segmento: 'MM MOVIMENTA · Mansão Maromba',
    quantidadeFuncionarios: 1,
    tipoOperacao: 'integrada',
    modulos: ['logistica', 'wms'],
    tenantType: 'mansao_maromba',
    brandScope: 'mm_movimenta',
    planoId: 'plan_empresarial',
    statusCadastro: 'ativo',
    statusAssinatura: 'assinatura_ativa',
    limites: {
      maxUsuarios: 9999,
      maxUnidades: 9999,
      maxOperacoesMes: 999999,
    },
    createdAt: now,
    updatedAt: now,
  };

  db.companies.push(tenant);
  await db.save();

  await db.logAudit({
    userId: actor.id,
    userEmail: actor.email,
    userName: actor.name,
    companyId: tenant.id,
    companyName: tenant.nomeFantasia,
    acao: 'CRIACAO_TENANT_MANSAO_MAROMBA',
    detalhes: `Tenant oficial ${tenant.nomeFantasia} (${tenant.id}) estruturado por ${actor.email}.`,
  });

  return { tenant, created: true };
}

export function requirePortalProfiles(...allowed: MmPortalProfile[]) {
  return (req: Request & { user?: User }, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Autenticação necessária.' });
      return;
    }

    const userProfile = resolveServerPortalProfile(req.user);
    if (!allowed.includes(userProfile)) {
      res.status(403).json({
        error: 'Acesso negado: perfil autenticado não possui permissão para este ambiente.',
        verifiedProfile: userProfile,
      });
      return;
    }

    next();
  };
}
