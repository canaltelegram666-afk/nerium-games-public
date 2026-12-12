import React, { useEffect, useState } from 'react';
import { Swords, Sparkles, X } from 'lucide-react';
import { soundFx } from '../services/sound';

interface Props {
  onClose: (result: { won: boolean; coinsEarned: number; xpEarned: number }) => void;
}

interface TargetCrate {
  id: number;
  lane: 0 | 1 | 2;
  y: number; // 0..100
  kind: 'minion' | 'crate' | 'boss';
  hp: number;
}

export const NinjaCounterattackModal: React.FC<Props> = ({ onClose }) => {
  const [timeLeft, setTimeLeft] = useState(14);
  const [score, setScore] = useState(0);
  const [elfLane, setElfLane] = useState<0 | 1 | 2>(1);
  const [targets, setTargets] = useState<TargetCrate[]>([
    { id: 1, lane: 0, y: 15, kind: 'minion', hp: 1 },
    { id: 2, lane: 2, y: 35, kind: 'crate', hp: 1 },
    { id: 3, lane: 1, y: 55, kind: 'minion', hp: 1 },
  ]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [finished]);

  useEffect(() => {
    if (finished) return;
    const loop = setInterval(() => {
      setTargets((prev) => {
        const moved = prev
          .map((t) => ({ ...t, y: t.y + 4.5 }))
          .filter((t) => t.y < 95);
        if (moved.length < 4 && Math.random() < 0.45) {
          const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
          const isBoss = Math.random() < 0.16;
          moved.push({
            id: Date.now() + Math.random(),
            lane,
            y: 4,
            kind: isBoss ? 'boss' : Math.random() < 0.5 ? 'minion' : 'crate',
            hp: isBoss ? 2 : 1,
          });
        }
        return moved;
      });
    }, 130);
    return () => clearInterval(loop);
  }, [finished]);

  const strikeLane = (lane: 0 | 1 | 2) => {
    if (finished) return;
    setElfLane(lane);
    soundFx.playShoot('elf');
    setTargets((prev) => {
      const idx = prev.findIndex((t) => t.lane === lane);
      if (idx === -1) return prev;
      const hit = prev[idx];
      if (hit.hp <= 1) {
        const pts = hit.kind === 'boss' ? 40 : hit.kind === 'crate' ? 20 : 15;
        setScore((s) => s + pts);
        soundFx.playCoin();
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((t, i) => (i === idx ? { ...t, hp: t.hp - 1 } : t));
    });
  };

  const won = score >= 120;
  const coinsEarned = Math.max(35, Math.round(score * 0.75));
  const xpEarned = Math.max(25, Math.round(score * 0.45));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm">
      <div className="w-full max-w-[440px] overflow-hidden rounded-3xl border border-emerald-400/30 bg-gradient-to-b from-[#0f2922] to-[#08151d] p-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-500/20 text-emerald-300">
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-white">Contraataque Ninja</h3>
              <p className="text-[11px] text-emerald-200/80">Toca un carril para lanzar shurikens</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onClose({ won, coinsEarned, xpEarned })}
            className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-slate-300 hover:bg-white/15"
            aria-label="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs font-bold">
          <span className="text-amber-300 tabular-nums">Botín: {score} pts (Meta: 120)</span>
          <span className="text-cyan-300 tabular-nums">Tiempo: {timeLeft}s</span>
        </div>

        {!finished ? (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[0, 1, 2].map((laneIdx) => {
              const lane = laneIdx as 0 | 1 | 2;
              const laneTargets = targets.filter((t) => t.lane === lane);
              return (
                <button
                  key={lane}
                  type="button"
                  onClick={() => strikeLane(lane)}
                  className={`relative h-64 overflow-hidden rounded-2xl border transition active:scale-[0.98] ${
                    elfLane === lane
                      ? 'border-emerald-400 bg-emerald-950/50'
                      : 'border-white/10 bg-slate-900/60'
                  }`}
                >
                  {laneTargets.map((t) => (
                    <div
                      key={t.id}
                      style={{ top: `${t.y}%` }}
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl transition-all duration-100"
                    >
                      {t.kind === 'boss' ? '👹' : t.kind === 'crate' ? '🎁' : '🦊'}
                    </div>
                  ))}

                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-center">
                    <div className="text-2xl">{elfLane === lane ? '🥷' : '✨'}</div>
                    <span className="mt-1 block text-[10px] font-bold text-emerald-200">
                      Carril {lane + 1}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-center">
            <div className="mx-auto mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h4 className="font-display text-lg font-bold text-white">
              {won ? '¡Incursión Exitosa!' : '¡Buen intento Ninja!'}
            </h4>
            <p className="mt-1 text-xs text-slate-300">
              Has conseguido {score} puntos de botín en la base del Grinch.
            </p>
            <div className="mt-3 flex items-center justify-center gap-4 text-sm font-bold">
              <span className="text-amber-300">+{coinsEarned} Monedas</span>
              <span className="text-cyan-300">+{xpEarned} XP</span>
            </div>
            <button
              type="button"
              onClick={() => onClose({ won, coinsEarned, xpEarned })}
              className="mt-4 w-full rounded-xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 shadow-lg hover:bg-emerald-400"
            >
              Volver a la batalla
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
