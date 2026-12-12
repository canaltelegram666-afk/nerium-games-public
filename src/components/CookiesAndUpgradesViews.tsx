import React, { useState } from 'react';
import { Check, Lock, Sparkles, Zap } from 'lucide-react';
import {
  ACTIVE_COOKIES,
  ELF_SKINS,
  ENEMY_COSMETICS,
  LEGENDARY_COOKIES,
  SKILL_DEFS,
  SYNERGY_DEFS,
} from '../data/gameData';
import type { ElfSkinId, PlayerProfile, SkillId } from '../types/game';

interface CookiesProps {
  profile: PlayerProfile;
  onEquipLegendary: (id: string) => void;
}

export const CookiesHubView: React.FC<CookiesProps> = ({ profile, onEquipLegendary }) => {
  const [tab, setTab] = useState<'active' | 'synergies' | 'legendary'>('active');

  return (
    <div className="space-y-3 pb-4">
      <div className="grid grid-cols-3 gap-1 rounded-2xl border border-white/10 bg-[#0b1b2b] p-1">
        {[
          { id: 'active', label: 'Activas' },
          { id: 'synergies', label: 'Sinergias' },
          { id: 'legendary', label: 'Legendarias' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`h-9 rounded-xl text-xs font-extrabold transition ${
              tab === t.id ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'active' && (
        <div className="grid grid-cols-2 gap-2.5">
          {ACTIVE_COOKIES.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border p-3"
              style={{
                borderColor: `${c.borderColor}66`,
                background: `linear-gradient(180deg, ${c.glowColor}, rgba(11,27,43,0.9))`,
              }}
            >
              <img
                src={c.imagePath}
                alt={c.name}
                referrerPolicy="no-referrer"
                className="h-20 w-20 mx-auto rounded-2xl object-cover shadow-lg"
              />
              <h4 className="font-display mt-2 text-center text-sm font-bold text-white">
                {c.name}
              </h4>
              <p className="mt-1 text-center text-[11px] leading-snug text-slate-200">
                {c.shortDesc}
              </p>
              <p className="mt-2 text-center text-[10px] font-bold text-amber-300 tabular-nums">
                Recarga: {c.cooldownSec}s · Duración: {c.durationSec}s
              </p>
            </div>
          ))}
        </div>
      )}

      {tab === 'synergies' && (
        <div className="space-y-2.5">
          {SYNERGY_DEFS.map((syn) => (
            <div
              key={syn.id}
              className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-bold" style={{ color: syn.badgeColor }}>
                  {syn.name}
                </h4>
                <span className="text-[11px] font-bold text-slate-300 uppercase">
                  {syn.pair[0]} + {syn.pair[1]}
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{syn.description}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'legendary' && (
        <div className="space-y-2">
          {LEGENDARY_COOKIES.map((cookie) => {
            const unlocked = profile.unlockedCookies.includes(cookie.id);
            const equipped = profile.equippedLegendaryId === cookie.id;
            return (
              <div
                key={cookie.id}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${
                  equipped
                    ? 'border-amber-400 bg-amber-500/15'
                    : unlocked
                    ? 'border-white/10 bg-[#0d1f30]'
                    : 'border-white/5 bg-slate-950/60 opacity-65'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/40"
                      style={{ backgroundColor: cookie.primaryColor }}
                    />
                    <h4 className="font-display text-sm font-bold text-white truncate">
                      {cookie.name}
                    </h4>
                    <span className="text-[10px] font-bold text-amber-300">{cookie.rarity}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-300">{cookie.effectSummary}</p>
                </div>

                {unlocked ? (
                  <button
                    type="button"
                    onClick={() => onEquipLegendary(cookie.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold ${
                      equipped
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-white/10 text-white hover:bg-amber-400 hover:text-slate-950'
                    }`}
                  >
                    {equipped ? 'Equipada' : 'Equipar'}
                  </button>
                ) : (
                  <span className="flex shrink-0 items-center gap-1 text-[11px] font-bold text-slate-500">
                    <Lock className="h-3.5 w-3.5" />
                    Regalo
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface UpgradesProps {
  profile: PlayerProfile;
  onUpgradeSkill: (id: SkillId) => void;
  onSelectElfSkin: (id: ElfSkinId) => void;
  onToggleEnemyCosmetic: (id: string) => void;
}

export const UpgradesHubView: React.FC<UpgradesProps> = ({
  profile,
  onUpgradeSkill,
  onSelectElfSkin,
  onToggleEnemyCosmetic,
}) => {
  const [tab, setTab] = useState<'skills' | 'skins'>('skills');

  return (
    <div className="space-y-3 pb-4">
      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-white/10 bg-[#0b1b2b] p-1">
        <button
          type="button"
          onClick={() => setTab('skills')}
          className={`h-9 rounded-xl text-xs font-extrabold transition ${
            tab === 'skills' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
          }`}
        >
          Ramas XP ({profile.xp} XP)
        </button>
        <button
          type="button"
          onClick={() => setTab('skins')}
          className={`h-9 rounded-xl text-xs font-extrabold transition ${
            tab === 'skins' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
          }`}
        >
          Aspectos ({profile.chocolateCoins}🪙)
        </button>
      </div>

      {tab === 'skills' ? (
        <div className="space-y-2.5">
          {SKILL_DEFS.map((sk) => {
            const rank = profile.skillRanks[sk.id] || 0;
            const nextCost = rank < 3 ? sk.costs[rank] : null;
            const affordable = nextCost !== null && profile.xp >= nextCost;
            return (
              <div
                key={sk.id}
                className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4" style={{ color: sk.color }} />
                      <h4 className="font-display text-sm font-bold text-white">{sk.name}</h4>
                    </div>
                    <p className="mt-0.5 text-[11px] font-semibold text-cyan-300">
                      {sk.perRankLabel} · Rango {rank}/3
                    </p>
                    <p className="mt-1 text-xs text-slate-300">{sk.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!affordable}
                    onClick={() => onUpgradeSkill(sk.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold tabular-nums ${
                      nextCost === null
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : affordable
                        ? 'bg-cyan-400 text-slate-950 shadow'
                        : 'border border-white/10 bg-slate-950/60 text-slate-500'
                    }`}
                  >
                    {nextCost === null ? 'Máx ★' : `${nextCost} XP`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Skins de Elfo Arquero
            </h4>
            {ELF_SKINS.map((skin) => {
              const unlocked = profile.unlockedElfSkins.includes(skin.id);
              const equipped = profile.equippedElfSkin === skin.id;
              const canBuy = profile.chocolateCoins >= skin.costCoins;
              return (
                <div
                  key={skin.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${
                    equipped ? 'border-emerald-400 bg-emerald-500/15' : 'border-white/10 bg-[#0d1f30]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: skin.color }}
                      />
                      <h5 className="font-display text-sm font-bold text-white">{skin.name}</h5>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-300">{skin.summary}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked && !canBuy}
                    onClick={() => onSelectElfSkin(skin.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold ${
                      equipped
                        ? 'bg-emerald-400 text-slate-950'
                        : unlocked
                        ? 'bg-white/10 text-white'
                        : canBuy
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-white/10 bg-slate-950/60 text-slate-500'
                    }`}
                  >
                    {equipped ? 'Equipada' : unlocked ? 'Equipar' : `${skin.costCoins}🪙`}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
              Disfraces de Enemigos
            </h4>
            {ENEMY_COSMETICS.map((cos) => {
              const unlocked = profile.unlockedEnemyCosmetics.includes(cos.id);
              const enabled = profile.enabledEnemyCosmetics.includes(cos.id);
              const canBuy = profile.chocolateCoins >= cos.costCoins;
              return (
                <div
                  key={cos.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0d1f30] p-3"
                >
                  <div className="min-w-0 flex-1">
                    <h5 className="font-display text-sm font-bold text-white">{cos.name}</h5>
                    <p className="mt-0.5 text-[11px] text-slate-300">{cos.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked && !canBuy}
                    onClick={() => onToggleEnemyCosmetic(cos.id)}
                    className={`shrink-0 rounded-xl px-3 py-2 text-xs font-extrabold ${
                      enabled
                        ? 'bg-emerald-400 text-slate-950'
                        : unlocked
                        ? 'bg-white/10 text-white'
                        : canBuy
                        ? 'bg-amber-400 text-slate-950'
                        : 'border border-white/10 bg-slate-950/60 text-slate-500'
                    }`}
                  >
                    {enabled ? (
                      <span className="flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" /> Activo
                      </span>
                    ) : unlocked ? (
                      'Activar'
                    ) : (
                      `${cos.costCoins}🪙`
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
