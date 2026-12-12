import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth, PORTAL_DEFAULT_PATHS } from './context/AuthContext';
import { CinematicLoginPage } from './components/auth/CinematicLoginPage';
import { LoginModal } from './components/auth/LoginModal';
import { MasterSetupModal } from './components/auth/MasterSetupModal';
import { FirstAccessOnboardingView } from './components/auth/FirstAccessOnboardingView';
import { PlanModal } from './components/subscription/PlanModal';
import { MmWorkspaceShell } from './components/mm/MmWorkspaceShell';
import { MmPortalShells } from './components/mm/MmPortalShells';
import { MmAccessDeniedView } from './components/mm/MmReusable';
import { evaluatePortalRouteAccess } from './utils/portalRouting';
import { resolveVisualEnvironment } from './utils/visualEnvironment';

// Layout & Dashboard
import { TheXLogLayout } from './components/layout/TheXLogLayout';
import { TheXLogDashboard } from './components/dashboard/TheXLogDashboard';

// Routing & Fleet
import { DeliveriesView } from './components/routing/DeliveriesView';
import { DispatcherPlannerView } from './components/routing/DispatcherPlannerView';
import { OperationalMapView } from './components/routing/OperationalMapView';
import { FleetView } from './components/routing/FleetView';
import { DriverPanelView } from './components/routing/DriverPanelView';
import { ClientsView } from './components/routing/ClientsView';
import { ProofOfDeliveryView } from './components/routing/ProofOfDeliveryView';
import { ExceptionsView } from './components/routing/ExceptionsView';
import { ReportsView } from './components/routing/ReportsView';

// Warehouse / Logistics
import { ReceiptsView } from './components/logistics/ReceiptsView';
import { InventoryView } from './components/logistics/InventoryView';
import { ShipmentsView } from './components/logistics/ShipmentsView';

// Predial / Condo
import { PackagesView } from './components/condo/PackagesView';
import { VisitorsView } from './components/condo/VisitorsView';
import { UnitsView } from './components/condo/UnitsView';

// Fiscal & Financial
import { FiscalView } from './components/fiscal/FiscalView';
import { FinancialView } from './components/financial/FinancialView';

import { MasterDashboard } from './components/master/MasterDashboard';
import { SettingsView } from './components/common/SettingsView';
import { UsersView } from './components/common/UsersView';
import { CommerceModuleView } from './components/commerce/CommerceModuleView';
import { PreventionCenterView } from './components/prevention/PreventionCenterView';
import { EnterprisePhaseHubView } from './components/enterprise/EnterprisePhaseHubView';
import { WarehouseManagerView } from './components/warehouse/WarehouseManagerView';
import { FulfillmentPipelineView } from './components/fulfillment/FulfillmentPipelineView';
import { PublicCatalogPage } from './components/commerce/phase3/PublicCatalogPage';

import { Loader2, ShieldCheck } from 'lucide-react';

const DashboardContent: React.FC = () => {
  const {
    user,
    isMaster,
    portalProfile,
    isLoading,
    isSubscriptionExpired,
    setIsPlanModalOpen,
    currentPath,
    navigateToPath,
  } = useAuth();
  const authorizedPath = PORTAL_DEFAULT_PATHS[portalProfile] || '/';
  const routeAccess = evaluatePortalRouteAccess({
    currentPath,
    portalProfile,
    isAuthenticated: Boolean(user),
    isMaster,
    defaultPath: authorizedPath,
  });
  const isOnboardingRoute = routeAccess.isOnboardingRoute;

  // Active module & view (Legacy MoviLog & Master bridge)
  const [currentModule, setCurrentModule] = useState<string>('dashboard');
  const [activeView, setActiveView] = useState<string>('overview');

  // Active section inside MM MOVIMENTA portal shells
  const [mmSection, setMmSection] = useState<string>('overview');
  const [masterLegacyBridge, setMasterLegacyBridge] = useState<{
    module: string;
    view: string;
  } | null>(null);

  // Automatic initial section/module setup based on server-verified user role / portalProfile
  useEffect(() => {
    if (!user) return;
    setMasterLegacyBridge(null);

    if (portalProfile === 'master_owner') {
      setMmSection('master_overview');
      setCurrentModule('master');
      setActiveView('master_dashboard');
    } else if (portalProfile !== 'movilog_legacy') {
      setMmSection('overview');
    } else if (user.role === 'driver') {
      setCurrentModule('driver');
      setActiveView('driver_panel');
    } else if (user.role === 'concierge') {
      setCurrentModule('predial');
      setActiveView('packages');
    } else {
      setCurrentModule('dashboard');
      setActiveView('overview');
    }
  }, [user?.id, user?.role, portalProfile]);

  // Redirect guard whenever authenticated user lands on '/', '/login', or unmapped route
  useEffect(() => {
    if (!user) return;
    if (routeAccess.shouldRedirect && routeAccess.redirectTarget) {
      navigateToPath(routeAccess.redirectTarget);
    }
  }, [user?.id, routeAccess.shouldRedirect, routeAccess.redirectTarget, navigateToPath]);

  const handleNavigate = (module: string, view?: string) => {
    let targetModule = module;
    let targetView = view;

    // Normalize module and view aliases to avoid blank screens
    if (['deliveries', 'import', 'planner', 'routes', 'map', 'fleet', 'drivers', 'clients', 'pod', 'occurrences', 'reports'].includes(module)) {
      targetModule = 'routing';
      if (!view) {
        if (module === 'routes') targetView = 'planner';
        else targetView = module;
      }
    } else if (['receipts', 'inventory', 'shipments'].includes(module)) {
      targetModule = 'logistica';
      if (!view) targetView = module;
    } else if (['packages', 'visitors', 'units'].includes(module)) {
      targetModule = 'predial';
      if (!view) targetView = module;
    } else if (module === 'fiscal' || module === 'documents') {
      targetModule = 'fiscal';
      if (!view) targetView = 'documents';
    } else if (module === 'financial' || module === 'records') {
      targetModule = 'financial';
      if (!view) targetView = 'records';
    } else if (module === 'driver') {
      targetModule = 'driver';
      if (!view) targetView = 'driver_panel';
    } else if (module === 'users') {
      targetModule = 'master';
      targetView = 'users';
    } else if (module === 'settings') {
      targetModule = 'master';
      targetView = 'settings';
    } else if (module === 'terminals' || module === 'maquininhas') {
      targetModule = 'adega';
      targetView = 'terminals';
    } else if (['control_tower', 'warehousing', 'fulfillment', 'carriers', 'b2b_portal', 'ai_assistant'].includes(module)) {
      targetModule = module;
      if (!view) {
        if (module === 'control_tower') targetView = 'overview';
        else if (module === 'warehousing') targetView = 'warehouses';
        else if (module === 'fulfillment') targetView = 'pipeline';
        else if (module === 'carriers') targetView = 'partners';
        else if (module === 'b2b_portal') targetView = 'clients';
        else if (module === 'ai_assistant') targetView = 'insights';
      }
    }

    setCurrentModule(targetModule);
    if (targetView) {
      setActiveView(targetView);
    } else {
      // Defaults
      if (targetModule === 'dashboard') setActiveView('overview');
      else if (targetModule === 'routing') setActiveView('deliveries');
      else if (targetModule === 'logistica') setActiveView('receipts');
      else if (targetModule === 'predial') setActiveView('packages');
      else if (targetModule === 'driver') setActiveView('driver_panel');
      else if (targetModule === 'fiscal') setActiveView('documents');
      else if (targetModule === 'financial') setActiveView('records');
      else if (targetModule === 'adega' || targetModule === 'tabacaria') setActiveView('pos');
      else if (targetModule === 'prevention') setActiveView('alerts');
      else if (targetModule === 'master') setActiveView(isMaster ? 'master_dashboard' : 'settings');
    }
  };

  const publicCatalogMatch = window.location.pathname.match(/^\/catalogo\/([^/]+)\/?$/i);
  if (publicCatalogMatch && publicCatalogMatch[1]) {
    return <PublicCatalogPage companyId={decodeURIComponent(publicCatalogMatch[1])} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#07070b] flex flex-col items-center justify-center text-[#a6a2b5] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#8b5cf6]" />
        <span className="text-xs font-medium">Carregando plataforma MM Movimenta...</span>
      </div>
    );
  }

  if (isOnboardingRoute && isMaster) {
    return (
      <>
        <FirstAccessOnboardingView />
        <LoginModal />
        <MasterSetupModal />
        <PlanModal />
      </>
    );
  }

  if (!user) {
    return (
      <>
        <CinematicLoginPage />
        <LoginModal />
        <MasterSetupModal />
        <PlanModal />
      </>
    );
  }

  const isUnauthorizedPortalPath = routeAccess.isUnauthorizedPortalPath;

  const renderPreservedMoviLogContent = () => (
    <>
      {currentModule === 'dashboard' && <TheXLogDashboard onNavigate={handleNavigate} />}
      {currentModule === 'routing' && activeView === 'deliveries' && (
        <DeliveriesView initialShowImport={false} initialShowManual={false} />
      )}
      {currentModule === 'routing' && activeView === 'create_manual' && (
        <DeliveriesView initialShowImport={false} initialShowManual={true} />
      )}
      {currentModule === 'routing' && activeView === 'import' && (
        <DeliveriesView initialShowImport={true} initialShowManual={false} />
      )}
      {currentModule === 'routing' && activeView === 'planner' && <DispatcherPlannerView />}
      {currentModule === 'routing' && activeView === 'map' && <OperationalMapView />}
      {currentModule === 'routing' && (activeView === 'fleet' || activeView === 'drivers') && (
        <FleetView />
      )}
      {currentModule === 'routing' && activeView === 'clients' && <ClientsView />}
      {currentModule === 'routing' && activeView === 'pod' && <ProofOfDeliveryView />}
      {currentModule === 'routing' && activeView === 'occurrences' && <ExceptionsView />}
      {currentModule === 'routing' && activeView === 'reports' && <ReportsView />}
      {currentModule === 'driver' && <DriverPanelView />}
      {currentModule === 'logistica' && activeView === 'receipts' && <ReceiptsView />}
      {currentModule === 'logistica' && activeView === 'inventory' && <InventoryView />}
      {currentModule === 'logistica' && activeView === 'shipments' && <ShipmentsView />}
      {currentModule === 'predial' && activeView === 'packages' && <PackagesView />}
      {currentModule === 'predial' && activeView === 'visitors' && <VisitorsView />}
      {currentModule === 'predial' && activeView === 'units' && <UnitsView />}
      {currentModule === 'fiscal' && <FiscalView />}
      {currentModule === 'financial' && <FinancialView />}
      {(currentModule === 'adega' || currentModule === 'tabacaria') && (
        <CommerceModuleView
          modulo={currentModule}
          activeView={activeView}
          onNavigate={handleNavigate}
        />
      )}
      {currentModule === 'prevention' && <PreventionCenterView onNavigate={handleNavigate} />}
      {currentModule === 'warehousing' ? (
        <WarehouseManagerView activeView={activeView} onNavigate={handleNavigate} />
      ) : currentModule === 'fulfillment' ? (
        <FulfillmentPipelineView activeView={activeView} onNavigate={handleNavigate} />
      ) : ['control_tower', 'carriers', 'b2b_portal', 'ai_assistant'].includes(currentModule) ? (
        <EnterprisePhaseHubView
          currentModule={currentModule}
          activeView={activeView}
          onNavigate={handleNavigate}
        />
      ) : null}
      {currentModule === 'master' && activeView === 'users' && <UsersView />}
      {currentModule === 'master' && activeView === 'settings' && <SettingsView />}
      {currentModule === 'master' &&
        (activeView === 'master_dashboard' || !['users', 'settings'].includes(activeView)) &&
        (isMaster ? <MasterDashboard /> : <SettingsView />)}
    </>
  );

  // MM MOVIMENTA 5-Profile Independent Portals
  if (portalProfile !== 'movilog_legacy') {
    const activeVisualEnv = resolveVisualEnvironment({
      isAuthenticated: Boolean(user),
      currentPath,
      portalProfile,
      activeSection: mmSection,
      activeLegacyModule: masterLegacyBridge?.module || null,
    });

    return (
      <>
        <MmWorkspaceShell
          portalProfile={portalProfile}
          visualEnvironment={activeVisualEnv}
          activeSection={mmSection}
          onSelectSection={(sec) => {
            setMasterLegacyBridge(null);
            setMmSection(sec);
            if (isUnauthorizedPortalPath) {
              navigateToPath(authorizedPath);
            }
          }}
          activeLegacyModule={masterLegacyBridge?.module || null}
          onNavigateLegacy={(mod, vw) => {
            handleNavigate(mod, vw);
            setMasterLegacyBridge({ module: mod, view: vw || 'overview' });
          }}
        >
          {routeAccess.shouldRedirect ? (
            <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-[#a6a2b5]">
              <Loader2 className="w-7 h-7 animate-spin text-[#8b5cf6]" />
              <span className="text-xs">Redirecionando para {authorizedPath}...</span>
            </div>
          ) : isUnauthorizedPortalPath ? (
            <MmAccessDeniedView
              attemptedPath={currentPath}
              authorizedPath={authorizedPath}
              verifiedProfileLabel={portalProfile}
              onReturnAuthorized={() => navigateToPath(authorizedPath)}
            />
          ) : isSubscriptionExpired && !isMaster ? (
            <div className="bg-[#111118] border border-rose-500/35 rounded-2xl p-8 text-center max-w-xl mx-auto my-12">
              <div className="w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-500/35">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Acesso Temporariamente Suspenso</h3>
              <p className="text-xs text-[#a6a2b5] mb-6 leading-relaxed">
                O período ou plano desta empresa expirou. Seus dados permanecem preservados.
              </p>
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(true)}
                className="px-5 py-2.5 bg-[#7c3aed] hover:bg-[#6d28d9] text-white font-bold rounded-xl text-xs transition"
              >
                Ver Planos e Regularização
              </button>
            </div>
          ) : masterLegacyBridge && portalProfile === 'master_owner' ? (
            renderPreservedMoviLogContent()
          ) : (
            <MmPortalShells
              portalProfile={portalProfile}
              activeSection={mmSection}
              onSelectSection={(sec) => {
                setMasterLegacyBridge(null);
                setMmSection(sec);
              }}
            />
          )}
        </MmWorkspaceShell>

        <LoginModal />
        <MasterSetupModal />
        <PlanModal />
      </>
    );
  }

  return (
    <>
      <TheXLogLayout
        currentModule={currentModule}
        activeView={activeView}
        onNavigate={handleNavigate}
      >
        {isUnauthorizedPortalPath ? (
          <MmAccessDeniedView
            attemptedPath={currentPath}
            authorizedPath="/"
            verifiedProfileLabel={user.role}
            onReturnAuthorized={() => navigateToPath('/')}
          />
        ) : isSubscriptionExpired && !isMaster ? (
          <div className="bg-[#121024] border border-rose-500/30 rounded-3xl p-8 text-center max-w-xl mx-auto my-12 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto mb-4 border border-rose-500/40">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-black text-white mb-2">Acesso Temporariamente Suspenso</h3>
            <p className="text-xs text-[#AAA6B5] mb-6 leading-relaxed">
              O período de demonstração ou plano de sua empresa expirou. Todos os seus dados, documentos fiscais,
              entregas e rotas estão completamente salvos. Escolha um plano para restaurar o acesso operacional.
            </p>
            <button
              onClick={() => setIsPlanModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white font-bold rounded-xl text-xs transition shadow-lg shadow-[#8B5CF6]/30"
            >
              Ver Opções de Assinatura e Planos
            </button>
          </div>
        ) : (
          renderPreservedMoviLogContent()
        )}
      </TheXLogLayout>

      {/* Global Modals */}
      <LoginModal />
      <MasterSetupModal />
      <PlanModal />
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <DashboardContent />
    </AuthProvider>
  );
}
