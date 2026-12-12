import React, { useState } from 'react';
import { Calendar, Flame, GraduationCap, Infinity as InfinityIcon, Lock, Play, Star, Trophy } from 'lucide-react';
import {
  getDailyGrinchChallenge,
  getEventUnlockStatus,
  TOWER_DEFS,
  WEEKLY_EVENTS,
  WORLDS,
} from '../data/gameData';
import type { BattleConfig, PlayerProfile, TowerId } from '../types/game';

interface Props {
  profile: PlayerProfile;
  onStartBattle: (config: BattleConfig) => void;
  onClaimWorldChest: (chestKey: string, starsReq: number) => void;
  onOpenTutorial: (towerId: TowerId) => void;
}

export const PlayHubView: React.FC<Props> = ({
  profile,
  onStartBattle,
  onClaimWorldChest,
  onOpenTutorial,
}) => {
  const [subTab, setSubTab] = useState<'campaign' | 'daily' | 'events' | 'infinite'>('campaign');
  const [selectedWorldIdx, setSelectedWorldIdx] = useState(
    Math.min(4, Math.floor((profile.highestCampaignLevel - 1) / 10))
  );

  const world = WORLDS[selectedWorldIdx];
  const [startLv, endLv] = world.levelsRange;
  const totalStars = Object.values(profile.levelStars).reduce((a, b) => a + b, 0);
  const dailyGrinch = getDailyGrinchChallenge();
  const dailyDone = profile.dailyGrinchCompletedDate === dailyGrinch.utcDateKey;

  const startCampaignLevel = (lv: number) => {
    const wIdx = Math.min(4, Math.floor((lv - 1) / 10));
    const w = WORLDS[wIdx];
    onStartBattle({
      mode: 'campaign',
      campaignLevel: lv,
      worldIndex: wIdx,
      title: `${w.name} · Nv. ${lv}`,
      subtitle: w.subtitle,
      startCoins: 240 + Math.min(120, lv * 4),
      totalWaves: 8,
      speedMult: 1 + (lv - 1) * 0.015,
      enemyHpMult: 1 + (lv - 1) * 0.05,
      bossWaves: lv % 5 === 0 ? [4, 8] : [8],
    });
  };

  return (
    <div className="space-y-3 pb-4">
      {/* Sub-tabs */}
      <div className="grid grid-cols-4 gap-1 rounded-2xl border border-white/10 bg-[#0b1b2b] p-1">
        {[
          { id: 'campaign', label: 'Campaña' },
          { id: 'daily', label: 'Diario' },
          { id: 'events', label: 'Eventos' },
          { id: 'infinite', label: 'Infinito' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as typeof subTab)}
            className={`h-9 rounded-xl text-xs font-extrabold transition ${
              subTab === t.id
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'campaign' && (
        <div className="space-y-3">
          {profile.tutorialCompletedTowers.length < TOWER_DEFS.length && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/12 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <GraduationCap className="h-5 w-5 shrink-0 text-amber-300" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-amber-200">
                    Academia de Defensas ({profile.tutorialCompletedTowers.length}/{TOWER_DEFS.length})
                  </p>
                  <p className="text-[11px] text-slate-300 truncate">
                    Completa el tutorial de cada defensa para desbloquearla (+25 XP c/u).
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next =
                    TOWER_DEFS.find((d) => !profile.tutorialCompletedTowers.includes(d.id))?.id ||
                    'elf';
                  onOpenTutorial(next);
                }}
                className="shrink-0 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow whitespace-nowrap"
              >
                Hacer tutorial
              </button>
            </div>
          )}

          {/* Quick Continue CTA */}
          <div className="relative overflow-hidden rounded-2xl border border-emerald-400/30 bg-gradient-to-r from-[#0f342c] via-[#102b3b] to-[#0c1d2e] p-4 shadow-lg">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-emerald-300">
                  Campaña Navideña · {totalStars} ★ conseguidas
                </p>
                <h2 className="font-display mt-0.5 text-lg font-bold text-white truncate">
                  Nivel {profile.highestCampaignLevel} · {WORLDS[Math.min(4, Math.floor((profile.highestCampaignLevel - 1) / 10))].name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  50 niveles · Arrastra defensas y combina sinergias
                </p>
              </div>
              <button
                type="button"
                onClick={() => startCampaignLevel(profile.highestCampaignLevel)}
                className="flex h-12 shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-lime-400 px-4 text-xs font-extrabold text-slate-950 shadow-lg active:scale-[0.97]"
              >
                <Play className="h-4 w-4 fill-slate-950" />
                Jugar
              </button>
            </div>
          </div>

          {/* World Selector Strip */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {WORLDS.map((w, idx) => {
              const unlocked = profile.highestCampaignLevel >= w.levelsRange[0];
              const active = selectedWorldIdx === idx;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedWorldIdx(idx)}
                  className={`shrink-0 rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-white/10 bg-[#0d1f30] text-slate-300'
                  } ${!unlocked ? 'opacity-65' : ''}`}
                >
                  <div className="flex items-center gap-1.5 text-xs font-extrabold">
                    {!unlocked && <Lock className="h-3 w-3 text-slate-400" />}
                    <span>Mundo {w.id}</span>
                  </div>
                  <div className="text-[10px] text-slate-300 truncate max-w-[110px]">{w.name}</div>
                </button>
              );
            })}
          </div>

          {/* Selected World Levels Grid */}
          <div className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-display text-base font-bold text-white">{world.name}</h3>
                <p className="text-[11px] text-slate-400">{world.subtitle}</p>
              </div>
              <span className="text-xs font-bold text-amber-300 tabular-nums">
                Nv. {startLv}–{endLv}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }, (_, idx) => {
                const lv = startLv + idx;
                const unlocked = lv <= profile.highestCampaignLevel;
                const stars = profile.levelStars[lv] || 0;
                const isNext = lv === profile.highestCampaignLevel;
                return (
                  <button
                    key={lv}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => startCampaignLevel(lv)}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition active:scale-[0.96] ${
                      isNext
                        ? 'border-emerald-400 bg-emerald-500/20 text-white ring-1 ring-emerald-400/50'
                        : unlocked
                        ? 'border-white/15 bg-slate-900/70 text-white hover:border-amber-400/50'
                        : 'border-white/5 bg-slate-950/50 text-slate-500'
                    }`}
                  >
                    <span className="text-sm font-extrabold tabular-nums">
                      {unlocked ? lv : '🔒'}
                    </span>
                    <div className="mt-1 flex gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-2.5 w-2.5 ${
                            stars >= s ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Star Milestones */}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              {[
                { key: 'stars_15', req: 15, reward: '+200🪙 · +120 XP' },
                { key: 'stars_25', req: 25, reward: '+350🪙 · +1 Regalo' },
              ].map((chest) => {
                const claimed = profile.claimedWorldChests.includes(chest.key);
                const ready = totalStars >= chest.req && !claimed;
                return (
                  <button
                    key={chest.key}
                    type="button"
                    disabled={!ready}
                    onClick={() => onClaimWorldChest(chest.key, chest.req)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      ready
                        ? 'border-amber-400 bg-amber-500/20 text-white'
                        : claimed
                        ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                        : 'border-white/10 bg-slate-950/50 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span>Cofre {chest.req} ★</span>
                      <span>{claimed ? '✅' : ready ? '🎁' : `${totalStars}/${chest.req}`}</span>
                    </div>
                    <div className="mt-0.5 text-[10px]">{chest.reward}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {subTab === 'daily' && (
        <div className="rounded-2xl border border-lime-400/25 bg-gradient-to-b from-[#17281a] to-[#0c1914] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-lime-500/20 text-lime-300">
                <Flame className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-white">
                  Desafío Diario del Grinch
                </h3>
                <p className="text-[11px] text-lime-200/80">{dailyGrinch.displayDate}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-300">
              {dailyDone ? 'Completado ✅' : '+220🪙'}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-slate-950/50 p-3 text-xs text-slate-200">
            <p className="font-bold text-white">{dailyGrinch.worldName}</p>
            <p className="mt-1 text-slate-300">{dailyGrinch.twistLabel}</p>
          </div>

          <button
            type="button"
            onClick={() =>
              onStartBattle({
                mode: 'daily_grinch',
                campaignLevel: 8,
                worldIndex: dailyGrinch.worldIndex,
                title: `Desafío Diario (${dailyGrinch.displayDate})`,
                subtitle: dailyGrinch.worldName,
                startCoins: dailyGrinch.startCoins,
                totalWaves: 8,
                speedMult: dailyGrinch.speedMult,
                enemyHpMult: dailyGrinch.enemyHpMult,
                bossWaves: dailyGrinch.bossWaves,
              })
            }
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-lime-400 to-emerald-400 text-sm font-extrabold text-slate-950 shadow-lg"
          >
            <Play className="h-4 w-4 fill-slate-950" />
            {dailyDone ? 'Volver a jugar Desafío' : 'Aceptar Desafío Diario'}
          </button>
        </div>
      )}

      {subTab === 'events' && (
        <div className="space-y-2.5">
          {WEEKLY_EVENTS.map((ev) => {
            const st = getEventUnlockStatus(ev.unlockDayUtc);
            return (
              <div
                key={ev.id}
                className="rounded-2xl border border-white/10 bg-[#0d1f30] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{ev.week}</span>
                      <span>·</span>
                      <span>{st.unlockDateLabel}</span>
                    </div>
                    <h4 className="font-display mt-0.5 text-base font-bold text-white">
                      {ev.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-300">{ev.description}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!st.unlocked}
                    onClick={() =>
                      onStartBattle({
                        mode: 'event',
                        campaignLevel: 10,
                        worldIndex: ev.weekNumber - 1,
                        eventId: ev.id,
                        title: ev.title,
                        subtitle: ev.week,
                        startCoins: 290,
                        totalWaves: 8,
                        speedMult: 1.15,
                        enemyHpMult: 1.15,
                        bossWaves: ev.id === 'event_grinch' ? [3, 6, 8] : [8],
                      })
                    }
                    className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-extrabold ${
                      st.unlocked
                        ? 'bg-cyan-400 text-slate-950'
                        : 'border border-white/10 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    {st.unlocked ? 'Jugar' : st.countdownLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {subTab === 'infinite' && (
        <div className="rounded-2xl border border-purple-400/25 bg-gradient-to-b from-[#1d1735] to-[#0d1424] p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-purple-500/20 text-purple-300">
              <InfinityIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Modo Infinito</h3>
              <p className="text-xs text-purple-200/80">
                Oleadas sin fin para romper el récord del Salón de Guardianes.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onStartBattle({
                mode: 'infinite',
                campaignLevel: Math.max(5, profile.highestCampaignLevel),
                worldIndex: 0,
                title: 'Modo Infinito · Bosque Encantado',
                subtitle: 'Supervivencia sin límite de oleadas',
                startCoins: 300,
                totalWaves: 999,
                speedMult: 1.08,
                enemyHpMult: 1.08,
                bossWaves: [5, 10, 15, 20, 25, 30],
              })
            }
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-400 to-pink-400 text-sm font-extrabold text-slate-950 shadow-lg"
          >
            <Trophy className="h-4 w-4" />
            Entrar al Modo Infinito
          </button>
        </div>
      )}
    </div>
  );
};
