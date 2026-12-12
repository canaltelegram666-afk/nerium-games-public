import React, { useMemo, useState } from 'react';
import {
  Award,
  Camera,
  Check,
  Flame,
  Gift,
  History,
  LogOut,
  Medal,
  RefreshCw,
  Trophy,
  User,
} from 'lucide-react';
import { AVATAR_DEFS, BADGE_DEFS, STREAK_REWARDS } from '../data/gameData';
import type { LeaderboardEntry, MatchRecord, PlayerProfile, ProfileSubTab } from '../types/game';

interface RewardsProps {
  profile: PlayerProfile;
  onClaimStreak: () => void;
  onOpenGift: () => void;
  onClaimChallenge: (id: string) => void;
}

export const RewardsHubView: React.FC<RewardsProps> = ({
  profile,
  onClaimStreak,
  onOpenGift,
  onClaimChallenge,
}) => {
  const streakIdx = Math.min(6, Math.max(0, (profile.dailyStreak || 1) - 1));

  return (
    <div className="space-y-3 pb-4">
      {/* Surprise Gift Box */}
      <div className="rounded-2xl border border-amber-400/30 bg-gradient-to-r from-[#2e1e10] to-[#1a1829] p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-amber-500/20 text-amber-300">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Regalos Sorpresa</h3>
              <p className="text-xs text-amber-200/80">
                Tienes {profile.unopenedGifts} regalo(s) listo(s) para abrir
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={profile.unopenedGifts <= 0}
            onClick={onOpenGift}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-extrabold ${
              profile.unopenedGifts > 0
                ? 'bg-amber-400 text-slate-950 shadow-lg'
                : 'border border-white/10 bg-slate-950/60 text-slate-500'
            }`}
          >
            Abrir
          </button>
        </div>
      </div>

      {/* Daily Streak */}
      <div className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-orange-400" />
            <h4 className="font-display text-sm font-bold text-white">
              Racha Diaria · Día {profile.dailyStreak}
            </h4>
          </div>
          <button
            type="button"
            disabled={profile.streakClaimedToday}
            onClick={onClaimStreak}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold ${
              profile.streakClaimedToday
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'bg-orange-400 text-slate-950'
            }`}
          >
            {profile.streakClaimedToday ? 'Reclamado ✅' : 'Reclamar hoy'}
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1">
          {STREAK_REWARDS.map((r, i) => {
            const done = i < streakIdx || (i === streakIdx && profile.streakClaimedToday);
            const current = i === streakIdx && !profile.streakClaimedToday;
            return (
              <div
                key={r.day}
                className={`rounded-xl border p-1.5 text-center ${
                  current
                    ? 'border-amber-400 bg-amber-500/20 text-white'
                    : done
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/10 bg-slate-950/50 text-slate-400'
                }`}
              >
                <div className="text-[10px] font-bold">D{r.day}</div>
                <div className="mt-0.5 text-[10px] font-extrabold tabular-nums">
                  {r.coins}🪙
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Challenges */}
      <div className="space-y-2">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Retos del Taller
        </h4>
        {profile.dailyChallenges.map((ch) => {
          const pct = Math.min(100, Math.round((ch.progress / ch.target) * 100));
          const ready = ch.progress >= ch.target && !ch.claimed;
          return (
            <div
              key={ch.id}
              className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h5 className="font-display text-sm font-bold text-white">{ch.title}</h5>
                  <p className="text-[11px] text-slate-300">{ch.description}</p>
                </div>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => onClaimChallenge(ch.id)}
                  className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                    ch.claimed
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : ready
                      ? 'bg-amber-400 text-slate-950'
                      : 'border border-white/10 bg-slate-950/60 text-slate-400'
                  }`}
                >
                  {ch.claimed ? 'Listo ✅' : ready ? 'Cobrar' : `${ch.progress}/${ch.target}`}
                </button>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-950">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface RankingProps {
  profile: PlayerProfile;
  globalEntries: LeaderboardEntry[];
  weeklyEntries: LeaderboardEntry[];
  loading: boolean;
  onRefresh: () => void;
}

function deduplicateTopPlayers(entries: LeaderboardEntry[], fallbackSelf: LeaderboardEntry): LeaderboardEntry[] {
  const byName = new Map<string, LeaderboardEntry>();
  for (const item of [...entries, fallbackSelf]) {
    if (!item || !item.playerName || item.score <= 0) continue;
    const key = item.playerName.trim().toLowerCase();
    const existing = byName.get(key);
    if (!existing || item.score > existing.score) {
      byName.set(key, item);
    }
  }
  return Array.from(byName.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

export const RankingHubView: React.FC<RankingProps> = ({
  profile,
  globalEntries,
  weeklyEntries,
  loading,
  onRefresh,
}) => {
  const [boardType, setBoardType] = useState<'global' | 'weekly'>('global');

  const selfEntry: LeaderboardEntry = {
    id: 'self',
    playerName: profile.playerName,
    avatarId: profile.avatarId,
    avatarDataUrl: profile.avatarDataUrl,
    equippedBadgeId: profile.equippedBadgeId,
    modeLabel: 'Campaña',
    score: profile.totalPoints,
    wave: profile.highestCampaignLevel,
  };

  const rankedList = useMemo(() => {
    const raw = boardType === 'global' ? globalEntries : weeklyEntries;
    return deduplicateTopPlayers(raw, selfEntry);
  }, [boardType, globalEntries, weeklyEntries, profile]);

  const podium = rankedList.slice(0, 3);
  const rest = rankedList.slice(3);

  const renderAvatar = (entry: LeaderboardEntry, sizeClass = 'h-10 w-10') => {
    if (entry.avatarDataUrl) {
      return (
        <img
          src={entry.avatarDataUrl}
          alt={entry.playerName}
          referrerPolicy="no-referrer"
          className={`${sizeClass} rounded-full object-cover border-2 border-amber-300/60`}
        />
      );
    }
    const av = AVATAR_DEFS.find((a) => a.id === entry.avatarId) || AVATAR_DEFS[0];
    return (
      <div
        className={`${sizeClass} grid place-items-center rounded-full border-2 border-white/20 text-lg`}
        style={{ backgroundColor: av.bg }}
      >
        {av.emoji}
      </div>
    );
  };

  return (
    <div className="space-y-3 pb-4">
      <div className="flex items-center justify-between rounded-2xl border border-amber-400/20 bg-[#0d1f30] p-3.5">
        <div className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/20 text-amber-300">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-white">Salón de Guardianes</h2>
            <p className="text-[11px] text-slate-400">
              Cada guardián aparece una sola vez con su mejor marca
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-slate-950/60 text-slate-200"
          aria-label="Actualizar clasificación"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0b1b2b] p-1">
        <button
          type="button"
          onClick={() => setBoardType('global')}
          className={`h-9 rounded-xl text-xs font-extrabold ${
            boardType === 'global' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
          }`}
        >
          Global Histórico
        </button>
        <button
          type="button"
          onClick={() => setBoardType('weekly')}
          className={`h-9 rounded-xl text-xs font-extrabold ${
            boardType === 'weekly' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
          }`}
        >
          Semanal
        </button>
      </div>

      {/* Top 3 Podium Cards */}
      {podium.length > 0 ? (
        <div className="grid grid-cols-3 gap-2">
          {podium.map((entry, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
            const border =
              idx === 0
                ? 'border-amber-400/60 bg-gradient-to-b from-amber-500/20 to-[#0d1f30]'
                : idx === 1
                ? 'border-slate-300/40 bg-gradient-to-b from-slate-400/15 to-[#0d1f30]'
                : 'border-orange-500/40 bg-gradient-to-b from-orange-500/15 to-[#0d1f30]';
            return (
              <div
                key={entry.id}
                className={`flex flex-col items-center rounded-2xl border p-2.5 text-center ${border}`}
              >
                <span className="text-lg">{medal}</span>
                <div className="mt-1">{renderAvatar(entry, 'h-11 w-11')}</div>
                <p className="mt-1.5 w-full truncate text-xs font-extrabold text-white">
                  {entry.playerName}
                </p>
                <p className="mt-0.5 text-xs font-extrabold text-amber-300 tabular-nums">
                  {entry.score.toLocaleString('es-ES')}
                </p>
                <p className="text-[10px] text-slate-400 truncate w-full">{entry.modeLabel}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-[#0d1f30] p-6 text-center text-xs text-slate-400">
          Completa una partida para inaugurar el Salón de Guardianes.
        </div>
      )}

      {/* Ranks 4..10 Compact Cards */}
      <div className="space-y-1.5">
        {rest.map((entry, idx) => {
          const isMe = entry.playerName.trim().toLowerCase() === profile.playerName.trim().toLowerCase();
          return (
            <div
              key={entry.id}
              className={`flex items-center justify-between gap-2.5 rounded-2xl border p-2.5 ${
                isMe
                  ? 'border-emerald-400/50 bg-emerald-500/15'
                  : 'border-white/10 bg-[#0d1f30]'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-6 text-center text-xs font-extrabold text-slate-400 tabular-nums">
                  #{idx + 4}
                </span>
                {renderAvatar(entry, 'h-9 w-9')}
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-white truncate">{entry.playerName}</p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {entry.modeLabel} · Ol. {entry.wave}
                  </p>
                </div>
              </div>
              <span className="shrink-0 text-xs font-extrabold text-amber-300 tabular-nums">
                {entry.score.toLocaleString('es-ES')} pts
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface ProfileProps {
  profile: PlayerProfile;
  username: string;
  isGuest: boolean;
  matches: MatchRecord[];
  onUpdateProfile: (partial: Partial<PlayerProfile>) => void;
  onLogout: () => void;
}

export const ProfileHubView: React.FC<ProfileProps> = ({
  profile,
  username,
  isGuest,
  matches,
  onUpdateProfile,
  onLogout,
}) => {
  const [subTab, setSubTab] = useState<ProfileSubTab>('summary');
  const [editName, setEditName] = useState(profile.playerName);
  const [savedMsg, setSavedMsg] = useState(false);

  const totalStars = Object.values(profile.levelStars).reduce((a, b) => a + b, 0);
  const bestMatchScore = matches.reduce((m, r) => Math.max(m, r.score), profile.totalPoints);
  const bestWave = matches.reduce((m, r) => Math.max(m, r.wave), profile.highestCampaignLevel);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const size = Math.min(img.width, img.height);
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 128, 128);
        const dataUrl = canvas.toDataURL('image/webp', 0.8);
        onUpdateProfile({ avatarDataUrl: dataUrl });
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3 pb-4">
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-white/10 bg-[#0b1b2b] p-1">
        {[
          { id: 'summary', label: 'Resumen', icon: Award },
          { id: 'history', label: 'Historial', icon: History },
          { id: 'badges', label: 'Logros', icon: Medal },
          { id: 'account', label: 'Mi cuenta', icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as ProfileSubTab)}
              className={`flex h-9 items-center justify-center gap-1 rounded-xl text-[11px] font-extrabold ${
                subTab === t.id ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'summary' && (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Puntuación Total', val: profile.totalPoints.toLocaleString('es-ES'), accent: 'text-amber-300' },
            { label: 'Estrellas Campaña', val: `${totalStars} ★`, accent: 'text-yellow-300' },
            { label: 'Partidas Jugadas', val: `${Math.max(profile.totalMatchesPlayed, matches.length)}`, accent: 'text-cyan-300' },
            { label: 'Contraataques Ninja', val: `${profile.counterattackWins}`, accent: 'text-emerald-300' },
            { label: 'Mejor Marca', val: bestMatchScore.toLocaleString('es-ES'), accent: 'text-pink-300' },
            { label: 'Mejor Oleada / Nv.', val: `${bestWave}`, accent: 'text-purple-300' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5"
            >
              <div className="text-[11px] font-semibold text-slate-400">{stat.label}</div>
              <div className={`mt-1 text-xl font-extrabold tabular-nums ${stat.accent}`}>
                {stat.val}
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'history' && (
        <div className="space-y-2">
          {matches.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-[#0d1f30] p-6 text-center text-xs text-slate-400">
              Aún no hay partidas registradas en tu historial remoto. ¡Juega una partida para ver tus marcas aquí!
            </div>
          ) : (
            matches.slice(0, 25).map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0d1f30] p-3"
              >
                <div>
                  <p className="text-xs font-extrabold text-white">{m.modeLabel}</p>
                  <p className="text-[10px] text-slate-400">
                    Oleada {m.wave} · {new Date(m.createdAt).toLocaleDateString('es-ES')}
                  </p>
                </div>
                <span className="text-xs font-extrabold text-amber-300 tabular-nums">
                  {m.score.toLocaleString('es-ES')} pts
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {subTab === 'badges' && (
        <div className="space-y-2">
          {BADGE_DEFS.map((b) => {
            const unlocked = profile.unlockedBadges.includes(b.id);
            const equipped = profile.equippedBadgeId === b.id;
            return (
              <div
                key={b.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${
                  equipped
                    ? 'border-amber-400 bg-amber-500/15'
                    : unlocked
                    ? 'border-white/10 bg-[#0d1f30]'
                    : 'border-white/5 bg-slate-950/50 opacity-55'
                }`}
              >
                <div>
                  <h5 className="font-display text-sm font-bold" style={{ color: b.color }}>
                    {b.title}
                  </h5>
                  <p className="text-[11px] text-slate-300">{b.description}</p>
                </div>
                {unlocked && (
                  <button
                    type="button"
                    onClick={() => onUpdateProfile({ equippedBadgeId: b.id })}
                    className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold ${
                      equipped ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white'
                    }`}
                  >
                    {equipped ? 'Equipada' : 'Equipar'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'account' && (
        <div className="space-y-3 rounded-2xl border border-white/10 bg-[#0d1f30] p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] text-slate-400">
                {isGuest ? 'Modo local sin cuenta' : `Cuenta verificada · @${username}`}
              </p>
              <h4 className="font-display text-base font-bold text-white">{profile.playerName}</h4>
            </div>
            <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200">
              <Camera className="h-3.5 w-3.5" />
              Subir foto
              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
            </label>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-slate-300">
              Nombre visible en rankings
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 flex-1 rounded-xl border border-white/15 bg-slate-950/70 px-3 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => {
                  if (editName.trim().length >= 2) {
                    onUpdateProfile({ playerName: editName.trim() });
                    setSavedMsg(true);
                    setTimeout(() => setSavedMsg(false), 1800);
                  }
                }}
                className="rounded-xl bg-emerald-400 px-3.5 text-xs font-extrabold text-slate-950"
              >
                {savedMsg ? <Check className="h-4 w-4" /> : 'Guardar'}
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-slate-300">O elige un avatar navideño</p>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_DEFS.map((av) => {
                const active = !profile.avatarDataUrl && profile.avatarId === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => onUpdateProfile({ avatarId: av.id, avatarDataUrl: '' })}
                    className={`flex flex-col items-center rounded-xl border p-2 ${
                      active ? 'border-amber-400 bg-amber-500/20' : 'border-white/10 bg-slate-950/50'
                    }`}
                  >
                    <span className="text-xl">{av.emoji}</span>
                    <span className="mt-0.5 text-[9px] text-slate-300 truncate w-full text-center">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/15 text-xs font-extrabold text-rose-200"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};
