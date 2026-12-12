import React, { useCallback, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Coins,
  FastForward,
  GraduationCap,
  Heart,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Star,
  Swords,
  Trash2,
  TrendingUp,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import {
  ACTIVE_COOKIES,
  MAX_TOWERS_PER_MATCH,
  SKILL_DEFS,
  TOWER_DEFS,
  WORLDS,
} from '../data/gameData';
import type {
  ActiveCookieId,
  BattleConfig,
  PlacedTower,
  PlayerProfile,
  SkillId,
  TowerId,
} from '../types/game';
import { soundFx } from '../services/sound';
import { BattleSnapshot, CanvasBattlefield } from './CanvasBattlefield';
import { DefenseTutorialModal } from './DefenseTutorialModal';
import { NinjaCounterattackModal } from './NinjaCounterattackModal';
import { TowerBadgeIcon } from './TowerBadgeIcon';

interface Props {
  config: BattleConfig;
  profile: PlayerProfile;
  onExit: () => void;
  onOpenGuide: () => void;
  onUpgradeSkill: (skillId: SkillId) => void;
  onCompleteTowerTutorial: (towerId: TowerId) => void;
  onNextLevel?: () => void;
  onCounterattackComplete: (res: { won: boolean; coinsEarned: number; xpEarned: number }) => void;
  onMatchFinished: (result: {
    victory: boolean;
    score: number;
    wave: number;
    livesLeft: number;
    kills: number;
    towersPlaced: number;
  }) => void;
}

const SHORT_SKILL_LABELS: Record<SkillId, string> = {
  speed: 'Vel',
  damage: 'Daño',
  economy: 'Econ',
  magic: 'Mag',
};

export const BattleArena: React.FC<Props> = ({
  config,
  profile,
  onExit,
  onOpenGuide,
  onUpgradeSkill,
  onCompleteTowerTutorial,
  onNextLevel,
  onCounterattackComplete,
  onMatchFinished,
}) => {
  const [paused, setPaused] = useState(false);
  const [speedMult, setSpeedMult] = useState<1 | 2>(1);
  const [zoom, setZoom] = useState<1 | 1.35>(1);
  const [muted, setMuted] = useState(soundFx.muted);
  const [tutorialTowerId, setTutorialTowerId] = useState<TowerId | null>(() =>
    profile.tutorialCompletedTowers.length === 0 ? 'elf' : null
  );

  const [placingTowerType, setPlacingTowerType] = useState<TowerId | null>(null);
  const [selectedTower, setSelectedTower] = useState<PlacedTower | null>(null);

  const [cookieTrigger, setCookieTrigger] = useState<{ id: ActiveCookieId; nonce: number } | null>(null);
  const [cookieCooldowns, setCookieCooldowns] = useState<Record<ActiveCookieId, number>>({
    gingerbread: 0,
    mint: 0,
    chocolate: 0,
    golden: 0,
  });

  const [upgradeTrigger, setUpgradeTrigger] = useState<{ uid: string; nonce: number } | null>(null);
  const [sellTrigger, setSellTrigger] = useState<{ uid: string; nonce: number } | null>(null);
  const [skipPrepTrigger, setSkipPrepTrigger] = useState(0);
  const [showNinjaModal, setShowNinjaModal] = useState(false);
  const [ninjaUsedInWave, setNinjaUsedInWave] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [matchResult, setMatchResult] = useState<{
    victory: boolean;
    score: number;
    wave: number;
    livesLeft: number;
    kills: number;
    towersPlaced: number;
  } | null>(null);

  const [snap, setSnap] = useState<BattleSnapshot>({
    wave: 1,
    totalWaves: config.totalWaves,
    lives: 20,
    maxLives: 20,
    coins: config.startCoins,
    score: 0,
    towersCount: 0,
    enemiesRemaining: 0,
    waveState: 'prep',
    prepSecondsLeft: 5,
    waveBanner: 'Prepara tus defensas · Oleada 1 en 5s',
    killsThisMatch: 0,
    synergiesActiveCount: 0,
  });

  const world = WORLDS[config.worldIndex] || WORLDS[0];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2300);
  }, []);

  const handleToggleMute = () => {
    soundFx.muted = !muted;
    setMuted(!muted);
  };

  const handleUseCookie = (id: ActiveCookieId) => {
    if (cookieCooldowns[id] > 0) {
      showToast(`Recargando (${Math.ceil(cookieCooldowns[id])}s)`);
      return;
    }
    const def = ACTIVE_COOKIES.find((c) => c.id === id)!;
    const turboMult = profile.equippedLegendaryId === 'cookie_turbo_sleigh' ? 0.8 : 1;
    setCookieTrigger({ id, nonce: Date.now() });
    setCookieCooldowns((prev) => ({ ...prev, [id]: Math.round(def.cooldownSec * turboMult) }));
  };

  const effectivePaused = paused || !!tutorialTowerId || showNinjaModal;

  React.useEffect(() => {
    if (effectivePaused || matchResult) return;
    const id = window.setInterval(() => {
      setCookieCooldowns((prev) => {
        const next = { ...prev };
        let changed = false;
        (Object.keys(next) as ActiveCookieId[]).forEach((k) => {
          if (next[k] > 0) {
            next[k] = Math.max(0, next[k] - 0.5 * speedMult);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    }, 500);
    return () => window.clearInterval(id);
  }, [effectivePaused, speedMult, matchResult]);

  const handleMatchEnd = useCallback(
    (res: {
      victory: boolean;
      score: number;
      wave: number;
      livesLeft: number;
      kills: number;
      towersPlaced: number;
    }) => {
      setMatchResult(res);
      onMatchFinished(res);
    },
    [onMatchFinished]
  );

  const selectedDef = selectedTower
    ? TOWER_DEFS.find((d) => d.id === selectedTower.type) || null
    : null;
  const upgradeCost =
    selectedTower && selectedDef && selectedTower.level < 3
      ? Math.round(selectedDef.cost * (selectedTower.level === 1 ? 0.85 : 1.35))
      : null;
  const sellRefund = selectedTower ? Math.round(selectedTower.totalSpent * 0.7) : 0;
  const ninjaReady = snap.wave >= 5 && ninjaUsedInWave < snap.wave && !matchResult;

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden select-none bg-[#06101b]">
      {/* Full-Bleed Battlefield Canvas */}
      <div className="absolute inset-0 h-full w-full">
        <CanvasBattlefield
          config={config}
          profile={profile}
          paused={effectivePaused}
          speedMult={speedMult}
          zoom={zoom}
          placingTowerType={placingTowerType}
          selectedTowerUid={selectedTower?.uid || null}
          activeCookieTrigger={cookieTrigger}
          upgradeTrigger={upgradeTrigger}
          sellTrigger={sellTrigger}
          skipPrepTrigger={skipPrepTrigger}
          onSelectTower={(t) => {
            setSelectedTower(t);
            if (t) setPlacingTowerType(null);
          }}
          onPlaceComplete={() => setPlacingTowerType(null)}
          onSnapshot={setSnap}
          onMatchEnd={handleMatchEnd}
          onToast={showToast}
        />
      </div>

      {/* Single-Row Floating Top HUD Strip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-1.5 p-2 sm:px-3 sm:pt-2.5">
        {/* Top-Left: Exit + Coins + Score + Towers */}
        <div className="pointer-events-auto flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-slate-950/82 px-2 text-xs font-extrabold text-slate-100 backdrop-blur-md shadow-lg hover:border-cyan-400/50 whitespace-nowrap"
            title={`Salir de ${world.name}`}
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden lg:inline">{world.name}</span>
          </button>

          <span className="flex h-8 items-center gap-1 rounded-xl border border-amber-400/40 bg-slate-950/82 px-2 text-xs font-extrabold text-amber-300 backdrop-blur-md shadow-lg tabular-nums whitespace-nowrap">
            <Coins className="h-3.5 w-3.5 text-amber-400 shrink-0" />
            {snap.coins}
          </span>
          <span className="flex h-8 items-center gap-1 rounded-xl border border-yellow-400/25 bg-slate-950/82 px-2 text-xs font-extrabold text-yellow-200 backdrop-blur-md shadow-lg tabular-nums whitespace-nowrap">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400 shrink-0" />
            {snap.score.toLocaleString('es-ES')}
          </span>
          <span className="hidden xl:flex h-8 items-center gap-1 rounded-xl border border-purple-400/25 bg-slate-950/82 px-2 text-xs font-extrabold text-purple-200 backdrop-blur-md shadow-lg tabular-nums whitespace-nowrap">
            <Shield className="h-3.5 w-3.5 text-purple-300 shrink-0" />
            {snap.towersCount}/{MAX_TOWERS_PER_MATCH}
          </span>
        </div>

        {/* Top-Center: Wave + Lives + Speed/Pause + Sub-banner */}
        <div className="pointer-events-auto flex flex-col items-center gap-1 shrink-0">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-xl border border-cyan-300/25 bg-slate-950/85 px-2 sm:px-2.5 py-1 backdrop-blur-md shadow-lg">
            <span className="text-[11px] font-extrabold text-cyan-200 tabular-nums whitespace-nowrap">
              OL. {snap.wave}/{config.mode === 'infinite' ? '∞' : snap.totalWaves}
            </span>
            <div className="flex w-16 sm:w-24 items-center gap-1">
              <Heart className="h-3.5 w-3.5 shrink-0 fill-rose-500 text-rose-500" />
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-900 ring-1 ring-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400 transition-all duration-200"
                  style={{ width: `${Math.max(0, (snap.lives / snap.maxLives) * 100)}%` }}
                />
              </div>
              <span className="text-[11px] font-extrabold text-white tabular-nums">{snap.lives}</span>
            </div>

            <div className="flex items-center gap-1 border-l border-white/10 pl-1.5">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className={`grid h-6 w-6 place-items-center rounded-lg text-xs font-bold ${
                  paused ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
                aria-label={paused ? 'Reanudar' : 'Pausar'}
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
              </button>
              <button
                type="button"
                onClick={() => setSpeedMult((s) => (s === 1 ? 2 : 1))}
                className={`h-6 rounded-lg px-1.5 text-[11px] font-extrabold tabular-nums ${
                  speedMult === 2
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                x{speedMult}
              </button>
              {snap.waveState === 'prep' && (
                <button
                  type="button"
                  onClick={() => setSkipPrepTrigger((n) => n + 1)}
                  className="grid h-6 w-6 place-items-center rounded-lg bg-emerald-500/30 text-emerald-200 hover:bg-emerald-500/45"
                  title="Adelantar oleada (+12 monedas)"
                >
                  <FastForward className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>

          <span className="pointer-events-none rounded-full border border-cyan-300/20 bg-slate-950/75 px-2.5 py-0.5 text-[10px] font-bold text-slate-200 backdrop-blur-sm shadow whitespace-nowrap">
            {snap.waveBanner}
          </span>
        </div>

        {/* Top-Right: Ninja Counterattack + Zoom/Mute/Guide */}
        <div className="pointer-events-auto flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={!ninjaReady}
            onClick={() => {
              setNinjaUsedInWave(snap.wave);
              setShowNinjaModal(true);
            }}
            className={`flex h-8 items-center gap-1 rounded-xl border px-2 text-[11px] font-extrabold backdrop-blur-md shadow-lg whitespace-nowrap transition ${
              ninjaReady
                ? 'border-emerald-300 bg-gradient-to-r from-emerald-400 to-lime-400 text-slate-950 animate-pulse'
                : 'border-white/10 bg-slate-950/80 text-slate-400'
            }`}
            title={ninjaReady ? 'Abrir Contraataque Ninja' : 'Disponible desde Oleada 5'}
          >
            <Swords className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden md:inline">{ninjaReady ? '¡Ninja!' : 'Ol.5'}</span>
          </button>

          <button
            type="button"
            onClick={() => setZoom((z) => (z === 1 ? 1.35 : 1))}
            className={`grid h-8 w-8 place-items-center rounded-xl border backdrop-blur-md shadow-lg ${
              zoom > 1
                ? 'border-cyan-400 bg-cyan-500 text-slate-950'
                : 'border-white/15 bg-slate-950/82 text-slate-200'
            }`}
            title="Acercar / alejar mapa"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleToggleMute}
            className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-slate-950/82 text-slate-200 backdrop-blur-md shadow-lg"
            title="Sonido"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-300" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              const firstLocked =
                TOWER_DEFS.find((d) => !profile.tutorialCompletedTowers.includes(d.id))?.id ||
                'elf';
              setTutorialTowerId(firstLocked);
            }}
            className="flex h-8 items-center gap-1 rounded-xl border border-cyan-300/30 bg-slate-950/82 px-2 text-[11px] font-extrabold text-cyan-200 backdrop-blur-md shadow-lg hover:border-cyan-300/60 whitespace-nowrap"
            title="Tutorial de Defensas"
          >
            <GraduationCap className="h-3.5 w-3.5 shrink-0" />
            <span className="tabular-nums">{profile.tutorialCompletedTowers.length}/6</span>
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-slate-950/82 text-cyan-200 backdrop-blur-md shadow-lg"
            title="Guía rápida"
          >
            <BookOpen className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Placement Mode Floating Chip */}
      {placingTowerType && (
        <div className="pointer-events-auto absolute left-1/2 top-16 z-20 -translate-x-1/2 flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-slate-950/90 px-3 py-1 text-xs font-bold text-emerald-200 shadow-xl backdrop-blur-md whitespace-nowrap">
          <span>Toca zona verde para colocar</span>
          <button
            type="button"
            onClick={() => setPlacingTowerType(null)}
            className="rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] text-white hover:bg-white/25"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="pointer-events-none absolute left-1/2 top-24 z-30 -translate-x-1/2">
          <div className="rounded-xl border border-amber-300/45 bg-slate-950/90 px-3 py-1.5 text-xs font-bold text-amber-200 shadow-lg whitespace-nowrap">
            {toast}
          </div>
        </div>
      )}

      {/* Bottom Bar: Left Group on Left (centered internally) & Right Group on Right (centered internally) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-end justify-between gap-2 p-2 sm:px-3 sm:pb-2.5">
        {/* Left Group: Centered XP Upgrades Strip + 4 Active Cookies */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5 max-w-full">
          {/* Tiny Live XP Upgrades Strip */}
          <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-cyan-300/20 bg-slate-950/85 px-2 py-1 backdrop-blur-md shadow-lg">
            <span className="flex items-center gap-0.5 pr-1 text-[10px] font-extrabold text-cyan-300 tabular-nums whitespace-nowrap">
              <Zap className="h-3 w-3 shrink-0" />
              {profile.xp}
            </span>
            {SKILL_DEFS.map((sk) => {
              const rank = profile.skillRanks[sk.id] || 0;
              const cost = rank < 3 ? sk.costs[rank] : null;
              const canBuy = cost !== null && profile.xp >= cost;
              return (
                <button
                  key={sk.id}
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onUpgradeSkill(sk.id)}
                  title={`${sk.name}: ${sk.perRankLabel}`}
                  className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums transition whitespace-nowrap ${
                    cost === null
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : canBuy
                      ? 'bg-cyan-400 text-slate-950 shadow hover:brightness-110'
                      : 'bg-white/5 text-slate-400'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: canBuy ? '#0f172a' : sk.color }}
                  />
                  <span>{SHORT_SKILL_LABELS[sk.id]}</span>
                  <span className="opacity-85">
                    {cost === null ? '★' : `${rank}/3`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4 Compact Square Active Cookies */}
          <div className="flex items-center justify-center gap-1.5">
            {ACTIVE_COOKIES.map((cookie) => {
              const cd = Math.ceil(cookieCooldowns[cookie.id]);
              return (
                <button
                  key={cookie.id}
                  type="button"
                  disabled={cd > 0}
                  onClick={() => handleUseCookie(cookie.id)}
                  title={`${cookie.name}: ${cookie.shortDesc}`}
                  className="group relative flex h-11 w-11 xl:h-12 xl:w-auto xl:px-1.5 items-center gap-1.5 rounded-xl border bg-slate-950/88 p-1 text-left backdrop-blur-md shadow-lg transition active:scale-95 disabled:opacity-55"
                  style={{
                    borderColor: cd > 0 ? 'rgba(255,255,255,0.14)' : cookie.borderColor,
                  }}
                >
                  <img
                    src={cookie.imagePath}
                    alt={cookie.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-9 shrink-0 rounded-lg object-cover"
                  />
                  <div className="hidden xl:block leading-tight pr-1">
                    <span className="block text-[10px] font-extrabold text-white whitespace-nowrap">
                      {cookie.shortName}
                    </span>
                    <span className="block text-[9px] font-bold text-amber-300 tabular-nums">
                      {cd > 0 ? `${cd}s` : 'Lista'}
                    </span>
                  </div>
                  {cd > 0 && (
                    <span className="xl:hidden absolute inset-0 grid place-items-center rounded-xl bg-slate-950/75 text-[10px] font-extrabold text-amber-300 tabular-nums">
                      {cd}s
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Group: Centered 6 Defenses Dock + Contextual Upgrade Bar Directly Below */}
        <div className="pointer-events-auto flex flex-col items-center gap-1.5">
          <div className="grid grid-cols-6 gap-1 sm:gap-1.5 pt-2">
            {TOWER_DEFS.map((t) => {
              const unlocked = profile.tutorialCompletedTowers.includes(t.id);
              const active = unlocked && placingTowerType === t.id;
              const affordable = snap.coins >= t.cost;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    if (!unlocked) {
                      setPlacingTowerType(null);
                      setTutorialTowerId(t.id);
                      return;
                    }
                    setPlacingTowerType(active ? null : t.id);
                  }}
                  className={`relative flex h-11 w-10 sm:h-12 sm:w-11 lg:h-14 lg:w-13 flex-col items-center justify-end rounded-xl border pb-1 pt-1.5 backdrop-blur-md shadow-xl transition active:scale-95 ${
                    !unlocked
                      ? 'border-amber-400/45 bg-slate-950/85 hover:border-amber-300'
                      : active
                      ? 'border-emerald-300 bg-emerald-500/30 ring-2 ring-emerald-300/70 -translate-y-1'
                      : affordable
                      ? 'border-slate-400/35 bg-slate-950/85 hover:border-amber-300/75 hover:-translate-y-0.5'
                      : 'border-white/10 bg-slate-950/65 opacity-50'
                  }`}
                  title={
                    unlocked
                      ? `${t.name} (${t.cost} monedas) · ${t.role}`
                      : `${t.name} bloqueada · Toca para hacer su tutorial y desbloquear`
                  }
                >
                  <span
                    className={`absolute -top-2 left-1/2 -translate-x-1/2 rounded-md border px-1.5 py-[1px] text-[9px] font-black leading-tight shadow tabular-nums ${
                      !unlocked
                        ? 'border-amber-300/60 bg-amber-500/20 text-amber-200'
                        : affordable
                        ? 'border-amber-300/60 bg-slate-900 text-amber-300'
                        : 'border-slate-600 bg-slate-900 text-slate-400'
                    }`}
                  >
                    {!unlocked ? <Lock className="inline h-2.5 w-2.5" /> : t.cost}
                  </span>

                  <TowerBadgeIcon
                    type={t.id}
                    className={`h-6 w-6 sm:h-7 sm:w-7 lg:h-8 lg:w-8 drop-shadow ${
                      !unlocked ? 'opacity-45 grayscale-[35%]' : ''
                    }`}
                  />
                  {!unlocked && (
                    <span className="pointer-events-none absolute inset-x-0 top-3.5 grid place-items-center">
                      <span className="rounded-full bg-slate-950/90 p-0.5 text-amber-300 ring-1 ring-amber-300/50">
                        <Lock className="h-3 w-3" />
                      </span>
                    </span>
                  )}
                  <span className="mt-0.5 max-w-full truncate px-0.5 text-[8px] font-extrabold leading-none text-slate-100">
                    {unlocked ? t.shortName : 'Tutorial'}
                  </span>
                </button>
              );
            })}
          </div>

          {selectedTower && selectedDef && (
            <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-amber-300/35 bg-slate-950/92 px-2.5 py-1 shadow-xl backdrop-blur-md">
              <div className="flex items-center gap-1.5 min-w-0">
                <TowerBadgeIcon type={selectedTower.type} className="h-6 w-6 shrink-0" />
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1 text-[11px] font-extrabold text-white whitespace-nowrap">
                    <span>{selectedDef.shortName}</span>
                    <span className="text-amber-300">
                      {'★'.repeat(selectedTower.level)}
                      {'☆'.repeat(3 - selectedTower.level)}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-300 truncate max-w-[130px] sm:max-w-[165px]">
                    {selectedTower.synergyActive
                      ? `Sinergia: ${selectedTower.synergyName}`
                      : 'Arrastra en el mapa para mover'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={upgradeCost === null || snap.coins < upgradeCost}
                  onClick={() => setUpgradeTrigger({ uid: selectedTower.uid, nonce: Date.now() })}
                  className={`flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-extrabold whitespace-nowrap transition ${
                    upgradeCost === null
                      ? 'bg-slate-800 text-slate-400'
                      : snap.coins >= upgradeCost
                      ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow'
                      : 'border border-white/10 bg-slate-900 text-slate-400'
                  }`}
                >
                  <TrendingUp className="h-3 w-3" />
                  {upgradeCost === null ? 'Máx ★' : `${upgradeCost}`}
                </button>

                <button
                  type="button"
                  onClick={() => setSellTrigger({ uid: selectedTower.uid, nonce: Date.now() })}
                  className="flex h-7 items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/20 px-2 text-[11px] font-extrabold text-rose-200 hover:bg-rose-500/35 whitespace-nowrap"
                >
                  <Trash2 className="h-3 w-3" />
                  +{sellRefund}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTower(null)}
                  className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-slate-300 hover:bg-white/20"
                  aria-label="Cerrar inspector"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Interactive Per-Defense Tutorial Modal */}
      {tutorialTowerId && (
        <DefenseTutorialModal
          initialTowerId={tutorialTowerId}
          completedTowers={profile.tutorialCompletedTowers}
          onCompleteTutorial={(id) => {
            onCompleteTowerTutorial(id);
            showToast(`Tutorial completado · +25 XP`);
          }}
          onUseDefense={(id) => {
            setTutorialTowerId(null);
            if (profile.tutorialCompletedTowers.includes(id)) {
              setPlacingTowerType(id);
            }
          }}
          onClose={() => setTutorialTowerId(null)}
        />
      )}

      {/* Ninja Counterattack Modal */}
      {showNinjaModal && (
        <NinjaCounterattackModal
          onClose={(res) => {
            setShowNinjaModal(false);
            onCounterattackComplete(res);
            showToast(`Ninja: +${res.coinsEarned} monedas · +${res.xpEarned} XP`);
          }}
        />
      )}

      {/* Match Result Modal */}
      {matchResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[400px] rounded-3xl border border-amber-400/30 bg-gradient-to-b from-[#132c44] to-[#091826] p-5 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex items-center justify-center gap-1.5">
              {[1, 2, 3].map((s) => {
                const earned =
                  matchResult.victory &&
                  (s === 1 ||
                    (s === 2 && matchResult.livesLeft >= 10) ||
                    (s === 3 && matchResult.livesLeft >= 20));
                return (
                  <Star
                    key={s}
                    className={`h-8 w-8 ${
                      earned ? 'fill-amber-400 text-amber-300' : 'text-slate-700'
                    }`}
                  />
                );
              })}
            </div>
            <h3 className="font-display text-2xl font-bold text-white">
              {matchResult.victory ? '¡Victoria Navideña!' : 'Taller Superado'}
            </h3>
            <p className="mt-1 text-xs text-slate-300">
              {config.title} · Oleada {matchResult.wave}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-slate-950/50 p-3 text-xs">
              <div>
                <div className="text-slate-400">Puntos</div>
                <div className="mt-0.5 font-extrabold text-amber-300 tabular-nums">
                  {matchResult.score.toLocaleString('es-ES')}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Eliminados</div>
                <div className="mt-0.5 font-extrabold text-emerald-300 tabular-nums">
                  {matchResult.kills}
                </div>
              </div>
              <div>
                <div className="text-slate-400">Vidas</div>
                <div className="mt-0.5 font-extrabold text-rose-300 tabular-nums">
                  {matchResult.livesLeft}/20
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              {matchResult.victory && onNextLevel && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="h-11 w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-sm font-extrabold text-slate-950 shadow-lg"
                >
                  Siguiente Nivel
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onExit}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 text-xs font-extrabold text-white"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Menú
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMatchResult(null);
                    onExit();
                  }}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-xs font-extrabold text-slate-950"
                >
                  <RotateCcw className="h-4 w-4" />
                  Continuar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
