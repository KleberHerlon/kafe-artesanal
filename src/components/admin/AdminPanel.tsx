import React, { useEffect, useState } from 'react';
import {
  Lock,
  LogOut,
  BarChart3,
  Package,
  Palette,
  X,
  ArrowLeft,
  Cloud,
  RefreshCw,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { useStoreData } from '../../context/StoreDataContext';
import { KafeLogo } from '../KafeLogo';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminProductsTab } from './AdminProductsTab';
import { AdminBrandStudioTab } from './AdminBrandStudioTab';

const ADMIN_EMAIL = 'kleberherlon@gmail.com';
const ADMIN_PASSWORD_SHA256 =
  'b3924cc80243419778c7ab583e3bc30f02b16bb5d10bad22286026bf6799ac50';
const ADMIN_SESSION_KEY = 'kafe_admin_auth_v1';

// Fallback puro em JS caso crypto.subtle esteja indisponível em HTTP LAN
function sha256Fallback(ascii: string): string {
  const rightRotate = (value: number, amount: number) =>
    (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;
  const hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isPrime = (n: number) => {
    for (let factor = 2; factor * factor <= n; factor++) {
      if (n % factor === 0) return false;
    }
    return true;
  };
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (isPrime(candidate)) {
      if (primeCounter < 8) {
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      }
      k[primeCounter] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      primeCounter++;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.length = 8;
    }
    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j >= 0; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

async function hashSha256Hex(text: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const utf8 = unescape(encodeURIComponent(text));
  return sha256Fallback(utf8);
}

type AdminTab = 'dashboard' | 'products' | 'brand';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose }) => {
  const { refreshAdminData, cloudStatus, isSyncingAdmin } = useStoreData();

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    if (isSupabaseConfigured) return false;
    try {
      return sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [adminEmailDisplay, setAdminEmailDisplay] = useState(ADMIN_EMAIL);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

  // Restaura sessão Supabase Auth se já autenticado
  useEffect(() => {
    if (!isOpen || !supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user && user.app_metadata?.role === 'admin') {
        setIsAuthenticated(true);
        setAdminEmailDisplay(user.email ?? ADMIN_EMAIL);
        refreshAdminData();
      }
    });
  }, [isOpen, refreshAdminData]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setIsLoggingIn(true);
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error || !data.user) {
          setAuthError('E-mail ou senha inválidos. Verifique suas credenciais.');
          return;
        }

        if (data.user.app_metadata?.role !== 'admin') {
          await supabase.auth.signOut();
          setAuthError('Esta conta não possui permissão administrativa.');
          return;
        }

        setIsAuthenticated(true);
        setAdminEmailDisplay(data.user.email ?? normalizedEmail);
        setPassword('');
        await refreshAdminData();
        return;
      }

      // Fallback local caso rode sem variáveis Supabase
      const passHash = await hashSha256Hex(password);
      if (normalizedEmail === ADMIN_EMAIL && passHash === ADMIN_PASSWORD_SHA256) {
        try {
          sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
        } catch {
          // ignora
        }
        setIsAuthenticated(true);
        setPassword('');
      } else {
        setAuthError('E-mail ou senha inválidos. Verifique suas credenciais.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    try {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignora
    }
    setIsAuthenticated(false);
    setEmail('');
    setPassword('');
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#120B07] text-[#F7F2E8]"
      role="dialog"
      aria-label="Painel Administrativo Kafé"
    >
      {/* TELA DE LOGIN */}
      {!isAuthenticated ? (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-3xl border border-[#C98A4B]/30 bg-[#1E140E] p-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <KafeLogo variant="horizontal" theme="dark" size="sm" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar login administrativo"
                className="rounded-full border border-[#F7F2E8]/15 p-2 text-[#F7F2E8]/70 hover:text-[#DFA566]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#DFA566]">
              <Lock className="h-4 w-4" />
              <span>Acesso Restrito Administrativo</span>
            </div>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#F7F2E8]">
              Entrar no Painel Kafé
            </h2>
            <p className="mt-1 text-xs text-[#F7F2E8]/65">
              Gerencie vendas, custos operacionais, produtos, fotos e rótulos
              oficiais.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-[#F7F2E8]/80"
                >
                  E-mail do Administrador
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu-email@exemplo.com"
                  className="mt-1.5 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3.5 py-2.5 text-sm text-[#F7F2E8] focus:border-[#C98A4B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#F7F2E8]/80"
                >
                  Senha
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="mt-1.5 w-full rounded-xl border border-[#F7F2E8]/15 bg-[#140D09] px-3.5 py-2.5 text-sm text-[#F7F2E8] focus:border-[#C98A4B] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-xl bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-300">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full rounded-full bg-[#C98A4B] py-3 text-sm font-bold text-[#140D09] shadow-lg transition hover:bg-[#DFA566] disabled:opacity-60"
              >
                {isLoggingIn ? 'Autenticando...' : 'Entrar no Painel'}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* PAINEL AUTENTICADO */
        <div className="min-h-screen pb-16">
          <header className="sticky top-0 z-20 border-b border-[#C98A4B]/20 bg-[#140D09]/95 px-4 py-4 backdrop-blur-md sm:px-6">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <KafeLogo variant="horizontal" theme="dark" size="sm" />
                <div className="hidden border-l border-[#F7F2E8]/15 pl-4 sm:block">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8CA46B]">
                    Painel Administrativo
                  </span>
                  <span className="text-xs text-[#F7F2E8]/80">
                    {adminEmailDisplay}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8CA46B]/30 bg-[#4E6137]/25 px-3 py-1.5 text-[11px] font-semibold text-[#D6E3C3]">
                  <Cloud className="h-3.5 w-3.5" />
                  <span>
                    {cloudStatus === 'connected'
                      ? 'Supabase Conectado'
                      : 'Modo Local'}
                  </span>
                </span>

                {supabase && (
                  <button
                    type="button"
                    onClick={() => refreshAdminData()}
                    disabled={isSyncingAdmin}
                    title="Sincronizar com Supabase"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 px-3 py-1.5 text-xs font-semibold text-[#F7F2E8]/85 hover:border-[#DFA566]"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${isSyncingAdmin ? 'animate-spin' : ''}`}
                    />
                    <span className="hidden sm:inline">Sincronizar</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F7F2E8]/20 px-4 py-1.5 text-xs font-semibold text-[#F7F2E8] hover:border-[#DFA566]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Voltar à Loja</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 px-4 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sair</span>
                </button>
              </div>
            </div>

            <div className="mx-auto mt-4 flex max-w-6xl flex-wrap gap-2">
              {[
                {
                  id: 'dashboard' as AdminTab,
                  label: 'Dashboard Financeiro & Vendas',
                  icon: BarChart3,
                },
                {
                  id: 'products' as AdminTab,
                  label: 'Produtos & Imagens',
                  icon: Package,
                },
                {
                  id: 'brand' as AdminTab,
                  label: 'Rebranding, Rótulos & Adesivos',
                  icon: Palette,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#C98A4B] text-[#140D09]'
                        : 'bg-[#1E140E] text-[#F7F2E8]/75 hover:text-[#F7F2E8]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          <main className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
            {activeTab === 'dashboard' && <AdminDashboardTab />}
            {activeTab === 'products' && <AdminProductsTab />}
            {activeTab === 'brand' && <AdminBrandStudioTab />}
          </main>
        </div>
      )}
    </div>
  );
};
