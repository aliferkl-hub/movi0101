import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { MmPortalProfile, NotificationItem } from '../../types';
import { NotificationsDrawer } from '../notifications/NotificationsDrawer';
import { PublicTrackingModal } from '../tracking/PublicTrackingModal';
import { VisualEnvironmentLayer, BrandWordmark3D } from '../visual/VisualEnvironmentLayer';
import type { VisualEnvironment } from '../../utils/visualEnvironment';
import {
  LayoutDashboard,
  Building2,
  Users,
  ShieldCheck,
  Flame,
  Truck,
  Briefcase,
  Store,
  FileSignature,
  DollarSign,
  ClipboardList,
  Settings,
  Radar,
  Map as MapIcon,
  Package,
  ShoppingBag,
  Megaphone,
  Sparkles,
  BarChart3,
  Boxes,
  Navigation,
  Receipt,
  LogOut,
  Menu,
  X,
  Bell,
  QrCode,
  ChevronDown,
  ChevronRight,
  Layers,
  Warehouse,
  Wine,
  FileText,
  ShieldAlert,
} from 'lucide-react';

export interface MmNavItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const PORTAL_META: Record<
  Exclude<MmPortalProfile, 'movilog_legacy'>,
  {
    portalName: string;
    subtitle: string;
    roleBadge: string;
    logoBrand: 'mansao_maromba' | 'movilog' | 'dual';
    items: MmNavItem[];
  }
> = {
  master_owner: {
    portalName: 'MoviLog · Master Owner',
    subtitle: 'Governança global da plataforma, tenants e permissões',
    roleBadge: 'Master Owner',
    logoBrand: 'dual',
    items: [
      { id: 'master_overview', label: 'Dashboard Geral', icon: LayoutDashboard },
      { id: 'companies', label: 'Empresas', icon: Building2 },
      { id: 'users', label: 'Usuários', icon: Users },
      { id: 'permissions', label: 'Permissões', icon: ShieldCheck },
      { id: 'mansao_maromba_admin', label: 'Mansão Maromba', icon: Flame },
      { id: 'distribuidores', label: 'Distribuidores', icon: Truck },
      { id: 'representantes', label: 'Representantes', icon: Briefcase },
      { id: 'lojistas', label: 'Lojistas', icon: Store },
      { id: 'contracts', label: 'Contratos', icon: FileSignature },
      { id: 'financial', label: 'Financeiro', icon: DollarSign },
      { id: 'audit', label: 'Auditoria', icon: ClipboardList },
      { id: 'settings', label: 'Configurações', icon: Settings },
    ],
  },
  mansao_maromba: {
    portalName: 'Mansão Maromba',
    subtitle: 'Movimentando as quebradas · Expansão nacional',
    roleBadge: 'Marca Protagonista',
    logoBrand: 'mansao_maromba',
    items: [
      { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
      { id: 'radar', label: 'Radar da Quebrada', icon: Radar },
      { id: 'expansion_map', label: 'Mapa de Expansão', icon: MapIcon },
      { id: 'establishments', label: 'Estabelecimentos', icon: Store },
      { id: 'products', label: 'Produtos', icon: Package },
      { id: 'orders', label: 'Pedidos', icon: ShoppingBag },
      { id: 'distributors', label: 'Distribuidores', icon: Truck },
      { id: 'representatives', label: 'Representantes', icon: Briefcase },
      { id: 'campaigns', label: 'Campanhas', icon: Megaphone },
      { id: 'giro_ai', label: 'GIRO AI', icon: Sparkles },
      { id: 'reports', label: 'Relatórios', icon: BarChart3 },
      { id: 'audit', label: 'Auditoria', icon: ClipboardList },
    ],
  },
  distribuidor: {
    portalName: 'Portal do Distribuidor',
    subtitle: 'Operação logística, estoque e entregas regionais',
    roleBadge: 'Distribuidor Regional',
    logoBrand: 'dual',
    items: [
      { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
      { id: 'orders', label: 'Pedidos Recebidos', icon: ShoppingBag },
      { id: 'stock', label: 'Estoque Regional', icon: Boxes },
      { id: 'routing', label: 'Roteirização & Entregas', icon: Navigation },
      { id: 'establishments', label: 'Estabelecimentos', icon: Store },
      { id: 'billing', label: 'Faturamento', icon: Receipt },
    ],
  },
  representante: {
    portalName: 'Portal do Representante',
    subtitle: 'Prospecção em campo e expansão comercial',
    roleBadge: 'Representante Comercial',
    logoBrand: 'dual',
    items: [
      { id: 'overview', label: 'Painel Comercial', icon: LayoutDashboard },
      { id: 'portfolio', label: 'Carteira de Lojistas', icon: Store },
      { id: 'visits', label: 'Visitas em Campo', icon: MapIcon },
      { id: 'orders', label: 'Pedidos B2B', icon: ShoppingBag },
      { id: 'opportunities', label: 'Oportunidades', icon: Sparkles },
    ],
  },
  lojista: {
    portalName: 'Portal do Lojista',
    subtitle: 'Adega, tabacaria, reposição e operação do ponto',
    roleBadge: 'Lojista Parceiro',
    logoBrand: 'dual',
    items: [
      { id: 'overview', label: 'Minha Loja', icon: Store },
      { id: 'catalog', label: 'Catálogo & Reposição', icon: Package },
      { id: 'orders', label: 'Meus Pedidos', icon: ShoppingBag },
      { id: 'store_ops', label: 'Operação PDV & Estoque', icon: Wine },
      { id: 'financial', label: 'Financeiro & Notas', icon: Receipt },
    ],
  },
};

const MASTER_LEGACY_MODULES = [
  { id: 'dashboard', label: 'Painel MoviLog Clássico', module: 'dashboard', view: 'overview', icon: LayoutDashboard },
  { id: 'deliveries', label: 'Entregas & Rotas', module: 'routing', view: 'deliveries', icon: Truck },
  { id: 'planner', label: 'Roteirizador Inteligente', module: 'routing', view: 'planner', icon: Navigation },
  { id: 'warehousing', label: 'Centros de Distribuição', module: 'warehousing', view: 'warehouses', icon: Warehouse },
  { id: 'fulfillment', label: 'Fulfillment & Picking', module: 'fulfillment', view: 'pipeline', icon: Layers },
  { id: 'adega', label: 'Módulo Adega (PDV)', module: 'adega', view: 'pos', icon: Wine },
  { id: 'tabacaria', label: 'Módulo Tabacaria (PDV)', module: 'tabacaria', view: 'pos', icon: Flame },
  { id: 'fiscal', label: 'Central Fiscal', module: 'fiscal', view: 'documents', icon: FileText },
  { id: 'prevention', label: 'Central de Prevenção', module: 'prevention', view: 'alerts', icon: ShieldAlert },
];

interface MmWorkspaceShellProps {
  portalProfile: Exclude<MmPortalProfile, 'movilog_legacy'>;
  visualEnvironment?: VisualEnvironment;
  activeSection: string;
  onSelectSection: (section: string) => void;
  activeLegacyModule?: string | null;
  onNavigateLegacy?: (module: string, view?: string) => void;
  children: React.ReactNode;
}

export const MmWorkspaceShell: React.FC<MmWorkspaceShellProps> = ({
  portalProfile,
  visualEnvironment,
  activeSection,
  onSelectSection,
  activeLegacyModule,
  onNavigateLegacy,
  children,
}) => {
  const activeVisualEnv: VisualEnvironment =
    visualEnvironment ?? (portalProfile === 'mansao_maromba' ? 'mansao_maromba' : 'movilog');
  const { user, company, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [legacyExpanded, setLegacyExpanded] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPublicTrack, setShowPublicTrack] = useState(false);

  const meta = PORTAL_META[portalProfile];

  useEffect(() => {
    let active = true;
    const loadNotifications = async () => {
      try {
        const res = await api.getNotifications();
        if (active) setNotifications(res.notifications || []);
      } catch {
        // ignore if no company notifications
      }
    };
    loadNotifications();
    return () => {
      active = false;
    };
  }, [company?.id]);

  const unreadCount = notifications.filter((n) => !n.lida).length;
  const activeNavItem =
    meta.items.find((i) => i.id === activeSection) || meta.items[0];

  const handleMarkRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, lida: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, lida: true })));
    } catch {
      // ignore
    }
  };

  const SidebarBody = () => (
    <div className="flex flex-col h-full bg-[#0b0b12]/88 backdrop-blur-md border-r border-[#242134]">
      {/* Brand Header */}
      <div className="p-4 border-b border-[#242134] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#c4b5fd]">
              {activeVisualEnv === 'mansao_maromba' ? 'Ambiente Exclusivo' : 'Ecossistema Logístico'}
            </p>
            <div className="mt-1">
              <BrandWordmark3D environment={activeVisualEnv} size="sm" />
            </div>
            <h2 className="text-xs font-semibold text-[#d6d2e2] leading-tight mt-1 truncate">
              {meta.portalName}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#a6a2b5] hover:text-white hover:bg-[#181822]"
            aria-label="Fechar menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {company && (
          <div className="text-[11px] text-[#a6a2b5] pt-0.5 truncate">
            <span>Empresa: </span>
            <strong className="text-[#f5f3fa] font-medium">{company.nomeFantasia}</strong>
          </div>
        )}
      </div>

      {/* Portal Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        <div className="space-y-1">
          <p className="px-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7c7693] mb-1.5">
            {meta.roleBadge}
          </p>
          {meta.items.map((item) => {
            const Icon = item.icon;
            const isSelected = !activeLegacyModule && activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition text-left whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#7c3aed]/20 text-white border border-[#8b5cf6]/50'
                    : 'text-[#b5b1c4] hover:text-white hover:bg-[#151521] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isSelected ? 'text-[#c4b5fd]' : 'text-[#7c7693]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Preserved MoviLog Operational Suite (Master Owner access) */}
        {portalProfile === 'master_owner' && onNavigateLegacy && (
          <div className="pt-2 border-t border-[#242134]">
            <button
              type="button"
              onClick={() => setLegacyExpanded((prev) => !prev)}
              className="w-full flex items-center justify-between px-2.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a6a2b5] hover:text-white transition"
            >
              <span>Operação MoviLog</span>
              {legacyExpanded ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
            </button>

            {legacyExpanded && (
              <div className="space-y-1 mt-1">
                {MASTER_LEGACY_MODULES.map((mod) => {
                  const Icon = mod.icon;
                  const isLegacyActive = activeLegacyModule === mod.module;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => {
                        onNavigateLegacy(mod.module, mod.view);
                        setMobileOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition text-left whitespace-nowrap ${
                        isLegacyActive
                          ? 'bg-[#7c3aed]/20 text-white border border-[#8b5cf6]/50'
                          : 'text-[#a6a2b5] hover:text-white hover:bg-[#151521] border border-transparent'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0 text-[#8b5cf6]" />
                      <span className="truncate">{mod.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-3 border-t border-[#242134] space-y-2">
        <button
          type="button"
          onClick={() => setShowPublicTrack(true)}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-[#c7c3d4] hover:text-white bg-[#13131d] hover:bg-[#1a1a28] border border-[#282636] transition whitespace-nowrap"
        >
          <QrCode className="w-3.5 h-3.5 text-[#8b5cf6] shrink-0" />
          <span>Rastreio Público</span>
        </button>

        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-[#8e89a0] truncate">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sair da conta"
            className="p-2 rounded-lg text-[#a6a2b5] hover:text-rose-300 hover:bg-rose-500/10 transition shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div
      data-visual-env={activeVisualEnv}
      className="relative min-h-screen bg-[#07070b] text-[#f5f3fa] flex"
    >
      <VisualEnvironmentLayer environment={activeVisualEnv} variant="workspace" />

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen relative z-20">
        <SidebarBody />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Workspace Content */}
      <div className="flex-1 min-w-0 flex flex-col relative z-10">
        <header className="sticky top-0 z-30 bg-[#0b0b12]/80 backdrop-blur-md border-b border-[#242134] px-4 sm:px-6 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-[#14141f] border border-[#282636] text-[#e5e2f0]"
                aria-label="Abrir navegação"
              >
                <Menu className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[11px] text-[#a6a2b5]">
                  <span className="font-semibold text-[#c4b5fd] whitespace-nowrap">
                    {meta.portalName}
                  </span>
                  <span>·</span>
                  <span className="truncate">
                    {activeLegacyModule ? `Operação MoviLog (${activeLegacyModule})` : activeNavItem?.label}
                  </span>
                </div>
                <p className="text-[11px] text-[#7c7693] hidden sm:block truncate">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowNotifications(true)}
                className="relative p-2 rounded-xl bg-[#13131d] border border-[#282636] text-[#c7c3d4] hover:text-white transition whitespace-nowrap"
                aria-label="Notificações"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#7c3aed] text-[10px] font-bold text-white flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={logout}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#13131d] border border-[#282636] text-xs font-medium text-[#c7c3d4] hover:text-white transition whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <NotificationsDrawer
        isOpen={showNotifications}
        notifications={notifications}
        onClose={() => setShowNotifications(false)}
        onMarkRead={handleMarkRead}
        onMarkAllRead={handleMarkAllRead}
      />

      {showPublicTrack && (
        <PublicTrackingModal
          isOpen={showPublicTrack}
          onClose={() => setShowPublicTrack(false)}
        />
      )}
    </div>
  );
};
