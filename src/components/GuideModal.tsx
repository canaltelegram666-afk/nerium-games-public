import React from 'react';
import { BookOpen, CheckCircle2, Lock, Move, ShieldAlert, Sparkles, X } from 'lucide-react';
import { TOWER_DEFS } from '../data/gameData';
import type { TowerId } from '../types/game';
import { TowerBadgeIcon } from './TowerBadgeIcon';

interface Props {
  completedTowers?: TowerId[];
  onOpenTutorial?: (towerId: TowerId) => void;
  onClose: () => void;
}

export const GuideModal: React.FC<Props> = ({
  completedTowers = [],
  onOpenTutorial,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm">
      <div className="w-full max-w-[460px] max-h-[85dvh] overflow-y-auto rounded-3xl border border-cyan-300/25 bg-gradient-to-b from-[#122940] to-[#081623] p-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-300" />
            <h3 className="font-display text-lg font-bold text-white">Manual del Guardián</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-xl bg-white/10 text-slate-200"
            aria-label="Cerrar guía"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5 text-xs text-slate-200">
          {onOpenTutorial && (
            <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-amber-200">
                  Tutoriales de Defensas ({completedTowers.length}/6)
                </span>
                <span className="text-[10px] text-slate-300">Toca una para aprender</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                {TOWER_DEFS.map((t) => {
                  const unlocked = completedTowers.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenTutorial(t.id);
                      }}
                      className={`flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left transition ${
                        unlocked
                          ? 'border-emerald-400/35 bg-emerald-500/15 text-white'
                          : 'border-amber-300/35 bg-slate-950/60 text-amber-200'
                      }`}
                    >
                      <TowerBadgeIcon type={t.id} className="h-6 w-6 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[10px] font-extrabold">{t.shortName}</span>
                        <span className="flex items-center gap-0.5 text-[9px] opacity-85">
                          {unlocked ? (
                            <>
                              <CheckCircle2 className="h-2.5 w-2.5 text-emerald-400" /> Lista
                            </>
                          ) : (
                            <>
                              <Lock className="h-2.5 w-2.5 text-amber-300" /> Tutorial
                            </>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 p-3">
            <div className="flex items-center gap-2 font-extrabold text-rose-300">
              <ShieldAlert className="h-4 w-4" />
              Círculos compactos y zonas rojas
            </div>
            <p className="mt-1 leading-relaxed text-slate-300">
              Al colocar o mover una defensa verás un círculo rojo ajustado únicamente alrededor de la base de cada torre y sobre el camino. Toca una defensa para ver su círculo exacto de ataque.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3">
            <div className="flex items-center gap-2 font-extrabold text-emerald-300">
              <Move className="h-4 w-4" />
              Mueve tus defensas libremente
            </div>
            <p className="mt-1 leading-relaxed text-slate-300">
              Mantén pulsada cualquier defensa y arrástrala con el dedo o ratón a una nueva posición verde sin perder mejoras ni tener que venderla.
            </p>
          </div>

          <div className="rounded-2xl border border-purple-400/25 bg-purple-500/10 p-3">
            <div className="flex items-center gap-2 font-extrabold text-purple-300">
              <Sparkles className="h-4 w-4" />
              Zorros sigilosos y Sinergias
            </div>
            <p className="mt-1 leading-relaxed text-slate-300">
              Todas las defensas detectan zorros ocultos cuando se acercan (85% de su alcance). Las Luces LED y la Galleta Fantasma los revelan a distancia completa. Junta parejas (Elfo+Perro, Muñeco+Trampa, Campana+LED) para activar combos.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 h-11 w-full rounded-xl bg-cyan-400 text-xs font-extrabold text-slate-950"
        >
          ¡Entendido!
        </button>
      </div>
    </div>
  );
};
