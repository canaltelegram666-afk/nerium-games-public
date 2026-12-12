import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Crosshair,
  Lock,
  MapPin,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { TOWER_DEFS, TOWER_TUTORIALS } from '../data/gameData';
import { soundFx } from '../services/sound';
import type { TowerId } from '../types/game';
import { TowerBadgeIcon } from './TowerBadgeIcon';

interface Props {
  initialTowerId: TowerId;
  completedTowers: TowerId[];
  onCompleteTutorial: (towerId: TowerId) => void;
  onUseDefense?: (towerId: TowerId) => void;
  onClose: () => void;
}

export const DefenseTutorialModal: React.FC<Props> = ({
  initialTowerId,
  completedTowers,
  onCompleteTutorial,
  onUseDefense,
  onClose,
}) => {
  const [currentId, setCurrentId] = useState<TowerId>(initialTowerId);
  const [wrongIdx, setWrongIdx] = useState<number | null>(null);
  const [justUnlocked, setJustUnlocked] = useState(false);

  useEffect(() => {
    setWrongIdx(null);
    setJustUnlocked(false);
  }, [currentId]);

  const def = TOWER_DEFS.find((d) => d.id === currentId)!;
  const tut = TOWER_TUTORIALS[currentId];
  const isUnlocked = completedTowers.includes(currentId);
  const nextLocked = TOWER_DEFS.find(
    (d) => d.id !== currentId && !completedTowers.includes(d.id)
  );

  const handleSelectOption = (idx: number) => {
    if (isUnlocked) return;
    if (idx === tut.correctOptionIndex) {
      soundFx.playCookie();
      setWrongIdx(null);
      setJustUnlocked(true);
      onCompleteTutorial(currentId);
    } else {
      soundFx.playError();
      setWrongIdx(idx);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm">
      <div className="w-full max-w-[520px] max-h-[90dvh] overflow-y-auto rounded-3xl border border-cyan-300/30 bg-gradient-to-b from-[#132c44] to-[#081623] p-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-300">
              Academia de Defensas · {completedTowers.length}/{TOWER_DEFS.length} desbloqueadas
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold text-white">
              Tutorial: {def.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20"
            aria-label="Cerrar tutorial"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 6 Defense Tabs Selector */}
        <div className="mt-2.5 grid grid-cols-6 gap-1">
          {TOWER_DEFS.map((t) => {
            const done = completedTowers.includes(t.id);
            const active = t.id === currentId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setCurrentId(t.id)}
                className={`relative flex flex-col items-center rounded-xl border py-1.5 px-1 transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/20 ring-1 ring-cyan-400/50'
                    : done
                    ? 'border-emerald-400/30 bg-emerald-500/10 hover:border-emerald-300/60'
                    : 'border-white/10 bg-slate-950/60 opacity-80 hover:opacity-100'
                }`}
              >
                <span className="absolute right-1 top-1">
                  {done ? (
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Lock className="h-3 w-3 text-amber-300" />
                  )}
                </span>
                <TowerBadgeIcon type={t.id} className="h-7 w-7" />
                <span className="mt-0.5 max-w-full truncate text-[9px] font-extrabold text-slate-100">
                  {t.shortName}
                </span>
              </button>
            );
          })}
        </div>

        {/* Tower Hero Card */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/55 p-3">
          <TowerBadgeIcon type={currentId} className="h-12 w-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-bold text-white">{def.name}</span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-300 tabular-nums">
                <Coins className="h-3 w-3" />
                {def.cost}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold ${
                  isUnlocked
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-200'
                }`}
              >
                {isUnlocked ? (
                  <>
                    <Unlock className="h-3 w-3" /> Desbloqueada
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" /> Bloqueada
                  </>
                )}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-300">{def.role} · Alcance compacto ({def.range})</p>
          </div>
        </div>

        {/* 3 Tactical Tips */}
        <div className="mt-2.5 space-y-2 text-xs">
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <div>
              <span className="font-extrabold text-emerald-200">Dónde colocarla: </span>
              <span className="text-slate-200">{tut.placementTip}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-2.5">
            <Crosshair className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
            <div>
              <span className="font-extrabold text-cyan-200">Cómo usarla: </span>
              <span className="text-slate-200">{tut.usageTip}</span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-purple-400/20 bg-purple-500/10 p-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-purple-300" />
            <div>
              <span className="font-extrabold text-purple-200">Sinergia clave: </span>
              <span className="text-slate-200">{tut.synergyTip}</span>
            </div>
          </div>
        </div>

        {/* Interactive Unlock Check */}
        <div className="mt-3 rounded-2xl border border-amber-300/25 bg-slate-950/75 p-3">
          {!isUnlocked ? (
            <>
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-amber-300">
                Prueba rápida para desbloquear (+25 XP)
              </p>
              <p className="mt-1 text-xs font-bold text-white">{tut.quizQuestion}</p>
              <div className="mt-2 space-y-1.5">
                {tut.quizOptions.map((opt, idx) => {
                  const isWrong = wrongIdx === idx;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectOption(idx)}
                      className={`w-full rounded-xl border px-3 py-2 text-left text-xs font-bold transition ${
                        isWrong
                          ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                          : 'border-white/15 bg-white/5 text-slate-100 hover:border-cyan-400/60 hover:bg-cyan-500/15'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {wrongIdx !== null && (
                <p className="mt-2 text-[11px] font-bold text-rose-300">
                  Casi… revisa los consejos de arriba e inténtalo de nuevo.
                </p>
              )}
            </>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {justUnlocked
                    ? `¡Tutorial completado! ${def.name} desbloqueada (+25 XP)`
                    : `${def.name} ya está desbloqueada para tus partidas.`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {onUseDefense && (
                  <button
                    type="button"
                    onClick={() => onUseDefense(currentId)}
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-lime-400 px-3 text-xs font-extrabold text-slate-950 shadow whitespace-nowrap"
                  >
                    Colocar {def.shortName}
                  </button>
                )}
                {nextLocked ? (
                  <button
                    type="button"
                    onClick={() => setCurrentId(nextLocked.id)}
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/20 px-3 text-xs font-extrabold text-cyan-200 hover:bg-cyan-500/30 whitespace-nowrap"
                  >
                    <span>Siguiente: {nextLocked.shortName}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-10 flex-1 items-center justify-center rounded-xl bg-amber-400 px-3 text-xs font-extrabold text-slate-950"
                  >
                    ¡Todas listas! Volver
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
