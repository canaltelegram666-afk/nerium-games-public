import React, { useState } from 'react';
import { Copy, KeyRound, Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { loginAccount, registerAccount } from '../services/api';
import type { PlayerProfile } from '../types/game';

interface Props {
  localProfile: PlayerProfile;
  onAuthenticated: (res: {
    username: string;
    profile?: Partial<PlayerProfile>;
    isGuest?: boolean;
  }) => void;
}

export const AuthScreen: React.FC<Props> = ({ localProfile, onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [pendingSession, setPendingSession] = useState<{
    username: string;
    profile?: Partial<PlayerProfile>;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanUser = username.trim();
    if (cleanUser.length < 3) {
      setError('El usuario debe tener al menos 3 caracteres.');
      return;
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await registerAccount(cleanUser, password);
        if (res.recoveryCode) {
          setRecoveryCode(res.recoveryCode);
          setPendingSession({
            username: res.username,
            profile: res.profile || { ...localProfile, playerName: res.username },
          });
        } else {
          onAuthenticated({
            username: res.username,
            profile: res.profile || { ...localProfile, playerName: res.username },
          });
        }
      } else {
        const res = await loginAccount(cleanUser, password);
        onAuthenticated({ username: res.username, profile: res.profile });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo completar el acceso.');
    } finally {
      setLoading(false);
    }
  };

  if (recoveryCode && pendingSession) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4 py-6">
        <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-b from-[#13293f] to-[#091624] p-5 shadow-2xl">
          <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/20 text-amber-300">
            <KeyRound className="h-6 w-6" />
          </div>
          <h2 className="font-display text-center text-xl font-bold text-white">
            Guarda tu código de recuperación
          </h2>
          <p className="mt-2 text-center text-xs leading-relaxed text-slate-300">
            Este código de un solo uso se muestra una sola vez. Guárdalo en un lugar seguro por si olvidas tu contraseña.
          </p>

          <div className="mt-4 rounded-2xl border border-amber-400/30 bg-slate-950/80 p-3 font-mono text-xs break-all text-amber-200 select-all">
            {recoveryCode}
          </div>

          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(recoveryCode).catch(() => {});
              setCopied(true);
            }}
            className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 text-xs font-bold text-white"
          >
            <Copy className="h-4 w-4" />
            {copied ? 'Código copiado' : 'Copiar código'}
          </button>

          <button
            type="button"
            onClick={() => onAuthenticated(pendingSession)}
            className="mt-2.5 h-12 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-sm font-extrabold text-slate-950 shadow-lg"
          >
            Entrar al Taller
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-[480px] flex-col justify-center px-4 py-5">
      <div className="overflow-hidden rounded-3xl border border-cyan-300/20 bg-gradient-to-b from-[#10263b] to-[#081623] shadow-2xl">
        <div className="relative h-44 w-full overflow-hidden">
          <img
            src="/src/assets/images/login_hero_guardians_1797085916422.jpg"
            alt="Guardianes del Polo"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d2134] via-[#0d2134]/35 to-transparent" />
          <div className="absolute bottom-3 left-4 right-4">
            <p className="text-[11px] font-bold tracking-wider text-amber-300 uppercase">
              NERIUM · Defensa Navideña
            </p>
            <h1 className="font-display text-2xl font-bold text-white drop-shadow">
              Guardianes del Polo
            </h1>
          </div>
        </div>

        <div className="p-4">
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-slate-950/60 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
                mode === 'login'
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LogIn className="h-3.5 w-3.5" />
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-extrabold transition ${
                mode === 'register'
                  ? 'bg-emerald-400 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Crear cuenta
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Nombre de usuario
              </label>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ej. ElfGuardián"
                className="h-11 w-full rounded-xl border border-white/15 bg-slate-950/70 px-3.5 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-300">
                Contraseña (mín. 6 caracteres)
              </label>
              <div className="relative">
                <input
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 w-full rounded-xl border border-white/15 bg-slate-950/70 pl-3.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-sm font-extrabold text-slate-950 shadow-lg transition active:scale-[0.98] disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {loading
                ? 'Conectando...'
                : mode === 'login'
                ? 'Entrar al juego'
                : 'Registrarme y jugar'}
            </button>
          </form>

          <div className="mt-4 border-t border-white/10 pt-3 text-center">
            <button
              type="button"
              onClick={() =>
                onAuthenticated({
                  username: localProfile.playerName || 'Guardián Local',
                  isGuest: true,
                })
              }
              className="text-xs font-semibold text-slate-400 underline-offset-2 hover:text-cyan-300 hover:underline"
            >
              Practicar sin cuenta (progreso local)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
