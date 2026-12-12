import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  KeyRound,
  ShieldCheck,
  Crown,
  Flame,
  Truck,
  Briefcase,
  Store,
  ChevronRight,
} from 'lucide-react';
import { VisualEnvironmentLayer, BrandWordmark3D } from '../visual/VisualEnvironmentLayer';
import { resolveVisualEnvironment } from '../../utils/visualEnvironment';

type SelectableProfile =
  | 'master_owner'
  | 'mansao_maromba'
  | 'distribuidor'
  | 'representante'
  | 'lojista';

interface ProfileOption {
  id: SelectableProfile;
  buttonLabel: string;
  shortLabel: string;
  portalHint: string;
  icon: React.FC<{ className?: string }>;
}

const PROFILE_OPTIONS: ProfileOption[] = [
  {
    id: 'master_owner',
    buttonLabel: 'Acessar como Master Owner',
    shortLabel: 'Master Owner',
    portalHint: 'Painel global da plataforma MoviLog',
    icon: Crown,
  },
  {
    id: 'mansao_maromba',
    buttonLabel: 'Acessar como Mansão Maromba',
    shortLabel: 'Mansão Maromba',
    portalHint: 'Expansão comercial, rede e inteligência',
    icon: Flame,
  },
  {
    id: 'distribuidor',
    buttonLabel: 'Acessar como Distribuidor',
    shortLabel: 'Distribuidor',
    portalHint: 'Pedidos B2B, estoque e entregas regionais',
    icon: Truck,
  },
  {
    id: 'representante',
    buttonLabel: 'Acessar como Representante',
    shortLabel: 'Representante',
    portalHint: 'Prospecção em campo e carteira de lojistas',
    icon: Briefcase,
  },
  {
    id: 'lojista',
    buttonLabel: 'Acessar como Lojista',
    shortLabel: 'Lojista',
    portalHint: 'Adega, tabacaria, reposição e operação',
    icon: Store,
  },
];

type AuthPanelMode = 'login' | 'recovery' | 'master_recovery' | 'first_access';

export const CinematicLoginPage: React.FC = () => {
  const {
    login,
    requestPasswordRecovery,
    recoverMaster,
    completeFirstAccess,
    isMasterInitialized,
    setIsMasterSetupOpen,
  } = useAuth();

  const [selectedProfile, setSelectedProfile] = useState<SelectableProfile>('mansao_maromba');
  const [mode, setMode] = useState<AuthPanelMode>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [recoveryKey, setRecoveryKey] = useState('');
  const [activationKey, setActivationKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activeOption =
    PROFILE_OPTIONS.find((opt) => opt.id === selectedProfile) || PROFILE_OPTIONS[1];
  const loginVisualEnv = resolveVisualEnvironment({
    isAuthenticated: false,
    currentPath: window.location.pathname,
    portalProfile: 'movilog_legacy',
    loginSelectedProfile: selectedProfile,
  });
  const isMansaoHero = loginVisualEnv === 'mansao_maromba';

  const resetMessages = () => {
    setError(null);
    setSuccessMsg(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e senha para continuar.');
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password, selectedProfile);
    } catch (err: any) {
      if (err?.data?.code === 'FIRST_ACCESS_REQUIRED') {
        setMode('first_access');
        setError(
          err.message ||
            'Primeiro acesso pendente. Informe sua Chave de Ativação para definir sua senha.'
        );
      } else {
        setError(err.message || 'Credenciais inválidas ou acesso não autorizado para este perfil.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRecoveryRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim()) {
      setError('Informe o e-mail cadastrado para solicitar recuperação de senha.');
      return;
    }

    setLoading(true);
    try {
      const res = await requestPasswordRecovery(email.trim(), selectedProfile);
      setSuccessMsg(res.message);
    } catch (err: any) {
      setError(err.message || 'Não foi possível registrar a solicitação.');
    } finally {
      setLoading(false);
    }
  };

  const handleMasterRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !recoveryKey.trim() || !newPassword || !confirmPassword) {
      setError('Preencha todos os campos de recuperação administrativa.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas informadas não conferem.');
      return;
    }

    setLoading(true);
    try {
      const res = await recoverMaster(email.trim(), recoveryKey.trim(), newPassword, confirmPassword);
      setSuccessMsg(res.message);
      setRecoveryKey('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Chave de recuperação inválida.');
    } finally {
      setLoading(false);
    }
  };

  const handleFirstAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    resetMessages();
    if (!email.trim() || !activationKey.trim() || !newPassword || !confirmPassword) {
      setError('Preencha e-mail, chave de ativação e nova senha.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('A confirmação de senha não confere.');
      return;
    }

    setLoading(true);
    try {
      const res = await completeFirstAccess(
        email.trim(),
        activationKey.trim(),
        newPassword,
        confirmPassword
      );
      setSuccessMsg(res.message);
      setActivationKey('');
      setNewPassword('');
      setConfirmPassword('');
      setMode('login');
    } catch (err: any) {
      setError(err.message || 'Falha ao validar chave de ativação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      data-visual-env={loginVisualEnv}
      className="min-h-screen bg-[#07070b] text-[#f5f3fa] flex flex-col lg:grid lg:grid-cols-12 overflow-x-hidden"
    >
      {/* HERO ARTWORK — Exclusive visual identity per selected environment */}
      <section className="relative lg:col-span-7 min-h-[340px] h-[38vh] lg:h-auto lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-[#242134] bg-[#050409]">
        <VisualEnvironmentLayer environment={loginVisualEnv} variant="hero" />

        <div className="relative flex flex-col justify-between h-full p-5 sm:p-8 lg:p-12 z-10">
          {/* Top Brand Bar — Exclusively shows the active environment logo */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl border border-[#8b5cf6]/35 bg-[#07060d]/75 backdrop-blur-md">
              <BrandWordmark3D environment={loginVisualEnv} size="md" />
            </div>
          </div>

          {/* Editorial Headline */}
          <div className="max-w-2xl space-y-3 sm:space-y-4 mm-reveal">
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#c4b5fd]">
              {isMansaoHero ? 'IDENTIDADE EXCLUSIVA · MANSÃO MAROMBA' : 'SISTEMA LOGÍSTICO & GESTÃO · MOVILOG'}
            </p>

            <div className="pt-1">
              <BrandWordmark3D environment={loginVisualEnv} size="xl" />
            </div>

            <h1 className="font-display text-3xl sm:text-4xl xl:text-5xl font-bold uppercase tracking-tight text-white leading-[0.98]">
              {isMansaoHero ? 'DA QUEBRADA PARA O BRASIL.' : 'INTELIGÊNCIA LOGÍSTICA SEM LIMITES.'}
            </h1>

            <div className="space-y-1 pt-1">
              <p className="text-sm sm:text-base font-bold tracking-wide text-[#f5f3fa] uppercase">
                {isMansaoHero
                  ? 'MANSÃO MAROMBA FAZ ACONTECER!'
                  : 'ROTAS, CENTROS DE DISTRIBUIÇÃO E CONTROLE GLOBAL.'}
              </p>
              <p className="text-xs sm:text-sm text-[#d6d2e2]">
                {isMansaoHero
                  ? 'Expansão nacional, presença nas quebradas e inteligência de rede.'
                  : 'Tecnologia que conecta frotas, distribuidores, representantes e lojistas.'}
              </p>
            </div>
          </div>

          {/* Quiet Footer Caption */}
          <div className="hidden lg:flex items-center justify-between text-[11px] text-[#a6a2b5] border-t border-white/10 pt-4">
            <span>
              {isMansaoHero
                ? 'Portal exclusivo Mansão Maromba · Ambiente isolado'
                : 'Plataforma Corporativa MoviLog · Multi-tenancy preservado'}
            </span>
            <span>Autenticação verificada no servidor</span>
          </div>
        </div>
      </section>

      {/* AUTHENTICATION PANEL — ~40-42% width on desktop, below photo on mobile */}
      <section className="lg:col-span-5 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-12 bg-[#0b0b12]">
        <div className="w-full max-w-md mx-auto space-y-6 mm-reveal">
          {/* Header */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8b5cf6]">
              Acesso ao Ecossistema
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              {mode === 'login' && 'Entrar no MM Movimenta'}
              {mode === 'recovery' && 'Recuperação de Senha'}
              {mode === 'master_recovery' && 'Recuperação Master Owner'}
              {mode === 'first_access' && 'Ativação de Primeiro Acesso'}
            </h2>
            <p className="text-xs text-[#a6a2b5]">
              {mode === 'login'
                ? 'Selecione o portal de acesso e autentique-se com suas credenciais oficiais.'
                : 'Siga as instruções seguras abaixo para redefinir ou ativar sua credencial.'}
            </p>
          </div>

          {/* 5-Profile Selector (Visual + Server Validation Only) */}
          {mode === 'login' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#a6a2b5]">
                  Seletor de Acesso
                </label>
                <span className="text-[11px] text-[#c4b5fd] font-medium">
                  {activeOption.shortLabel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PROFILE_OPTIONS.map((option) => {
                  const Icon = option.icon;
                  const active = selectedProfile === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setSelectedProfile(option.id);
                        resetMessages();
                      }}
                      className={`text-left px-3 py-2.5 rounded-xl border transition flex items-center gap-2.5 ${
                        option.id === 'master_owner' ? 'sm:col-span-2' : ''
                      } ${
                        active
                          ? 'bg-[#7c3aed]/18 border-[#8b5cf6] text-white'
                          : 'bg-[#12121b] border-[#282636] text-[#c7c3d4] hover:border-[#3e3859] hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          active ? 'text-[#c4b5fd]' : 'text-[#8b5cf6]'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold truncate">
                          {option.buttonLabel}
                        </span>
                        <span className="block text-[10px] text-[#a6a2b5] truncate">
                          {option.portalHint}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-[#8e89a0] leading-relaxed flex items-start gap-1.5 pt-0.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8b5cf6] shrink-0 mt-0.5" />
                <span>
                  O seletor não concede privilégios. O servidor identifica e valida o perfil real
                  da sua conta autenticada.
                </span>
              </p>
            </div>
          )}

          {/* Feedback Alerts */}
          {error && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-200 text-xs flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-emerald-200 text-xs flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1.5">
                  E-mail Corporativo ou Operacional
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7c7693] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@empresa.com.br"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white placeholder-[#68637a] focus:outline-none focus:border-[#8b5cf6] transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-[#c7c3d4]">Senha de Acesso</label>
                  <button
                    type="button"
                    onClick={() => {
                      resetMessages();
                      setMode(selectedProfile === 'master_owner' ? 'master_recovery' : 'recovery');
                    }}
                    className="text-[11px] font-medium text-[#c4b5fd] hover:text-white transition"
                  >
                    Esqueci minha senha
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#7c7693] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white placeholder-[#68637a] focus:outline-none focus:border-[#8b5cf6] transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8e89a0] hover:text-white transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Validando acesso no servidor...</span>
                  </>
                ) : (
                  <>
                    <span>{activeOption.buttonLabel}</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#222030] text-[11px] text-[#a6a2b5]">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('first_access');
                  }}
                  className="hover:text-white transition flex items-center gap-1"
                >
                  <KeyRound className="w-3.5 h-3.5 text-[#8b5cf6]" />
                  <span>Ativar Primeiro Acesso</span>
                </button>

                {!isMasterInitialized && selectedProfile === 'master_owner' && (
                  <button
                    type="button"
                    onClick={() => setIsMasterSetupOpen(true)}
                    className="text-amber-300 hover:text-amber-200 font-semibold transition"
                  >
                    Configurar Master Inicial
                  </button>
                )}
              </div>
            </form>
          )}

          {/* STANDARD PASSWORD RECOVERY REQUEST */}
          {mode === 'recovery' && (
            <form onSubmit={handleRecoveryRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1.5">
                  E-mail Cadastrado
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#7c7693] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="usuario@empresa.com.br"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white placeholder-[#68637a] focus:outline-none focus:border-[#8b5cf6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Registrando solicitação...</span>
                  </>
                ) : (
                  <span>Solicitar Redefinição Segura</span>
                )}
              </button>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('login');
                  }}
                  className="text-[#a6a2b5] hover:text-white flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar ao login</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetMessages();
                    setMode('master_recovery');
                  }}
                  className="text-[#c4b5fd] hover:text-white"
                >
                  Tenho chave Master
                </button>
              </div>
            </form>
          )}

          {/* MASTER RECOVERY WITH KEY */}
          {mode === 'master_recovery' && (
            <form onSubmit={handleMasterRecovery} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1">
                  E-mail do Master Owner
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="master@empresa.com.br"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1">
                  Chave de Recuperação Administrativa
                </label>
                <input
                  type="password"
                  required
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                  placeholder="Chave configurada no servidor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white font-mono focus:outline-none focus:border-[#8b5cf6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#c7c3d4] mb-1">Nova Senha</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#c7c3d4] mb-1">Confirmar</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Redefinir Senha Master</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('login');
                }}
                className="text-xs text-[#a6a2b5] hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao login</span>
              </button>
            </form>
          )}

          {/* FIRST ACCESS ACTIVATION */}
          {mode === 'first_access' && (
            <form onSubmit={handleFirstAccess} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1">E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com.br"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#c7c3d4] mb-1">
                  Chave de Ativação
                </label>
                <input
                  type="password"
                  required
                  value={activationKey}
                  onChange={(e) => setActivationKey(e.target.value)}
                  placeholder="Chave recebida para primeiro acesso"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white font-mono focus:outline-none focus:border-[#8b5cf6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#c7c3d4] mb-1">Nova Senha</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 8 caracteres"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#c7c3d4] mb-1">Confirmar</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a senha"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#12121b] border border-[#282636] text-sm text-white focus:outline-none focus:border-[#8b5cf6]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#7c3aed] hover:bg-[#6d28d9] text-white text-sm font-bold transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                <span>Ativar Credencial</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  resetMessages();
                  setMode('login');
                }}
                className="text-xs text-[#a6a2b5] hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar ao login</span>
              </button>
            </form>
          )}

          {/* Security notice — No public admin registration */}
          <div className="pt-3 border-t border-[#222030] text-[11px] text-[#847f96] leading-relaxed">
            Cadastro administrativo público desabilitado. Novos parceiros e colaboradores são
            provisionados pelo Master Owner ou administradores autorizados.
          </div>
        </div>
      </section>
    </div>
  );
};
