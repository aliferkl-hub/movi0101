import React, { useState, useEffect } from 'react';
import { useAuth, PORTAL_DEFAULT_PATHS } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { MmPortalProfile, Company, MasterStats } from '../../types';
import {
  MmModuleHeader,
  MmModulePlaceholder,
  MmSurfaceCard,
  MmAccessDeniedView,
} from './MmReusable';
import { MasterDashboard } from '../master/MasterDashboard';
import { UsersView } from '../common/UsersView';
import { SettingsView } from '../common/SettingsView';
import { FinancialView } from '../financial/FinancialView';
import { CommerceModuleView } from '../commerce/CommerceModuleView';
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Flame,
  ArrowRight,
  Lock,
} from 'lucide-react';

interface MmPortalShellsProps {
  portalProfile: Exclude<MmPortalProfile, 'movilog_legacy'>;
  activeSection: string;
  onSelectSection: (section: string) => void;
}

const ROLE_PERMISSION_MATRIX = [
  {
    profile: 'Master Owner · MoviLog',
    roleKey: 'master_owner',
    scope: 'Plataforma global (todos os tenants)',
    permissions: [
      'platform:full_control',
      'tenant:provision',
      'users:manage_all',
      'permissions:assign',
      'mansao_maromba:manage_tenant',
      'audit:global_read',
    ],
  },
  {
    profile: 'Mansão Maromba',
    roleKey: 'mansao_maromba',
    scope: 'Tenant protagonista Mansão Maromba',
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
  {
    profile: 'Distribuidor Regional',
    roleKey: 'distribuidor',
    scope: 'Isolado por companyId do distribuidor',
    permissions: [
      'distributor:overview',
      'distributor:orders_fulfill',
      'distributor:stock_manage',
      'distributor:routing_dispatch',
      'distributor:establishments_read',
      'distributor:billing_read',
    ],
  },
  {
    profile: 'Representante Comercial',
    roleKey: 'representante',
    scope: 'Isolado por companyId / carteira atribuída',
    permissions: [
      'rep:overview',
      'rep:portfolio_manage',
      'rep:visits_log',
      'rep:orders_create',
      'rep:opportunities_read',
    ],
  },
  {
    profile: 'Lojista · Adega & Tabacaria',
    roleKey: 'lojista',
    scope: 'Isolado por companyId do estabelecimento',
    permissions: [
      'store:overview',
      'store:catalog_order',
      'store:orders_track',
      'store:pdv_access',
      'store:financial_read',
    ],
  },
];

export const MmPortalShells: React.FC<MmPortalShellsProps> = ({
  portalProfile,
  activeSection,
  onSelectSection,
}) => {
  const { company, navigateToPath } = useAuth();
  const [serverVerified, setServerVerified] = useState<boolean>(true);
  const [verifying, setVerifying] = useState<boolean>(true);
  const [mmContext, setMmContext] = useState<{
    permissions: string[];
    allowedModules: string[];
    mansaoMarombaTenant: {
      id: string;
      nomeFantasia: string;
      statusCadastro: string;
      statusAssinatura: string;
    } | null;
  } | null>(null);

  const [masterStats, setMasterStats] = useState<MasterStats | null>(null);
  const [companiesList, setCompaniesList] = useState<Company[]>([]);
  const [tenantBusy, setTenantBusy] = useState(false);
  const [tenantFeedback, setTenantFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const verifyPortalAccess = async () => {
      setVerifying(true);
      try {
        const [portalRes, ctxRes] = await Promise.all([
          api.verifyMmPortal(portalProfile),
          api.getMmContext(),
        ]);
        if (!active) return;
        setServerVerified(Boolean(portalRes.authorized));
        setMmContext({
          permissions: ctxRes.permissions || [],
          allowedModules: ctxRes.allowedModules || [],
          mansaoMarombaTenant: ctxRes.mansaoMarombaTenant,
        });
      } catch {
        if (active) setServerVerified(false);
      } finally {
        if (active) setVerifying(false);
      }
    };

    verifyPortalAccess();
    return () => {
      active = false;
    };
  }, [portalProfile]);

  useEffect(() => {
    if (portalProfile !== 'master_owner') return;
    let active = true;
    const loadMasterSummary = async () => {
      try {
        const [statsRes, compRes] = await Promise.all([
          api.getMasterStats(),
          api.getMasterCompanies(),
        ]);
        if (!active) return;
        setMasterStats(statsRes);
        setCompaniesList(compRes.companies || []);
      } catch {
        // handled inside MasterDashboard if needed
      }
    };
    loadMasterSummary();
    return () => {
      active = false;
    };
  }, [portalProfile]);

  const handleEnsureMansaoMaromba = async () => {
    setTenantBusy(true);
    setTenantFeedback(null);
    try {
      const res = await api.ensureMansaoMarombaTenant();
      setMmContext((prev) =>
        prev
          ? {
              ...prev,
              mansaoMarombaTenant: {
                id: res.tenant.id,
                nomeFantasia: res.tenant.nomeFantasia,
                statusCadastro: res.tenant.statusCadastro,
                statusAssinatura: res.tenant.statusAssinatura,
              },
            }
          : prev
      );
      setTenantFeedback({ type: 'success', text: res.message });
      const compRes = await api.getMasterCompanies();
      setCompaniesList(compRes.companies || []);
    } catch (err: any) {
      setTenantFeedback({
        type: 'error',
        text: err.message || 'Falha ao estruturar tenant Mansão Maromba.',
      });
    } finally {
      setTenantBusy(false);
    }
  };

  if (verifying) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-[#a6a2b5]">
        <Loader2 className="w-7 h-7 animate-spin text-[#8b5cf6]" />
        <span className="text-xs">Validando permissões do portal no servidor...</span>
      </div>
    );
  }

  if (!serverVerified) {
    const authorizedPath = PORTAL_DEFAULT_PATHS[portalProfile] || '/';
    return (
      <MmAccessDeniedView
        attemptedPath={window.location.pathname}
        authorizedPath={authorizedPath}
        verifiedProfileLabel={portalProfile}
        onReturnAuthorized={() => navigateToPath(authorizedPath)}
      />
    );
  }

  // =========================================================================
  // 1. MASTER OWNER — MOVILOG
  // =========================================================================
  if (portalProfile === 'master_owner') {
    if (activeSection === 'master_overview') {
      return (
        <div className="space-y-6 mm-reveal">
          <MmModuleHeader
            mediaKey="movilog_bg"
            eyebrow="Master Owner · MoviLog"
            title="Governança da Plataforma & Expansão Nacional"
            subtitle="Painel exclusivo do proprietário e administradores autorizados da MoviLog para gerenciar empresas, usuários, permissões e o ecossistema integrado."
            logoBrand="movilog"
            action={
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectSection('mansao_maromba_admin')}
                  className="px-4 py-2 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition inline-flex items-center gap-2"
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Gerenciar Tenant Mansão Maromba</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('permissions')}
                  className="px-4 py-2 rounded-xl bg-[#181822] hover:bg-[#222030] border border-[#2d2a3d] text-[#e5e2f0] text-xs font-semibold transition"
                >
                  Matriz de Permissões
                </button>
              </div>
            }
          />
          <MasterDashboard />
        </div>
      );
    }

    if (activeSection === 'companies') {
      return <MasterDashboard />;
    }

    if (activeSection === 'users') {
      return <UsersView />;
    }

    if (activeSection === 'financial') {
      return <FinancialView />;
    }

    if (activeSection === 'settings') {
      return <SettingsView />;
    }

    if (activeSection === 'permissions') {
      return (
        <div className="space-y-6 mm-reveal">
          <MmModuleHeader
            mediaKey="distribuicao"
            eyebrow="Segurança & Governança"
            title="Controle de Permissões & RBAC"
            subtitle="Definição autoritativa de acessos validada exclusivamente no servidor. Nenhuma seleção visual no login concede privilégios."
            logoBrand="movilog"
          />

          <MmSurfaceCard
            title="Matriz Oficial dos Cinco Perfis MM Movimenta"
            description="Permissões verificadas no token autenticado e aplicadas em rotas de API e UI."
            rightSlot={<Lock className="w-4 h-4 text-[#8b5cf6]" />}
          >
            <div className="space-y-3">
              {ROLE_PERMISSION_MATRIX.map((entry) => (
                <div
                  key={entry.roleKey}
                  className="rounded-xl bg-[#181822] border border-[#282636] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-sm font-bold text-white">{entry.profile}</span>
                      <span className="text-[11px] font-mono text-[#c4b5fd]">
                        role: {entry.roleKey}
                      </span>
                    </div>
                    <p className="text-xs text-[#a6a2b5]">{entry.scope}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 lg:max-w-xl lg:justify-end">
                    {entry.permissions.map((perm) => (
                      <span
                        key={perm}
                        className="text-[11px] font-mono text-[#d6d2e2] bg-[#0e0e16] border border-[#282636] px-2.5 py-1 rounded-md"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </MmSurfaceCard>
        </div>
      );
    }

    if (activeSection === 'mansao_maromba_admin') {
      const mmTenant = mmContext?.mansaoMarombaTenant;
      return (
        <div className="space-y-6 mm-reveal">
          <MmModuleHeader
            mediaKey="mansao_maromba_bg"
            eyebrow="Tenant Protagonista"
            title="Estrutura do Tenant Mansão Maromba"
            subtitle="Provisionamento e governança multi-tenant da operação nacional Mansão Maromba dentro da arquitetura MoviLog, preservando isolamento por companyId."
            logoBrand="mansao_maromba"
          />

          {tenantFeedback && (
            <div
              className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 ${
                tenantFeedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
                  : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
              }`}
            >
              {tenantFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{tenantFeedback.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <MmSurfaceCard
              title="Status Real do Tenant"
              description="Identificador dedicado no banco multi-tenant MoviLog"
              className="lg:col-span-7"
              rightSlot={<Building2 className="w-4 h-4 text-[#8b5cf6]" />}
            >
              {mmTenant ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-[#181822] border border-[#282636] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white">{mmTenant.nomeFantasia}</span>
                      <span className="text-xs font-medium text-emerald-300">
                        {mmTenant.statusCadastro}
                      </span>
                    </div>
                    <div className="text-xs text-[#a6a2b5] font-mono">
                      companyId: {mmTenant.id}
                    </div>
                    <div className="text-xs text-[#a6a2b5]">
                      Assinatura: <span className="text-white">{mmTenant.statusAssinatura}</span>
                    </div>
                  </div>
                  <p className="text-xs text-[#a6a2b5] leading-relaxed">
                    Usuários com perfil <span className="font-mono text-white">mansao_maromba</span>{' '}
                    devem ser vinculados a este tenant pelo painel de Usuários para operar de forma
                    isolada em <span className="font-mono text-white">/mansao-maromba</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-[#c7c3d4] leading-relaxed">
                    O tenant dedicado da Mansão Maromba (<span className="font-mono text-white">tenant_mansao_maromba</span>) ainda não foi registrado na tabela de empresas. Clique abaixo para estruturá-lo sem alterar empresas existentes.
                  </p>
                  <button
                    type="button"
                    onClick={handleEnsureMansaoMaromba}
                    disabled={tenantBusy}
                    className="px-4 py-2.5 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-xs font-bold transition inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    {tenantBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Flame className="w-4 h-4" />
                    )}
                    <span>Estruturar Tenant Mansão Maromba</span>
                  </button>
                </div>
              )}
            </MmSurfaceCard>

            <MmSurfaceCard
              title="Indicadores Reais da Base"
              description="Contagem direta do servidor"
              className="lg:col-span-5"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#181822] border border-[#282636] p-4">
                  <span className="block text-[11px] text-[#a6a2b5]">Empresas Ativas</span>
                  <span className="text-2xl font-bold text-white tabular-nums mt-1 block">
                    {masterStats?.totalCompanies ?? companiesList.length}
                  </span>
                </div>
                <div className="rounded-xl bg-[#181822] border border-[#282636] p-4">
                  <span className="block text-[11px] text-[#a6a2b5]">Usuários Totais</span>
                  <span className="text-2xl font-bold text-white tabular-nums mt-1 block">
                    {masterStats?.totalUsers ?? '—'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectSection('users')}
                className="mt-4 w-full py-2.5 px-3 rounded-xl bg-[#181822] hover:bg-[#222030] border border-[#282636] text-xs font-semibold text-[#e5e2f0] transition flex items-center justify-center gap-2"
              >
                <span>Provisionar usuário Mansão Maromba / Parceiros</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </MmSurfaceCard>
          </div>
        </div>
      );
    }

    const masterSectionConfigs: Record<
      string,
      {
        mediaKey: 'distribuicao' | 'representantes' | 'estabelecimentos' | 'impacto' | 'mapa';
        eyebrow: string;
        title: string;
        subtitle: string;
        scope: string;
        capabilities: string[];
      }
    > = {
      distribuidores: {
        mediaKey: 'distribuicao',
        eyebrow: 'Rede Logística · Master Owner',
        title: 'Distribuidores Credenciados',
        subtitle: 'Gestão de operadores regionais, cobertura territorial e capacidade logística integrada à MoviLog.',
        scope: 'Espaço preparado para homologar distribuidores, definir territórios de atendimento e vincular frotas e centros de distribuição.',
        capabilities: [
          'Homologação de distribuidores regionais',
          'Vinculação com cobertura geográfica',
          'Integração nativa com roteirização MoviLog',
          'Controle de SLA de entrega por região',
        ],
      },
      representantes: {
        mediaKey: 'representantes',
        eyebrow: 'Expansão Comercial · Master Owner',
        title: 'Representantes Comerciais',
        subtitle: 'Acompanhamento nacional da força de vendas em campo e abertura de novas adegas e tabacarias.',
        scope: 'Espaço dedicado ao cadastro de representantes, atribuição de zonas comerciais e auditoria de prospecções.',
        capabilities: [
          'Carteiras por região e comunidade',
          'Registro estruturado de visitas em campo',
          'Acompanhamento de aberturas de PDV',
          'Escopo isolado por perfil representante',
        ],
      },
      lojistas: {
        mediaKey: 'estabelecimentos',
        eyebrow: 'Pontos de Venda · Master Owner',
        title: 'Rede de Lojistas, Adegas & Tabacarias',
        subtitle: 'Visão consolidada dos empreendedores conectados ao ecossistema MM Movimenta.',
        scope: 'Espaço reservado para gestão cadastral de lojistas, planos ativos e integração opcional ao PDV Adega/Tabacaria.',
        capabilities: [
          'Cadastro de adegas, tabacarias e mercados',
          'Histórico real de reposição e entregas',
          'Conexão direta ao módulo PDV MoviLog',
          'Isolamento completo via companyId',
        ],
      },
      contracts: {
        mediaKey: 'impacto',
        eyebrow: 'Governança & Licenciamento',
        title: 'Contratos & Acordos Comerciais',
        subtitle: 'Gestão de termos de parceria, assinaturas corporativas e regras comerciais do ecossistema.',
        scope: 'Ambiente estruturado para formalizar contratos entre MoviLog, Mansão Maromba, distribuidores e parceiros regionais.',
        capabilities: [
          'Planos e vigências contratuais',
          'Limites operacionais por tenant',
          'Registro auditável de aprovações',
          'Vinculação automática ao módulo financeiro',
        ],
      },
      audit: {
        mediaKey: 'mapa',
        eyebrow: 'Conformidade & Rastreabilidade',
        title: 'Auditoria Global da Plataforma',
        subtitle: 'Registro cronológico de autenticações, bloqueios de perfil, provisionamentos e alterações críticas.',
        scope: 'Centraliza trilhas reais de auditoria registradas em banco pelo servidor MoviLog.',
        capabilities: [
          'Logs reais de login e bloqueio de seletor',
          'Histórico de criação de empresas e usuários',
          'Trilha de provisionamento Mansão Maromba',
          'Exportação e conferência administrativa',
        ],
      },
    };

    const cfg = masterSectionConfigs[activeSection] || masterSectionConfigs.distribuidores;
    return (
      <MmModulePlaceholder
        mediaKey={cfg.mediaKey}
        eyebrow={cfg.eyebrow}
        title={cfg.title}
        subtitle={cfg.subtitle}
        scopeSummary={cfg.scope}
        plannedCapabilities={cfg.capabilities}
        logoBrand="movilog"
      />
    );
  }

  // =========================================================================
  // 2. MANSÃO MAROMBA (12 MODULES)
  // =========================================================================
  if (portalProfile === 'mansao_maromba') {
    const mmModules: Record<
      string,
      {
        mediaKey: 'impacto' | 'mapa' | 'estabelecimentos' | 'produtos' | 'distribuicao' | 'representantes';
        eyebrow: string;
        title: string;
        subtitle: string;
        scope: string;
        capabilities: string[];
      }
    > = {
      overview: {
        mediaKey: 'impacto',
        eyebrow: 'MANSÃO MAROMBA MOVIMENTANDO AS QUEBRADAS',
        title: 'MOVILOG MOVIMENTA. MANSÃO MAROMBA FAZ ACONTECER!',
        subtitle: 'Centro estratégico da marca protagonista para acompanhar expansão nacional, distribuidores, representantes, estabelecimentos e impacto comunitário.',
        scope: 'Portal executivo da Mansão Maromba construído sobre o multi-tenancy MoviLog. Os 12 módulos estão roteados, protegidos no servidor e preparados para receber operações reais nas próximas fases.',
        capabilities: [
          'Visão consolidada da rede nacional',
          'Espaço oficial para branding Mansão Maromba',
          'Permissões granulares validadas no servidor',
          'Pronto para integração logística em tempo real',
        ],
      },
      radar: {
        mediaKey: 'mapa',
        eyebrow: 'Inteligência de Mercado · Módulo 02',
        title: 'Radar da Quebrada',
        subtitle: 'Leitura territorial de demanda, cobertura comercial e velocidade de giro por bairro e região.',
        scope: 'Espaço preparado para monitorar densidade de pontos de venda, demanda reprimida e regiões prioritárias.',
        capabilities: [
          'Sinais territoriais de expansão',
          'Identificação de áreas sem cobertura',
          'Leitura de giro por comunidade',
          'Priorização para equipes em campo',
        ],
      },
      expansion_map: {
        mediaKey: 'mapa',
        eyebrow: 'Geografia Comercial · Módulo 03',
        title: 'Mapa de Expansão Nacional',
        subtitle: 'Distribuição geográfica de adegas, tabacarias, centros de distribuição e zonas atendidas.',
        scope: 'Espaço reservado para camadas geográficas de pontos ativos, distribuidores e rotas MoviLog.',
        capabilities: [
          'Zonas de atendimento por distribuidor',
          'Cobertura de representantes em campo',
          'Expansão da quebra para todo o Brasil',
          'Camadas de oportunidade regional',
        ],
      },
      establishments: {
        mediaKey: 'estabelecimentos',
        eyebrow: 'Rede de Parceiros · Módulo 04',
        title: 'Estabelecimentos Parceiros',
        subtitle: 'Adegas, tabacarias, conveniências e comércios de bairro conectados à rede Mansão Maromba.',
        scope: 'Espaço para visualização, qualificação e acompanhamento do ciclo de vida dos estabelecimentos ativos.',
        capabilities: [
          'Perfil completo do ponto de venda',
          'Status de ativação e regularidade',
          'Histórico real de reposições',
          'Vínculo com distribuidor e representante',
        ],
      },
      products: {
        mediaKey: 'produtos',
        eyebrow: 'Portfólio Oficial · Módulo 05',
        title: 'Produtos & Mix Mansão Maromba',
        subtitle: 'Catálogo oficial de linhas, embalagens, disponibilidade por praça e posicionamento comercial.',
        scope: 'Estrutura pronta para gerenciar SKUs oficiais, disponibilidade por distribuidor e condições comerciais.',
        capabilities: [
          'Cadastro estruturado de SKUs',
          'Disponibilidade por centro de distribuição',
          'Mix recomendado por perfil de adega',
          'Gestão de lançamentos nacionais',
        ],
      },
      orders: {
        mediaKey: 'distribuicao',
        eyebrow: 'Fluxo Comercial · Módulo 06',
        title: 'Pedidos & Abastecimento',
        subtitle: 'Acompanhamento consolidado dos pedidos B2B entre lojistas, representantes e distribuidores.',
        scope: 'Espaço preparado para acompanhar fila de pedidos, aprovação, expedição e entrega comprovada.',
        capabilities: [
          'Pedidos por praça e canal',
          'Status real de separação e entrega',
          'Rastreamento via MoviLog',
          'Prevenção de rupturas em PDV',
        ],
      },
      distributors: {
        mediaKey: 'distribuicao',
        eyebrow: 'Malha Logística · Módulo 07',
        title: 'Distribuidores Regionais',
        subtitle: 'Operadores logísticos responsáveis por armazenar, separar e entregar na ponta com padrão MoviLog.',
        scope: 'Painel preparado para acompanhar capacidade, cobertura e desempenho real de cada distribuidor.',
        capabilities: [
          'Mapeamento de áreas atendidas',
          'Disponibilidade de estoque regional',
          'Desempenho de prazo e entregas',
          'Integração operacional com a MoviLog',
        ],
      },
      representatives: {
        mediaKey: 'representantes',
        eyebrow: 'Força Comercial · Módulo 08',
        title: 'Representantes em Campo',
        subtitle: 'Embaixadores comerciais conectando a marca aos empreendedores locais em todo o Brasil.',
        scope: 'Espaço estruturado para acompanhar carteiras, visitas e conversão de novos estabelecimentos.',
        capabilities: [
          'Gestão de metas e territórios reais',
          'Acompanhamento de visitas realizadas',
          'Conversão de novos lojistas',
          'Suporte direto ao relacionamento local',
        ],
      },
      campaigns: {
        mediaKey: 'impacto',
        eyebrow: 'Ativação & Comunidade · Módulo 09',
        title: 'Campanhas & Impacto Comunitário',
        subtitle: 'Ações promocionais, ativações de ponto de venda e presença da marca nas quebradas.',
        scope: 'Ambiente dedicado para planejar campanhas regionais, materiais de PDV e ações com comerciantes locais.',
        capabilities: [
          'Campanhas segmentadas por praça',
          'Ativação de pontos de venda',
          'Ações de impacto e pertencimento',
          'Acompanhamento de adesão real',
        ],
      },
      giro_ai: {
        mediaKey: 'produtos',
        eyebrow: 'Inteligência Aplicada · Módulo 10',
        title: 'GIRO AI — Inteligência de Reposição',
        subtitle: 'Análises preditivas de giro, sugestão de reposição e alertas antecipados para a rede comercial.',
        scope: 'Espaço preparado para conectar inteligência analítica sobre dados reais de pedidos e estoques.',
        capabilities: [
          'Alertas de risco de ruptura no PDV',
          'Sugestões de mix por região',
          'Priorização de visitas comerciais',
          'Sem previsões fictícias antes da operação',
        ],
      },
      reports: {
        mediaKey: 'impacto',
        eyebrow: 'Gestão Executiva · Módulo 11',
        title: 'Relatórios Executivos',
        subtitle: 'Consolidação analítica de expansão, atendimento e desempenho comercial por território.',
        scope: 'Área preparada para relatórios exportáveis com dados 100% extraídos da base operacional.',
        capabilities: [
          'Crescimento da base de lojistas',
          'Cobertura por distribuidor',
          'Exportação estruturada para gestão',
          'Séries históricas reais',
        ],
      },
      audit: {
        mediaKey: 'estabelecimentos',
        eyebrow: 'Conformidade · Módulo 12',
        title: 'Auditoria do Tenant',
        subtitle: 'Histórico de ações executadas no ambiente Mansão Maromba com rastreabilidade completa.',
        scope: 'Espaço reservado para consultar eventos de segurança, alterações de catálogo e acessos do tenant.',
        capabilities: [
          'Rastreabilidade por usuário autenticado',
          'Isolamento exclusivo do tenant',
          'Histórico cronológico auditável',
          'Transparência operacional',
        ],
      },
    };

    const current = mmModules[activeSection] || mmModules.overview;
    return (
      <MmModulePlaceholder
        mediaKey={current.mediaKey}
        eyebrow={current.eyebrow}
        title={current.title}
        subtitle={current.subtitle}
        scopeSummary={current.scope}
        plannedCapabilities={current.capabilities}
        logoBrand="mansao_maromba"
      />
    );
  }

  // =========================================================================
  // 3. DISTRIBUIDOR
  // =========================================================================
  if (portalProfile === 'distribuidor') {
    const distModules: Record<
      string,
      {
        mediaKey: 'distribuicao' | 'produtos' | 'mapa' | 'estabelecimentos' | 'impacto';
        eyebrow: string;
        title: string;
        subtitle: string;
        scope: string;
        capabilities: string[];
      }
    > = {
      overview: {
        mediaKey: 'distribuicao',
        eyebrow: 'Portal do Distribuidor · Operação MoviLog',
        title: company?.nomeFantasia || 'Central do Distribuidor Regional',
        subtitle: 'Receba pedidos B2B da rede MM Movimenta, controle estoque regional e despache entregas com eficiência.',
        scope: 'Ambiente isolado por companyId para operação regional de distribuidores parceiros.',
        capabilities: [
          'Recebimento de pedidos da rede',
          'Gestão de estoque regional por SKU',
          'Roteirização e entrega last-mile',
          'Atendimento direto a adegas e tabacarias',
        ],
      },
      orders: {
        mediaKey: 'distribuicao',
        eyebrow: 'Fluxo de Atendimento',
        title: 'Pedidos Recebidos',
        subtitle: 'Fila operacional de pedidos destinados à sua área de cobertura.',
        scope: 'Espaço preparado para triagem, separação e faturamento de pedidos B2B.',
        capabilities: [
          'Aceite e conferência de pedidos',
          'Separação por lote e rota',
          'Comprovação digital de entrega',
          'Histórico por estabelecimento',
        ],
      },
      stock: {
        mediaKey: 'produtos',
        eyebrow: 'Armazenagem Regional',
        title: 'Estoque Regional',
        subtitle: 'Controle de disponibilidade de bebidas e produtos para atendimento imediato.',
        scope: 'Espaço reservado para saldo por produto, entrada de cargas e reserva para pedidos.',
        capabilities: [
          'Saldo em tempo real por SKU',
          'Controle de entrada e expedição',
          'Alertas de estoque mínimo regional',
          'Rastreabilidade de movimentações',
        ],
      },
      routing: {
        mediaKey: 'mapa',
        eyebrow: 'Logística MoviLog',
        title: 'Roteirização & Entregas',
        subtitle: 'Sequenciamento de paradas, romaneios e acompanhamento de entregas em campo.',
        scope: 'Espaço estruturado para integrar pedidos regionais ao motor logístico da MoviLog.',
        capabilities: [
          'Agrupamento por bairro e região',
          'Despacho para motoristas parceiros',
          'Rastreamento de conclusão (POD)',
          'Prevenção de insucessos',
        ],
      },
      establishments: {
        mediaKey: 'estabelecimentos',
        eyebrow: 'Base Regional',
        title: 'Estabelecimentos Atendidos',
        subtitle: 'Adegas, tabacarias e mercados vinculados à sua praça de distribuição.',
        scope: 'Diretório operacional de destinatários com endereços validados e janelas de entrega.',
        capabilities: [
          'Cadastro regional de clientes',
          'Histórico real de entregas por PDV',
          'Janelas e observações de recebimento',
          'Isolamento multi-tenant seguro',
        ],
      },
      billing: {
        mediaKey: 'impacto',
        eyebrow: 'Gestão Financeira Regional',
        title: 'Faturamento & Acertos',
        subtitle: 'Conferência de pedidos faturados, notas e acompanhamento financeiro da operação.',
        scope: 'Espaço preparado para conciliação financeira real após ativação dos fluxos de pedidos.',
        capabilities: [
          'Resumo por período faturado',
          'Vínculo com documentos fiscais',
          'Acompanhamento de repasses',
          'Exportação contábil',
        ],
      },
    };

    const current = distModules[activeSection] || distModules.overview;
    return (
      <MmModulePlaceholder
        mediaKey={current.mediaKey}
        eyebrow={current.eyebrow}
        title={current.title}
        subtitle={current.subtitle}
        scopeSummary={current.scope}
        plannedCapabilities={current.capabilities}
        logoBrand="movilog"
      />
    );
  }

  // =========================================================================
  // 4. REPRESENTANTE
  // =========================================================================
  if (portalProfile === 'representante') {
    const repModules: Record<
      string,
      {
        mediaKey: 'representantes' | 'estabelecimentos' | 'mapa' | 'produtos' | 'impacto';
        eyebrow: string;
        title: string;
        subtitle: string;
        scope: string;
        capabilities: string[];
      }
    > = {
      overview: {
        mediaKey: 'representantes',
        eyebrow: 'Portal do Representante · Expansão em Campo',
        title: 'Painel Comercial de Campo',
        subtitle: 'Construa presença nas quebradas, acompanhe sua carteira de lojistas e impulsione pedidos B2B.',
        scope: 'Ambiente dedicado à rotina do representante comercial com isolamento de carteira e integração à rede.',
        capabilities: [
          'Gestão da carteira ativa de PDVs',
          'Roteiro de visitas comerciais',
          'Emissão assistida de pedidos B2B',
          'Radar de novos comércios na região',
        ],
      },
      portfolio: {
        mediaKey: 'estabelecimentos',
        eyebrow: 'Relacionamento Local',
        title: 'Carteira de Lojistas',
        subtitle: 'Adegas, tabacarias e empreendedores sob seu acompanhamento direto.',
        scope: 'Espaço preparado para consultar status de relacionamento, última reposição e contato de cada lojista.',
        capabilities: [
          'Lista filtrável por bairro e status',
          'Ficha comercial do estabelecimento',
          'Frequência de reposição real',
          'Sinalização de pontos inativos',
        ],
      },
      visits: {
        mediaKey: 'mapa',
        eyebrow: 'Execução em Campo',
        title: 'Visitas em Campo',
        subtitle: 'Planejamento diário de visitas, check-in comercial e registro objetivo de atendimento.',
        scope: 'Área preparada para registrar visitas realizadas, necessidades de material de PDV e próximos passos.',
        capabilities: [
          'Agenda territorial de visitas',
          'Registro de histórico comercial',
          'Checklist de presença de produto',
          'Acompanhamento de prospecções',
        ],
      },
      orders: {
        mediaKey: 'produtos',
        eyebrow: 'Vendas Diretas B2B',
        title: 'Pedidos B2B',
        subtitle: 'Abertura e acompanhamento de pedidos para reposição dos lojistas da sua carteira.',
        scope: 'Espaço estruturado para consultar mix disponível no distribuidor regional e enviar pedidos.',
        capabilities: [
          'Seleção de produtos por disponibilidade',
          'Acompanhamento de despacho',
          'Histórico real de pedidos enviados',
          'Vínculo automático com distribuidor',
        ],
      },
      opportunities: {
        mediaKey: 'impacto',
        eyebrow: 'Crescimento Territorial',
        title: 'Oportunidades de Expansão',
        subtitle: 'Mapeamento de bairros e novos empreendedores prontos para integrar o ecossistema MM Movimenta.',
        scope: 'Espaço dedicado à priorização de novos pontos de venda com maior aderência ao portfólio.',
        capabilities: [
          'Sugestões de novos estabelecimentos',
          'Áreas prioritárias para ativação',
          'Acompanhamento de conversão',
          'Fortalecimento do comércio local',
        ],
      },
    };

    const current = repModules[activeSection] || repModules.overview;
    return (
      <MmModulePlaceholder
        mediaKey={current.mediaKey}
        eyebrow={current.eyebrow}
        title={current.title}
        subtitle={current.subtitle}
        scopeSummary={current.scope}
        plannedCapabilities={current.capabilities}
        logoBrand="movilog"
      />
    );
  }

  // =========================================================================
  // 5. LOJISTA
  // =========================================================================
  if (activeSection === 'store_ops') {
    return (
      <div className="space-y-6 mm-reveal">
        <MmModuleHeader
          mediaKey="estabelecimentos"
          eyebrow="Portal do Lojista · Operação Completa"
          title="Operação PDV & Estoque da Loja"
          subtitle="Acesso integrado ao módulo comercial MoviLog para frente de caixa, estoque e controle do seu estabelecimento."
          logoBrand="movilog"
        />
        <CommerceModuleView
          modulo="adega"
          activeView="pos"
          onNavigate={() => onSelectSection('overview')}
        />
      </div>
    );
  }

  const storeModules: Record<
    string,
    {
      mediaKey: 'estabelecimentos' | 'produtos' | 'distribuicao' | 'impacto';
      eyebrow: string;
      title: string;
      subtitle: string;
      scope: string;
      capabilities: string[];
    }
  > = {
    overview: {
      mediaKey: 'estabelecimentos',
      eyebrow: 'Portal do Lojista · Da Quebrada para o Brasil',
      title: company?.nomeFantasia || 'Minha Adega & Tabacaria',
      subtitle: 'Central do empreendedor para repor estoque com agilidade, acompanhar entregas e operar seu negócio.',
      scope: 'Ambiente exclusivo do lojista conectado ao ecossistema MM Movimenta, preservando 100% dos dados da sua empresa.',
      capabilities: [
        'Reposição direta via catálogo oficial',
        'Rastreamento claro dos seus pedidos',
        'Acesso integrado ao PDV e estoque',
        'Suporte ao crescimento do ponto de venda',
      ],
    },
    catalog: {
      mediaKey: 'produtos',
      eyebrow: 'Abastecimento Oficial',
      title: 'Catálogo & Reposição',
      subtitle: 'Consulte linhas disponíveis para sua região e monte pedidos de reposição para sua loja.',
      scope: 'Espaço preparado para exibir disponibilidade do distribuidor que atende sua região e agilizar recompras.',
      capabilities: [
        'Produtos e combos disponíveis na praça',
        'Solicitação rápida de reposição',
        'Sugestões baseadas no histórico real',
        'Previsão transparente de entrega',
      ],
    },
    orders: {
      mediaKey: 'distribuicao',
      eyebrow: 'Entregas & Compras',
      title: 'Meus Pedidos',
      subtitle: 'Acompanhe aprovação, separação e entrega de cada pedido feito para o seu estabelecimento.',
      scope: 'Espaço reservado para histórico real de pedidos, status logístico MoviLog e comprovantes de entrega.',
      capabilities: [
        'Linha do tempo real do pedido',
        'Status de saída para entrega',
        'Histórico de compras por período',
        'Comprovação de recebimento',
      ],
    },
    financial: {
      mediaKey: 'impacto',
      eyebrow: 'Financeiro do Estabelecimento',
      title: 'Financeiro & Notas',
      subtitle: 'Organização de faturas, pagamentos de reposição e histórico fiscal do seu comércio.',
      scope: 'Área preparada para centralizar títulos, comprovantes e documentos fiscais vinculados aos pedidos.',
      capabilities: [
        'Histórico de faturas e pagamentos',
        'Organização de notas fiscais recebidas',
        'Conferência simples por período',
        'Dados isolados por empresa',
      ],
    },
  };

  const currentStore = storeModules[activeSection] || storeModules.overview;
  return (
    <MmModulePlaceholder
      mediaKey={currentStore.mediaKey}
      eyebrow={currentStore.eyebrow}
      title={currentStore.title}
      subtitle={currentStore.subtitle}
      scopeSummary={currentStore.scope}
      plannedCapabilities={currentStore.capabilities}
      logoBrand="movilog"
    />
  );
};
