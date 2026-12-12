import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ENEMY_DEFS,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MIN_TOWER_SEPARATION,
  PATH_CLEARANCE,
  SYNERGY_DEFS,
  TOWER_DEFS,
  WORLDS,
} from '../data/gameData';
import type {
  ActiveCookieId,
  ActiveEnemy,
  BattleConfig,
  ElfSkinId,
  EnemyId,
  PlacedTower,
  PlayerProfile,
  TowerId,
  Waypoint,
} from '../types/game';
import { soundFx } from '../services/sound';

interface Projectile {
  uid: string;
  x: number;
  y: number;
  targetUid: string;
  speed: number;
  damage: number;
  color: string;
  kind: TowerId | 'ninja' | 'mage' | 'mech';
  splashRadius?: number;
  freezeSec?: number;
  stunSec?: number;
  blindSec?: number;
  isCrit?: boolean;
}

interface VisualPulse {
  uid: string;
  x: number;
  y: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingLabel {
  uid: string;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface DroppedCoin {
  uid: string;
  x: number;
  y: number;
  value: number;
  age: number;
}

interface RudolphSweep {
  active: boolean;
  progress: number;
}

export interface BattleSnapshot {
  wave: number;
  totalWaves: number;
  lives: number;
  maxLives: number;
  coins: number;
  score: number;
  towersCount: number;
  enemiesRemaining: number;
  waveState: 'prep' | 'fighting' | 'victory' | 'defeat';
  prepSecondsLeft: number;
  waveBanner: string;
  killsThisMatch: number;
  synergiesActiveCount: number;
}

interface Props {
  config: BattleConfig;
  profile: PlayerProfile;
  paused: boolean;
  speedMult: 1 | 2;
  zoom: 1 | 1.35;
  placingTowerType: TowerId | null;
  selectedTowerUid: string | null;
  activeCookieTrigger: { id: ActiveCookieId; nonce: number } | null;
  upgradeTrigger: { uid: string; nonce: number } | null;
  sellTrigger: { uid: string; nonce: number } | null;
  skipPrepTrigger: number;
  onSelectTower: (tower: PlacedTower | null) => void;
  onPlaceComplete: () => void;
  onSnapshot: (snap: BattleSnapshot) => void;
  onMatchEnd: (result: {
    victory: boolean;
    score: number;
    wave: number;
    livesLeft: number;
    kills: number;
    towersPlaced: number;
  }) => void;
  onToast: (msg: string) => void;
}

function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - ax, py - ay);
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distanceToPath(x: number, y: number, pts: { x: number; y: number }[]): number {
  let minD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
    if (d < minD) minD = d;
  }
  return minD;
}

export const CanvasBattlefield: React.FC<Props> = ({
  config,
  profile,
  paused,
  speedMult,
  zoom,
  placingTowerType,
  selectedTowerUid,
  activeCookieTrigger,
  upgradeTrigger,
  sellTrigger,
  skipPrepTrigger,
  onSelectTower,
  onPlaceComplete,
  onSnapshot,
  onMatchEnd,
  onToast,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const world = WORLDS[config.worldIndex] || WORLDS[0];

  const pixelWaypoints = useMemo(
    () =>
      world.waypoints.map((w: Waypoint) => ({
        x: w.x * LOGICAL_WIDTH,
        y: w.y * LOGICAL_HEIGHT,
      })),
    [world]
  );

  // Deterministic decorative scenery outside road
  const sceneryProps = useMemo(() => {
    const trees: { x: number; y: number; scale: number; variant: number }[] = [];
    const candies: { x: number; y: number; kind: 'cane' | 'gift' | 'lamp' | 'snowman' }[] = [];
    let seed = (config.worldIndex + 1) * 97 + config.campaignLevel * 13;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const endPt = pixelWaypoints[pixelWaypoints.length - 1];
    for (let i = 0; i < 65; i++) {
      const x = 22 + rand() * (LOGICAL_WIDTH - 44);
      const y = 22 + rand() * (LOGICAL_HEIGHT - 44);
      if (
        distanceToPath(x, y, pixelWaypoints) > 40 &&
        Math.hypot(x - endPt.x, y - endPt.y) > 48
      ) {
        if (trees.length < 18) {
          trees.push({ x, y, scale: 0.78 + rand() * 0.38, variant: i % 3 });
        } else if (candies.length < 12) {
          const kinds: ('cane' | 'gift' | 'lamp' | 'snowman')[] = [
            'cane',
            'gift',
            'lamp',
            'cane',
            'gift',
          ];
          candies.push({
            x,
            y,
            kind: candies.length === 2 ? 'snowman' : kinds[candies.length % kinds.length],
          });
        }
      }
    }
    return { trees, candies };
  }, [config.worldIndex, config.campaignLevel, pixelWaypoints]);

  // Snowflakes
  const snowRef = useRef(
    Array.from({ length: 42 }, (_, i) => ({
      x: (i * 83) % LOGICAL_WIDTH,
      y: (i * 127) % LOGICAL_HEIGHT,
      r: 1.1 + (i % 3) * 0.7,
      vy: 14 + (i % 5) * 4,
      vx: -6 + (i % 4) * 4,
    }))
  );

  const simRef = useRef<{
    wave: number;
    lives: number;
    maxLives: number;
    coins: number;
    score: number;
    kills: number;
    waveState: 'prep' | 'fighting' | 'victory' | 'defeat';
    prepTimer: number;
    spawnQueue: { type: EnemyId; delay: number }[];
    spawnCooldown: number;
    towers: PlacedTower[];
    enemies: ActiveEnemy[];
    projectiles: Projectile[];
    pulses: VisualPulse[];
    labels: FloatingLabel[];
    droppedCoins: DroppedCoin[];
    cookieTimers: Record<ActiveCookieId, number>;
    cookieCooldowns: Record<ActiveCookieId, number>;
    rudolph: RudolphSweep;
    blizzardTimer: number;
    waveBanner: string;
    ended: boolean;
    uidSeq: number;
    hoverPos: { x: number; y: number } | null;
    dragState: {
      uid: string;
      originX: number;
      originY: number;
      currentX: number;
      currentY: number;
      startedAtX: number;
      startedAtY: number;
      isMoving: boolean;
    } | null;
    panOffset: { x: number; y: number };
  } | null>(null);

  if (!simRef.current) {
    simRef.current = {
      wave: 1,
      lives: 20,
      maxLives: 20,
      coins: config.startCoins,
      score: 0,
      kills: 0,
      waveState: 'prep',
      prepTimer: 5,
      spawnQueue: [],
      spawnCooldown: 0,
      towers: [],
      enemies: [],
      projectiles: [],
      pulses: [],
      labels: [],
      droppedCoins: [],
      cookieTimers: { gingerbread: 0, mint: 0, chocolate: 0, golden: 0 },
      cookieCooldowns: { gingerbread: 0, mint: 0, chocolate: 0, golden: 0 },
      rudolph: { active: false, progress: 0 },
      blizzardTimer: 10,
      waveBanner: 'Prepara tus defensas · Oleada 1 en 5s',
      ended: false,
      uidSeq: 1,
      hoverPos: null,
      dragState: null,
      panOffset: { x: 0, y: 0 },
    };
  }

  const [, setPan] = useState({ x: 0, y: 0 });
  useEffect(() => {
    if (zoom === 1) {
      setPan({ x: 0, y: 0 });
      if (simRef.current) simRef.current.panOffset = { x: 0, y: 0 };
    }
  }, [zoom]);

  const propsRef = useRef({
    config,
    profile,
    paused,
    speedMult,
    zoom,
    placingTowerType,
    selectedTowerUid,
    onSelectTower,
    onPlaceComplete,
    onSnapshot,
    onMatchEnd,
    onToast,
  });
  propsRef.current = {
    config,
    profile,
    paused,
    speedMult,
    zoom,
    placingTowerType,
    selectedTowerUid,
    onSelectTower,
    onPlaceComplete,
    onSnapshot,
    onMatchEnd,
    onToast,
  };

  function recomputeSynergies(towers: PlacedTower[]) {
    for (const t of towers) {
      t.synergyActive = false;
      t.synergyName = undefined;
    }
    for (const syn of SYNERGY_DEFS) {
      const [a, b] = syn.pair;
      for (const t1 of towers) {
        if (t1.type !== a) continue;
        for (const t2 of towers) {
          if (t2.type !== b) continue;
          if (Math.hypot(t1.x - t2.x, t1.y - t2.y) <= 130) {
            t1.synergyActive = true;
            t1.synergyName = syn.name;
            t2.synergyActive = true;
            t2.synergyName = syn.name;
          }
        }
      }
    }
  }

  function isPositionValid(x: number, y: number, ignoreUid?: string): { valid: boolean; reason?: string } {
    if (x < 20 || x > LOGICAL_WIDTH - 20 || y < 20 || y > LOGICAL_HEIGHT - 20) {
      return { valid: false, reason: 'Fuera del mapa' };
    }
    if (distanceToPath(x, y, pixelWaypoints) < PATH_CLEARANCE) {
      return { valid: false, reason: 'No puedes colocar sobre el camino' };
    }
    const sim = simRef.current;
    if (sim) {
      for (const t of sim.towers) {
        if (t.uid === ignoreUid) continue;
        if (Math.hypot(t.x - x, t.y - y) < MIN_TOWER_SEPARATION) {
          return { valid: false, reason: 'Espacio ocupado por otra defensa' };
        }
      }
    }
    return { valid: true };
  }

  function buildWaveQueue(waveNum: number): { type: EnemyId; delay: number }[] {
    const queue: { type: EnemyId; delay: number }[] = [];
    const baseCount = 6 + waveNum * 2 + Math.floor(config.campaignLevel / 4);
    const pool = config.eventId === 'event_mice' ? (['choco_mouse'] as EnemyId[]) : world.enemies;

    for (let i = 0; i < baseCount; i++) {
      const type = pool[(i + waveNum) % pool.length];
      queue.push({ type, delay: Math.max(0.34, 0.88 - waveNum * 0.04) });
    }

    if (config.bossWaves.includes(waveNum) || waveNum === config.totalWaves) {
      const bossType: EnemyId =
        waveNum === config.totalWaves && config.worldIndex >= 4
          ? 'grinch_boss'
          : waveNum === 4
          ? 'lightning_boss'
          : world.boss;
      queue.push({ type: bossType, delay: 1.2 });
    }
    return queue;
  }

  // Handle Active Cookie triggers
  useEffect(() => {
    if (!activeCookieTrigger || !simRef.current) return;
    const sim = simRef.current;
    const { id } = activeCookieTrigger;
    if (sim.cookieCooldowns[id] > 0) {
      propsRef.current.onToast('Esa galleta aún se está recargando.');
      return;
    }

    const magicBonus = (profile.skillRanks.magic || 0) * 4;
    const turboMult = profile.equippedLegendaryId === 'cookie_turbo_sleigh' ? 0.8 : 1;

    soundFx.playCookie();
    if (id === 'gingerbread') {
      sim.cookieTimers.gingerbread = 10 + magicBonus;
      sim.cookieCooldowns.gingerbread = 20 * turboMult;
      sim.waveBanner = '🍪 ¡Galleta de Jengibre! Torres x2 velocidad';
    } else if (id === 'mint') {
      sim.cookieTimers.mint = 6 + magicBonus * 0.4;
      sim.cookieCooldowns.mint = 24 * turboMult;
      for (const e of sim.enemies) e.freezeTimer = Math.max(e.freezeTimer, 5.5);
      sim.pulses.push({
        uid: `p_${sim.uidSeq++}`,
        x: LOGICAL_WIDTH / 2,
        y: LOGICAL_HEIGHT / 2,
        maxRadius: 360,
        color: '#38bdf8',
        life: 0,
        maxLife: 0.6,
      });
      sim.waveBanner = '❄️ ¡Galleta de Menta! Enemigos congelados';
    } else if (id === 'chocolate') {
      sim.cookieTimers.chocolate = 10 + magicBonus;
      sim.cookieCooldowns.chocolate = 26 * turboMult;
      sim.waveBanner = '🍫 ¡Galleta de Chocolate! Daño x2';
    } else if (id === 'golden') {
      sim.cookieTimers.golden = 3;
      sim.cookieCooldowns.golden = 36 * turboMult;
      sim.rudolph = { active: true, progress: 0 };
      const beamDamage =
        (190 + sim.wave * 24) *
        (profile.equippedLegendaryId === 'cookie_reindeer_beam' ? 1.5 : 1);
      for (const e of sim.enemies) {
        e.hp -= beamDamage;
        e.hitFlash = 0.25;
      }
      sim.waveBanner = '⭐ ¡Galleta Dorada! Láser de Rudolph activado';
    }
  }, [activeCookieTrigger]);

  // Handle Upgrade Tower trigger
  useEffect(() => {
    if (!upgradeTrigger || !simRef.current) return;
    const sim = simRef.current;
    const tower = sim.towers.find((t) => t.uid === upgradeTrigger.uid);
    if (!tower) return;
    if (tower.level >= 3) {
      propsRef.current.onToast('Esta defensa ya está al nivel máximo (★★★).');
      return;
    }
    const def = TOWER_DEFS.find((d) => d.id === tower.type)!;
    const upgradeCost = Math.round(def.cost * (tower.level === 1 ? 0.85 : 1.35));
    if (sim.coins < upgradeCost) {
      soundFx.playError();
      propsRef.current.onToast(`Necesitas ${upgradeCost} monedas para mejorar.`);
      return;
    }
    sim.coins -= upgradeCost;
    tower.level += 1;
    tower.totalSpent += upgradeCost;
    soundFx.playPlace();
    sim.pulses.push({
      uid: `p_${sim.uidSeq++}`,
      x: tower.x,
      y: tower.y,
      maxRadius: 40,
      color: '#fbbf24',
      life: 0,
      maxLife: 0.45,
    });
    sim.labels.push({
      uid: `l_${sim.uidSeq++}`,
      x: tower.x,
      y: tower.y - 20,
      text: `★ Nv.${tower.level}`,
      color: '#fde047',
      life: 0,
      maxLife: 0.9,
    });
    propsRef.current.onSelectTower({ ...tower });
  }, [upgradeTrigger]);

  // Handle Sell Tower trigger
  useEffect(() => {
    if (!sellTrigger || !simRef.current) return;
    const sim = simRef.current;
    const idx = sim.towers.findIndex((t) => t.uid === sellTrigger.uid);
    if (idx === -1) return;
    const removed = sim.towers[idx];
    const refund = Math.round(removed.totalSpent * 0.7);
    sim.coins += refund;
    sim.towers.splice(idx, 1);
    recomputeSynergies(sim.towers);
    soundFx.playCoin();
    sim.labels.push({
      uid: `l_${sim.uidSeq++}`,
      x: removed.x,
      y: removed.y - 12,
      text: `+${refund}🪙`,
      color: '#fbbf24',
      life: 0,
      maxLife: 0.85,
    });
    propsRef.current.onSelectTower(null);
  }, [sellTrigger]);

  // Handle Skip Prep trigger
  useEffect(() => {
    if (!skipPrepTrigger || !simRef.current) return;
    const sim = simRef.current;
    if (sim.waveState === 'prep') {
      sim.prepTimer = 0.05;
      sim.coins += 12;
      soundFx.playWave();
    }
  }, [skipPrepTrigger]);

  // Main 60fps simulation & render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let lastUiSync = 0;

    const step = (now: number) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const sim = simRef.current!;
      const { config: cfg, profile: prof, paused: isPaused, speedMult: spd } = propsRef.current;

      const dt = isPaused || sim.ended ? 0 : rawDt * spd;

      for (const f of snowRef.current) {
        f.y += f.vy * rawDt;
        f.x += f.vx * rawDt;
        if (f.y > LOGICAL_HEIGHT) {
          f.y = -4;
          f.x = (f.x + 87) % LOGICAL_WIDTH;
        }
        if (f.x < 0) f.x = LOGICAL_WIDTH;
        if (f.x > LOGICAL_WIDTH) f.x = 0;
      }

      if (dt > 0) {
        (Object.keys(sim.cookieTimers) as ActiveCookieId[]).forEach((k) => {
          if (sim.cookieTimers[k] > 0) sim.cookieTimers[k] = Math.max(0, sim.cookieTimers[k] - dt);
          if (sim.cookieCooldowns[k] > 0)
            sim.cookieCooldowns[k] = Math.max(0, sim.cookieCooldowns[k] - dt);
        });

        if (sim.rudolph.active) {
          sim.rudolph.progress += dt * 0.9;
          if (sim.rudolph.progress >= 1) sim.rudolph.active = false;
        }

        if (cfg.eventId === 'event_blizzard' && sim.waveState === 'fighting') {
          sim.blizzardTimer -= dt;
          if (sim.blizzardTimer <= 0) {
            sim.blizzardTimer = 11;
            if (sim.towers.length > 0) {
              const targetT = sim.towers[Math.floor(Math.random() * sim.towers.length)];
              targetT.frozenTimer = 4.5;
              sim.waveBanner = '❄️ ¡Ventisca! Toca la defensa helada para liberarla';
            }
          }
        }

        if (sim.waveState === 'prep') {
          sim.prepTimer -= dt;
          sim.waveBanner = `Oleada ${sim.wave}/${cfg.mode === 'infinite' ? '∞' : cfg.totalWaves} en ${Math.max(1, Math.ceil(sim.prepTimer))}s`;
          if (sim.prepTimer <= 0) {
            sim.waveState = 'fighting';
            sim.spawnQueue = buildWaveQueue(sim.wave);
            sim.spawnCooldown = 0.25;
            sim.waveBanner = `⚔️ Oleada ${sim.wave} en curso`;
            soundFx.playWave();
          }
        } else if (sim.waveState === 'fighting') {
          if (sim.spawnQueue.length > 0) {
            sim.spawnCooldown -= dt;
            if (sim.spawnCooldown <= 0) {
              const nextSpawn = sim.spawnQueue.shift()!;
              const def = ENEMY_DEFS[nextSpawn.type];
              const scaleHp =
                (1 + (sim.wave - 1) * 0.22 + (cfg.campaignLevel - 1) * 0.14) * cfg.enemyHpMult;
              const startPt = pixelWaypoints[0];
              sim.enemies.push({
                uid: `e_${sim.uidSeq++}`,
                type: nextSpawn.type,
                x: startPt.x,
                y: startPt.y,
                waypointIndex: 1,
                hp: Math.round(def.hp * scaleHp),
                maxHp: Math.round(def.hp * scaleHp),
                speed: def.speed * cfg.speedMult * (cfg.eventId === 'event_mice' ? 1.55 : 1),
                reward: def.reward,
                radius: def.radius,
                color: def.color,
                isBoss: !!def.isBoss,
                isStealth: !!def.isStealth,
                revealedTimer: 0,
                slowTimer: 0,
                freezeTimer: 0,
                stunTimer: 0,
                blindTimer: 0,
                scareTimer: 0,
                hitFlash: 0,
                distanceWalked: 0,
              });
              sim.spawnCooldown = nextSpawn.delay;
            }
          } else if (sim.enemies.length === 0) {
            const waveBonus = 20 + sim.wave * 5;
            sim.coins += waveBonus;
            sim.score += 120 + sim.wave * 35;

            if (cfg.mode !== 'infinite' && sim.wave >= cfg.totalWaves) {
              sim.waveState = 'victory';
              sim.ended = true;
              sim.waveBanner = '🎉 ¡Taller defendido con éxito!';
              soundFx.playVictory();
              propsRef.current.onMatchEnd({
                victory: true,
                score: sim.score,
                wave: sim.wave,
                livesLeft: sim.lives,
                kills: sim.kills,
                towersPlaced: sim.towers.length,
              });
            } else {
              sim.wave += 1;
              sim.waveState = 'prep';
              sim.prepTimer = 4.5;
              sim.waveBanner = `✅ Oleada superada · Próxima en 5s (+${waveBonus}🪙)`;
            }
          }
        }

        for (let i = sim.enemies.length - 1; i >= 0; i--) {
          const e = sim.enemies[i];
          if (e.revealedTimer > 0) e.revealedTimer = Math.max(0, e.revealedTimer - dt);
          if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
          if (e.freezeTimer > 0) e.freezeTimer = Math.max(0, e.freezeTimer - dt);
          if (e.stunTimer > 0) e.stunTimer = Math.max(0, e.stunTimer - dt);
          if (e.blindTimer > 0) e.blindTimer = Math.max(0, e.blindTimer - dt);
          if (e.scareTimer > 0) e.scareTimer = Math.max(0, e.scareTimer - dt);
          if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

          if (e.hp <= 0) {
            const econMult =
              1 +
              (prof.skillRanks.economy || 0) * 0.2 +
              (prof.equippedLegendaryId === 'cookie_royal_crown' ? 0.12 : 0);
            const isDoubleLoot =
              prof.equippedLegendaryId === 'cookie_pinata' && Math.random() < 0.25;
            const coinVal = Math.round(e.reward * econMult * (isDoubleLoot ? 2 : 1));
            sim.droppedCoins.push({
              uid: `c_${sim.uidSeq++}`,
              x: e.x,
              y: e.y,
              value: coinVal,
              age: 0,
            });
            sim.score += e.isBoss ? 320 : 40 + sim.wave * 4;
            sim.kills += 1;
            sim.pulses.push({
              uid: `p_${sim.uidSeq++}`,
              x: e.x,
              y: e.y,
              maxRadius: e.radius * 2,
              color: e.color,
              life: 0,
              maxLife: 0.35,
            });
            sim.enemies.splice(i, 1);
            continue;
          }

          if (e.freezeTimer > 0 || e.stunTimer > 0) continue;

          const speedFactor = e.scareTimer > 0 ? 0.5 : e.slowTimer > 0 ? 0.62 : 1;
          const targetPt = pixelWaypoints[e.waypointIndex];
          if (!targetPt) {
            sim.enemies.splice(i, 1);
            continue;
          }
          const dx = targetPt.x - e.x;
          const dy = targetPt.y - e.y;
          const dist = Math.hypot(dx, dy);
          const stepDist = e.speed * speedFactor * dt;

          if (dist <= stepDist) {
            e.x = targetPt.x;
            e.y = targetPt.y;
            e.distanceWalked += dist;
            e.waypointIndex += 1;
            if (e.waypointIndex >= pixelWaypoints.length) {
              const dmgLives = e.isBoss ? 5 : 1;
              sim.lives = Math.max(0, sim.lives - dmgLives);
              sim.enemies.splice(i, 1);
              if (sim.lives <= 0 && !sim.ended) {
                sim.waveState = 'defeat';
                sim.ended = true;
                sim.waveBanner = '💔 El taller fue superado';
                soundFx.playDefeat();
                propsRef.current.onMatchEnd({
                  victory: false,
                  score: sim.score,
                  wave: sim.wave,
                  livesLeft: 0,
                  kills: sim.kills,
                  towersPlaced: sim.towers.length,
                });
              }
            }
          } else {
            e.x += (dx / dist) * stepDist;
            e.y += (dy / dist) * stepDist;
            e.distanceWalked += stepDist;
          }
        }

        for (let i = sim.droppedCoins.length - 1; i >= 0; i--) {
          const c = sim.droppedCoins[i];
          c.age += dt;
          if (c.age >= 2.4) {
            sim.coins += c.value;
            sim.labels.push({
              uid: `l_${sim.uidSeq++}`,
              x: c.x,
              y: c.y - 8,
              text: `+${c.value}🪙`,
              color: '#fbbf24',
              life: 0,
              maxLife: 0.75,
            });
            soundFx.playCoin();
            sim.droppedCoins.splice(i, 1);
          }
        }

        const speedSkillMult = 1 + (prof.skillRanks.speed || 0) * 0.1;
        const dmgSkillMult = 1 + (prof.skillRanks.damage || 0) * 0.15;
        const cookieSpeedMult = sim.cookieTimers.gingerbread > 0 ? 2 : 1;
        const cookieDmgMult = sim.cookieTimers.chocolate > 0 ? 2 : 1;
        const legendaryRangeMult = prof.equippedLegendaryId === 'cookie_giant' ? 1.18 : 1;
        const legendaryDmgMult =
          prof.equippedLegendaryId === 'cookie_giant'
            ? 1.15
            : prof.equippedLegendaryId === 'cookie_royal_crown'
            ? 1.12
            : 1;
        const legendarySpeedMult =
          prof.equippedLegendaryId === 'cookie_royal_crown'
            ? 1.12
            : prof.equippedLegendaryId === 'cookie_rainbow'
            ? 1.15
            : 1;
        const ghostEquipped = prof.equippedLegendaryId === 'cookie_ghost';

        for (const t of sim.towers) {
          if (t.frozenTimer > 0) {
            t.frozenTimer = Math.max(0, t.frozenTimer - dt);
            continue;
          }
          if (t.recoil > 0) t.recoil = Math.max(0, t.recoil - dt * 6);
          if (t.cooldown > 0) t.cooldown -= dt;

          const def = TOWER_DEFS.find((d) => d.id === t.type)!;
          const levelMult = 1 + (t.level - 1) * 0.38;
          const range = def.range * (1 + (t.level - 1) * 0.05) * legendaryRangeMult;

          let skinRate = 1;
          let skinDmg = 1;
          if (t.type === 'elf') {
            if (prof.equippedElfSkin === 'ninja') {
              skinRate = 1.5;
              skinDmg = 0.8;
            } else if (prof.equippedElfSkin === 'mage') {
              skinRate = 0.92;
              skinDmg = 1.18;
            } else if (prof.equippedElfSkin === 'mech') {
              skinRate = 1.25;
              skinDmg = 1.22;
            }
          }
          const jingleBonus =
            prof.equippedLegendaryId === 'cookie_jingle' && (t.type === 'led' || t.type === 'dog')
              ? 1.15
              : 1;

          let bestEnemy: ActiveEnemy | null = null;
          let bestWalked = -1;
          for (const e of sim.enemies) {
            const dist = Math.hypot(e.x - t.x, e.y - t.y);
            if (dist > range) continue;
            if (e.isStealth && e.revealedTimer <= 0 && !ghostEquipped && t.type !== 'led') {
              if (dist > range * 0.85) continue;
            }
            if (e.distanceWalked > bestWalked) {
              bestWalked = e.distanceWalked;
              bestEnemy = e;
            }
          }

          if (!bestEnemy) continue;
          t.angle = Math.atan2(bestEnemy.y - t.y, bestEnemy.x - t.x);

          if (t.cooldown <= 0) {
            const fireRate =
              def.fireRate *
              speedSkillMult *
              cookieSpeedMult *
              legendarySpeedMult *
              skinRate *
              jingleBonus;
            t.cooldown = 1 / fireRate;
            t.recoil = 1;
            soundFx.playShoot(t.type);

            const baseDmg =
              def.damage *
              levelMult *
              dmgSkillMult *
              cookieDmgMult *
              legendaryDmgMult *
              skinDmg;

            if (t.type === 'dog') {
              sim.pulses.push({
                uid: `p_${sim.uidSeq++}`,
                x: t.x,
                y: t.y,
                maxRadius: range,
                color: '#f59e0b',
                life: 0,
                maxLife: 0.35,
              });
              for (const e of sim.enemies) {
                if (Math.hypot(e.x - t.x, e.y - t.y) <= range) {
                  e.hp -= baseDmg;
                  e.scareTimer = Math.max(e.scareTimer, t.synergyActive ? 2.4 : 1.5);
                  e.hitFlash = 0.14;
                }
              }
            } else if (t.type === 'bell') {
              sim.pulses.push({
                uid: `p_${sim.uidSeq++}`,
                x: t.x,
                y: t.y,
                maxRadius: range,
                color: '#fbbf24',
                life: 0,
                maxLife: 0.4,
              });
              for (const e of sim.enemies) {
                if (Math.hypot(e.x - t.x, e.y - t.y) <= range) {
                  const dazzleBonus = e.blindTimer > 0 && t.synergyActive ? 1.4 : 1;
                  e.hp -= baseDmg * dazzleBonus;
                  e.stunTimer = Math.max(e.stunTimer, e.blindTimer > 0 && t.synergyActive ? 2.5 : 1.0);
                  e.hitFlash = 0.15;
                }
              }
            } else {
              const critBonus = t.type === 'elf' && t.synergyActive && bestEnemy.scareTimer > 0 ? 1.35 : 1;
              const glacialExec =
                t.type === 'trap' && t.synergyActive && bestEnemy.freezeTimer > 0
                  ? bestEnemy.isBoss
                    ? 4
                    : 99
                  : 1;
              sim.projectiles.push({
                uid: `pr_${sim.uidSeq++}`,
                x: t.x,
                y: t.y,
                targetUid: bestEnemy.uid,
                speed: t.type === 'elf' && prof.equippedElfSkin === 'mech' ? 540 : 350,
                damage: baseDmg * critBonus * glacialExec,
                color:
                  t.type === 'elf' && prof.equippedElfSkin !== 'classic'
                    ? prof.equippedElfSkin === 'ninja'
                      ? '#fb7185'
                      : prof.equippedElfSkin === 'mage'
                      ? '#c084fc'
                      : '#22d3ee'
                    : def.color,
                kind: t.type === 'elf' && prof.equippedElfSkin !== 'classic' ? prof.equippedElfSkin : t.type,
                splashRadius: t.type === 'elf' && prof.equippedElfSkin === 'mage' ? 46 : undefined,
                freezeSec: t.type === 'snowman' ? 1.8 : undefined,
                blindSec: t.type === 'led' ? 2.2 : undefined,
                isCrit: critBonus > 1 || glacialExec > 1,
              });
            }
          }
        }

        for (let i = sim.projectiles.length - 1; i >= 0; i--) {
          const p = sim.projectiles[i];
          const target = sim.enemies.find((e) => e.uid === p.targetUid);
          if (!target) {
            sim.projectiles.splice(i, 1);
            continue;
          }
          const dx = target.x - p.x;
          const dy = target.y - p.y;
          const dist = Math.hypot(dx, dy);
          const stepDist = p.speed * dt;
          if (dist <= stepDist + target.radius) {
            if (p.splashRadius) {
              for (const e of sim.enemies) {
                if (Math.hypot(e.x - target.x, e.y - target.y) <= p.splashRadius) {
                  e.hp -= p.damage;
                  e.hitFlash = 0.14;
                }
              }
              sim.pulses.push({
                uid: `p_${sim.uidSeq++}`,
                x: target.x,
                y: target.y,
                maxRadius: p.splashRadius,
                color: '#c084fc',
                life: 0,
                maxLife: 0.3,
              });
            } else {
              target.hp -= p.damage;
              target.hitFlash = 0.14;
            }
            if (p.freezeSec) target.freezeTimer = Math.max(target.freezeTimer, p.freezeSec);
            if (p.blindSec) {
              target.blindTimer = Math.max(target.blindTimer, p.blindSec);
              target.revealedTimer = Math.max(target.revealedTimer, 3.0);
            }
            if (p.isCrit) {
              sim.labels.push({
                uid: `l_${sim.uidSeq++}`,
                x: target.x,
                y: target.y - 16,
                text: '¡CRÍTICO!',
                color: '#fde047',
                life: 0,
                maxLife: 0.65,
              });
            }
            sim.projectiles.splice(i, 1);
          } else {
            p.x += (dx / dist) * stepDist;
            p.y += (dy / dist) * stepDist;
          }
        }

        for (let i = sim.pulses.length - 1; i >= 0; i--) {
          sim.pulses[i].life += dt;
          if (sim.pulses[i].life >= sim.pulses[i].maxLife) sim.pulses.splice(i, 1);
        }
        for (let i = sim.labels.length - 1; i >= 0; i--) {
          sim.labels[i].life += dt;
          sim.labels[i].y -= 18 * dt;
          if (sim.labels[i].life >= sim.labels[i].maxLife) sim.labels.splice(i, 1);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const rect = canvas.getBoundingClientRect();
          const cssW = Math.max(320, Math.round(rect.width));
          const cssH = Math.max(240, Math.round(rect.height));
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const targetW = Math.round(cssW * dpr);
          const targetH = Math.round(cssH * dpr);
          if (canvas.width !== targetW || canvas.height !== targetH) {
            canvas.width = targetW;
            canvas.height = targetH;
          }

          ctx.save();
          ctx.scale(dpr, dpr);

          // Full-bleed winter ground fill across entire viewport
          const bgGrad = ctx.createRadialGradient(
            cssW * 0.5,
            cssH * 0.45,
            40,
            cssW * 0.5,
            cssH * 0.5,
            Math.max(cssW, cssH) * 0.75
          );
          bgGrad.addColorStop(0, world.groundAccent);
          bgGrad.addColorStop(1, world.groundColor);
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, cssW, cssH);

          // Uniformly fit 800x450 logical battlefield centered in viewport
          const fitScale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT);
          const offsetX = (cssW - LOGICAL_WIDTH * fitScale) / 2;
          const offsetY = (cssH - LOGICAL_HEIGHT * fitScale) / 2;

          ctx.translate(offsetX, offsetY);
          ctx.scale(fitScale, fitScale);

          if (propsRef.current.zoom > 1) {
            ctx.translate(LOGICAL_WIDTH / 2 + sim.panOffset.x, LOGICAL_HEIGHT / 2 + sim.panOffset.y);
            ctx.scale(propsRef.current.zoom, propsRef.current.zoom);
            ctx.translate(-LOGICAL_WIDTH / 2, -LOGICAL_HEIGHT / 2);
          }

          drawWorld(ctx, sim, now);
          ctx.restore();
        }
      }

      if (now - lastUiSync > 120) {
        lastUiSync = now;
        const uniqueSynergies = new Set(
          sim.towers.filter((t) => t.synergyActive).map((t) => t.synergyName)
        );
        propsRef.current.onSnapshot({
          wave: sim.wave,
          totalWaves: cfg.totalWaves,
          lives: sim.lives,
          maxLives: sim.maxLives,
          coins: sim.coins,
          score: sim.score,
          towersCount: sim.towers.length,
          enemiesRemaining: sim.enemies.length + sim.spawnQueue.length,
          waveState: sim.waveState,
          prepSecondsLeft: Math.max(0, Math.ceil(sim.prepTimer)),
          waveBanner: sim.waveBanner,
          killsThisMatch: sim.kills,
          synergiesActiveCount: uniqueSynergies.size,
        });
      }

      rafId = requestAnimationFrame(step);
    };

    const drawWorld = (
      ctx: CanvasRenderingContext2D,
      sim: NonNullable<typeof simRef.current>,
      now: number
    ) => {
      ctx.fillStyle = 'rgba(226, 244, 255, 0.06)';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(70 + i * 98, 60 + (i % 3) * 140, 82, 32, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Winding horizontal path (extend start visually off-screen left for seamless ultrawide fit)
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pixelWaypoints.forEach((pt, idx) => {
        if (idx === 0) {
          ctx.moveTo(pt.x - 220, pt.y);
          ctx.lineTo(pt.x, pt.y);
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      });
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.42)';
      ctx.lineWidth = 40;
      ctx.stroke();

      ctx.strokeStyle = world.pathBorder;
      ctx.lineWidth = 32;
      ctx.stroke();

      ctx.strokeStyle = world.pathColor;
      ctx.lineWidth = 24;
      ctx.stroke();

      ctx.setLineDash([6, 12]);
      ctx.strokeStyle = 'rgba(255, 248, 220, 0.35)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      const endPt = pixelWaypoints[pixelWaypoints.length - 1];
      drawWorkshopHouse(
        ctx,
        Math.min(LOGICAL_WIDTH - 34, endPt.x),
        Math.min(LOGICAL_HEIGHT - 24, endPt.y),
        now
      );

      for (const tree of sceneryProps.trees) {
        drawPineTree(ctx, tree.x, tree.y, tree.scale, now, tree.variant);
      }
      for (const prop of sceneryProps.candies) {
        if (prop.kind === 'cane') drawCandyCane(ctx, prop.x, prop.y);
        else if (prop.kind === 'gift') drawGiftBox(ctx, prop.x, prop.y);
        else if (prop.kind === 'lamp') drawLantern(ctx, prop.x, prop.y, now);
        else drawMiniSnowman(ctx, prop.x, prop.y);
      }

      // Tight red blocking zones ONLY around each tower's actual base (MIN_TOWER_SEPARATION = 27px)
      const isShowingPlacementZones =
        !!propsRef.current.placingTowerType || !!sim.dragState?.isMoving;
      if (isShowingPlacementZones) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        pixelWaypoints.forEach((pt, idx) =>
          idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)
        );
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.14)';
        ctx.lineWidth = PATH_CLEARANCE * 2;
        ctx.stroke();
        ctx.restore();

        for (const t of sim.towers) {
          if (sim.dragState?.uid === t.uid) continue;
          ctx.save();
          ctx.beginPath();
          ctx.arc(t.x, t.y, MIN_TOWER_SEPARATION, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
          ctx.fill();
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.85)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      // Synergy Links
      for (const syn of SYNERGY_DEFS) {
        const [a, b] = syn.pair;
        for (const t1 of sim.towers) {
          if (t1.type !== a) continue;
          for (const t2 of sim.towers) {
            if (t2.type !== b) continue;
            if (Math.hypot(t1.x - t2.x, t1.y - t2.y) <= 130) {
              ctx.save();
              ctx.beginPath();
              ctx.moveTo(t1.x, t1.y);
              ctx.lineTo(t2.x, t2.y);
              ctx.strokeStyle = syn.badgeColor;
              ctx.globalAlpha = 0.45 + Math.sin(now * 0.005) * 0.18;
              ctx.lineWidth = 2.2;
              ctx.setLineDash([5, 5]);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }

      // Placed Towers (attack circle ONLY shown when selected or placing, tightly matching attack range!)
      for (const t of sim.towers) {
        const isDragged = sim.dragState?.uid === t.uid && sim.dragState.isMoving;
        const drawX = isDragged ? sim.dragState!.currentX : t.x;
        const drawY = isDragged ? sim.dragState!.currentY : t.y;
        const isSelected = propsRef.current.selectedTowerUid === t.uid;

        if (isSelected && !isDragged) {
          const def = TOWER_DEFS.find((d) => d.id === t.type)!;
          const legendaryRangeMult =
            propsRef.current.profile.equippedLegendaryId === 'cookie_giant' ? 1.18 : 1;
          const r = def.range * (1 + (t.level - 1) * 0.05) * legendaryRangeMult;
          ctx.save();
          ctx.beginPath();
          ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.68)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }

        drawDefenderCharacter(
          ctx,
          t,
          drawX,
          drawY,
          propsRef.current.profile.equippedElfSkin,
          now,
          isSelected
        );
      }

      // Placement / Drag preview
      if (propsRef.current.placingTowerType && sim.hoverPos) {
        const def = TOWER_DEFS.find((d) => d.id === propsRef.current.placingTowerType)!;
        const check = isPositionValid(sim.hoverPos.x, sim.hoverPos.y);
        drawPlacementOverlay(ctx, sim.hoverPos.x, sim.hoverPos.y, def.range, check.valid);
      } else if (sim.dragState?.isMoving) {
        const dragged = sim.towers.find((t) => t.uid === sim.dragState!.uid);
        if (dragged) {
          const def = TOWER_DEFS.find((d) => d.id === dragged.type)!;
          const check = isPositionValid(
            sim.dragState.currentX,
            sim.dragState.currentY,
            dragged.uid
          );
          drawPlacementOverlay(
            ctx,
            sim.dragState.currentX,
            sim.dragState.currentY,
            def.range,
            check.valid
          );
        }
      }

      for (const e of sim.enemies) {
        drawEnemySprite(ctx, e, now, propsRef.current.profile.enabledEnemyCosmetics);
      }

      for (const p of sim.pulses) {
        const t = p.life / p.maxLife;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.maxRadius * t, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      for (const p of sim.projectiles) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.kind === 'trap' ? 5.5 : 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const c of sim.droppedCoins) {
        const bob = Math.sin(now * 0.008 + c.x) * 2.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(c.x, c.y + bob, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 9px Plus Jakarta Sans';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('¢', c.x, c.y + bob + 0.5);
        ctx.restore();
      }

      if (sim.rudolph.active) {
        const sweepX = sim.rudolph.progress * LOGICAL_WIDTH;
        ctx.save();
        const beamGrad = ctx.createLinearGradient(sweepX - 20, 0, sweepX + 20, 0);
        beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0)');
        beamGrad.addColorStop(0.5, 'rgba(250, 204, 21, 0.85)');
        beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(sweepX - 20, 0, 40, LOGICAL_HEIGHT);
        ctx.restore();
      }

      for (const lbl of sim.labels) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - lbl.life / lbl.maxLife);
        ctx.font = '800 11px Plus Jakarta Sans';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0,0,0,0.7)';
        ctx.lineWidth = 3;
        ctx.strokeText(lbl.text, lbl.x, lbl.y);
        ctx.fillStyle = lbl.color;
        ctx.fillText(lbl.text, lbl.x, lbl.y);
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      for (const f of snowRef.current) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [pixelWaypoints, sceneryProps, world]);

  function toLogicalCoords(clientX: number, clientY: number): { x: number; y: number } {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const cssW = Math.max(320, rect.width);
    const cssH = Math.max(240, rect.height);
    const fitScale = Math.min(cssW / LOGICAL_WIDTH, cssH / LOGICAL_HEIGHT);
    const offsetX = (cssW - LOGICAL_WIDTH * fitScale) / 2;
    const offsetY = (cssH - LOGICAL_HEIGHT * fitScale) / 2;
    let x = (clientX - rect.left - offsetX) / fitScale;
    let y = (clientY - rect.top - offsetY) / fitScale;
    if (zoom > 1 && simRef.current) {
      x = (x - LOGICAL_WIDTH / 2 - simRef.current.panOffset.x) / zoom + LOGICAL_WIDTH / 2;
      y = (y - LOGICAL_HEIGHT / 2 - simRef.current.panOffset.y) / zoom + LOGICAL_HEIGHT / 2;
    }
    return { x, y };
  }

  const panDragRef = useRef<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim || sim.ended) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toLogicalCoords(e.clientX, e.clientY);
    sim.hoverPos = pt;

    for (let i = sim.droppedCoins.length - 1; i >= 0; i--) {
      const c = sim.droppedCoins[i];
      if (Math.hypot(c.x - pt.x, c.y - pt.y) <= 22) {
        sim.coins += c.value;
        sim.labels.push({
          uid: `l_${sim.uidSeq++}`,
          x: c.x,
          y: c.y - 8,
          text: `+${c.value}🪙`,
          color: '#fbbf24',
          life: 0,
          maxLife: 0.75,
        });
        soundFx.playCoin();
        sim.droppedCoins.splice(i, 1);
        return;
      }
    }

    if (placingTowerType) {
      const def = TOWER_DEFS.find((d) => d.id === placingTowerType)!;
      if (sim.towers.length >= 20) {
        soundFx.playError();
        onToast('Máximo de 20 defensas en el mapa.');
        return;
      }
      if (sim.coins < def.cost) {
        soundFx.playError();
        onToast(`Necesitas ${def.cost} monedas para colocar ${def.name}.`);
        return;
      }
      const check = isPositionValid(pt.x, pt.y);
      if (!check.valid) {
        soundFx.playError();
        onToast(check.reason || 'Posición no válida.');
        return;
      }
      sim.coins -= def.cost;
      const newTower: PlacedTower = {
        uid: `t_${sim.uidSeq++}`,
        type: placingTowerType,
        x: pt.x,
        y: pt.y,
        level: 1,
        cooldown: 0.2,
        angle: 0,
        recoil: 0,
        frozenTimer: 0,
        synergyActive: false,
        kills: 0,
        totalSpent: def.cost,
      };
      sim.towers.push(newTower);
      recomputeSynergies(sim.towers);
      soundFx.playPlace();
      onSelectTower({ ...newTower });
      onPlaceComplete();
      return;
    }

    const hitTower = sim.towers.find((t) => Math.hypot(t.x - pt.x, t.y - pt.y) <= 22);
    if (hitTower) {
      if (hitTower.frozenTimer > 0) {
        hitTower.frozenTimer = 0;
        soundFx.playPlace();
        sim.labels.push({
          uid: `l_${sim.uidSeq++}`,
          x: hitTower.x,
          y: hitTower.y - 18,
          text: '¡Liberada!',
          color: '#38bdf8',
          life: 0,
          maxLife: 0.8,
        });
      }
      sim.dragState = {
        uid: hitTower.uid,
        originX: hitTower.x,
        originY: hitTower.y,
        currentX: hitTower.x,
        currentY: hitTower.y,
        startedAtX: pt.x,
        startedAtY: pt.y,
        isMoving: false,
      };
      onSelectTower({ ...hitTower });
      return;
    }

    onSelectTower(null);
    if (zoom > 1) {
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origPanX: sim.panOffset.x,
        origPanY: sim.panOffset.y,
      };
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!sim) return;
    const pt = toLogicalCoords(e.clientX, e.clientY);
    sim.hoverPos = pt;

    if (sim.dragState) {
      const movedDist = Math.hypot(pt.x - sim.dragState.startedAtX, pt.y - sim.dragState.startedAtY);
      if (movedDist > 6) sim.dragState.isMoving = true;
      if (sim.dragState.isMoving) {
        sim.dragState.currentX = Math.max(20, Math.min(LOGICAL_WIDTH - 20, pt.x));
        sim.dragState.currentY = Math.max(20, Math.min(LOGICAL_HEIGHT - 20, pt.y));
      }
      return;
    }

    if (panDragRef.current && zoom > 1) {
      const dx = e.clientX - panDragRef.current.startX;
      const dy = e.clientY - panDragRef.current.startY;
      const nx = Math.max(-110, Math.min(110, panDragRef.current.origPanX + dx));
      const ny = Math.max(-90, Math.min(90, panDragRef.current.origPanY + dy));
      sim.panOffset = { x: nx, y: ny };
      setPan({ x: nx, y: ny });
    }
  };

  const handlePointerUp = () => {
    const sim = simRef.current;
    if (!sim) return;
    panDragRef.current = null;

    if (sim.dragState) {
      const ds = sim.dragState;
      sim.dragState = null;
      if (ds.isMoving) {
        const tower = sim.towers.find((t) => t.uid === ds.uid);
        if (tower) {
          const check = isPositionValid(ds.currentX, ds.currentY, tower.uid);
          if (check.valid) {
            tower.x = ds.currentX;
            tower.y = ds.currentY;
            recomputeSynergies(sim.towers);
            soundFx.playMove();
            onSelectTower({ ...tower });
          } else {
            soundFx.playError();
            onToast(check.reason || 'No puedes soltarla aquí.');
          }
        }
      }
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#081928]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          if (simRef.current) simRef.current.hoverPos = null;
        }}
        className="block h-full w-full touch-none select-none cursor-crosshair"
      />
    </div>
  );
};

// ===== Procedural Festive Art Helpers =====

function drawPlacementOverlay(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  range: number,
  valid: boolean
) {
  ctx.save();
  // Exact attack circle
  ctx.beginPath();
  ctx.arc(x, y, range, 0, Math.PI * 2);
  ctx.fillStyle = valid ? 'rgba(16, 185, 129, 0.08)' : 'rgba(244, 63, 94, 0.10)';
  ctx.fill();
  ctx.strokeStyle = valid ? 'rgba(52, 211, 153, 0.6)' : 'rgba(251, 113, 133, 0.8)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Compact footprint ring matching MIN_TOWER_SEPARATION
  ctx.beginPath();
  ctx.arc(x, y, MIN_TOWER_SEPARATION, 0, Math.PI * 2);
  ctx.fillStyle = valid ? 'rgba(16, 185, 129, 0.22)' : 'rgba(244, 63, 94, 0.30)';
  ctx.fill();
  ctx.strokeStyle = valid ? '#34d399' : '#fb7185';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.restore();
}

function drawWorkshopHouse(ctx: CanvasRenderingContext2D, x: number, y: number, now: number) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, -10, 4, 0, -10, 44);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-22, -20, 44, 28, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-27, -18);
  ctx.lineTo(0, -37);
  ctx.lineTo(27, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.stroke();

  const flicker = 0.85 + Math.sin(now * 0.006) * 0.15;
  ctx.fillStyle = `rgba(253, 224, 71, ${flicker})`;
  ctx.fillRect(-15, -12, 8, 8);
  ctx.fillRect(7, -12, 8, 8);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(-4, -8, 8, 16);
  ctx.restore();
}

function drawPineTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, now: number, variant: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 8, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(-3, 0, 6, 9);

  const layers = [
    { y: 2, w: 16, h: 16 },
    { y: -8, w: 13, h: 15 },
    { y: -17, w: 9, h: 13 },
  ];
  for (const l of layers) {
    ctx.fillStyle = variant === 1 ? '#0f766e' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(-l.w, l.y);
    ctx.lineTo(0, l.y - l.h);
    ctx.lineTo(l.w, l.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(-l.w * 0.55, l.y - l.h * 0.45);
    ctx.lineTo(0, l.y - l.h);
    ctx.lineTo(l.w * 0.55, l.y - l.h * 0.45);
    ctx.closePath();
    ctx.fill();
  }

  const blink = Math.sin(now * 0.005 + x) > 0;
  ctx.fillStyle = blink ? '#fbbf24' : '#f43f5e';
  ctx.beginPath();
  ctx.arc(4, -5, 2.2, 0, Math.PI * 2);
  ctx.arc(-5, -1, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCandyCane(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(0, -6);
  ctx.arc(4, -6, 4, Math.PI, 0, false);
  ctx.stroke();

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([3, 3]);
  ctx.stroke();
  ctx.restore();
}

function drawGiftBox(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e11d48';
  ctx.fillRect(-7, -6, 14, 12);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-1.5, -6, 3, 12);
  ctx.fillRect(-7, -1.5, 14, 3);
  ctx.restore();
}

function drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, now: number) {
  ctx.save();
  ctx.translate(x, y);
  const pulse = 0.25 + Math.sin(now * 0.004 + x) * 0.06;
  const g = ctx.createRadialGradient(0, -12, 2, 0, -12, 24);
  g.addColorStop(0, `rgba(253, 224, 71, ${pulse + 0.25})`);
  g.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -12, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.fillRect(-1.5, -12, 3, 18);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.roundRect(-4, -17, 8, 8, 2);
  ctx.fill();
  ctx.restore();
}

function drawMiniSnowman(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 2, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -8, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-5, -4, 10, 2.5);
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5, -7);
  ctx.lineTo(0, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDefenderCharacter(
  ctx: CanvasRenderingContext2D,
  tower: PlacedTower,
  x: number,
  y: number,
  elfSkin: ElfSkinId,
  now: number,
  isSelected: boolean
) {
  const def = TOWER_DEFS.find((d) => d.id === tower.type)!;
  const bob = Math.sin(now * 0.005 + tower.x) * 1.6;
  const recoilOffset = tower.recoil * 3.5;

  ctx.save();
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.ellipse(0, 11, 18, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fill();
  ctx.strokeStyle = isSelected ? '#fde047' : tower.synergyActive ? '#c084fc' : def.color;
  ctx.lineWidth = isSelected ? 2.6 : 1.9;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, 11, 12, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = `${def.color}44`;
  ctx.fill();

  const starCount = tower.level;
  for (let s = 0; s < starCount; s++) {
    const sx = (s - (starCount - 1) / 2) * 9;
    drawTinyStar(ctx, sx, 20, 3.6, '#fbbf24');
  }

  ctx.save();
  ctx.translate(Math.cos(tower.angle) * -recoilOffset, bob + Math.sin(tower.angle) * -recoilOffset);

  if (tower.type === 'elf') {
    const coat =
      elfSkin === 'ninja'
        ? '#e11d48'
        : elfSkin === 'mage'
        ? '#7c3aed'
        : elfSkin === 'mech'
        ? '#0891b2'
        : '#16a34a';
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.roundRect(-8, -4, 16, 14, 5);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, -9, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-10, -13);
    ctx.lineTo(0, -24);
    ctx.lineTo(10, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    drawCuteCookieFace(ctx, 0, -9, tower.level >= 3);

    ctx.save();
    ctx.rotate(tower.angle);
    ctx.strokeStyle = elfSkin === 'mech' ? '#38bdf8' : '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(9, 0, 7, -1.1, 1.1);
    ctx.stroke();
    ctx.restore();
  } else if (tower.type === 'snowman') {
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 4, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(-8.5, -12);
    ctx.lineTo(2, -24);
    ctx.lineTo(8.5, -12);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-3, -9, 1.4, 0, Math.PI * 2);
    ctx.arc(3, -9, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(6, -6);
    ctx.lineTo(0, -5);
    ctx.closePath();
    ctx.fill();
  } else if (tower.type === 'dog') {
    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 9.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.ellipse(-8.5, -7, 3.2, 5.5, 0.3, 0, Math.PI * 2);
    ctx.ellipse(8.5, -7, 3.2, 5.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(0, -7, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-6, 0, 12, 3);
    drawCuteCookieFace(ctx, 0, -7, tower.level >= 3);
  } else if (tower.type === 'trap') {
    ctx.fillStyle = '#be123c';
    ctx.strokeStyle = '#ffe4e6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-11, -8, 22, 17, 6);
    ctx.fill();
    ctx.stroke();
    drawTinyStar(ctx, 0, 0.5, 6.5, '#fde047');
  } else if (tower.type === 'bell') {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.quadraticCurveTo(-9, -13, 0, -15);
    ctx.quadraticCurveTo(9, -13, 10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -15, 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#9333ea';
    ctx.strokeStyle = '#f3e8ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(9.5, -4);
    ctx.lineTo(6, 9.5);
    ctx.lineTo(-6, 9.5);
    ctx.lineTo(-9.5, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const pulse = 4.2 + Math.sin(now * 0.01) * 1.3;
    drawTinyStar(ctx, 0, -5.5, pulse, '#fde047');
  }

  if (tower.level >= 2) {
    drawTinyStar(ctx, 0, -24, tower.level === 3 ? 5 : 3.8, '#fde047');
  }

  ctx.restore();

  if (tower.frozenTimer > 0) {
    ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-16, -20, 32, 34, 8);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawCuteCookieFace(ctx: CanvasRenderingContext2D, cx: number, cy: number, angryGold: boolean) {
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx - 3, cy - 0.5, 1.7, 0, Math.PI * 2);
  ctx.arc(cx + 3, cy - 0.5, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx - 3.5, cy - 1, 0.65, 0, Math.PI * 2);
  ctx.arc(cx + 2.5, cy - 1, 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = angryGold ? '#fde047' : '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - 5, cy - 3.4);
  ctx.lineTo(cx - 1.4, cy - 2.2);
  ctx.moveTo(cx + 5, cy - 3.4);
  ctx.lineTo(cx + 1.4, cy - 2.2);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(cx, cy + 2.1, 2.3, 0.15, Math.PI - 0.15);
  ctx.stroke();
}

function drawTinyStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  e: ActiveEnemy,
  now: number,
  cosmetics: string[]
) {
  const bob = Math.sin(now * 0.012 + e.x * 0.1) * 1.5;
  ctx.save();
  ctx.translate(e.x, e.y + bob);

  if (e.isStealth && e.revealedTimer <= 0) ctx.globalAlpha = 0.58;

  if (e.isBoss) {
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.18)';
    ctx.fill();
  }

  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.color;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (e.type === 'fox' || e.type === 'squirrel' || e.type === 'choco_mouse') {
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(-e.radius * 0.6, -e.radius * 0.7, 4, 0, Math.PI * 2);
    ctx.arc(e.radius * 0.6, -e.radius * 0.7, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (e.type === 'choco_mouse' && cosmetics.includes('top_hat_mice')) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7, -e.radius - 7, 14, 7);
    ctx.fillRect(-10, -e.radius - 1, 20, 2.5);
  }

  if (e.isBoss) drawTinyStar(ctx, 0, -e.radius - 6, 7, '#fbbf24');

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-4, -2, 2.6, 0, Math.PI * 2);
  ctx.arc(4, -2, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-3.5, -2, 1.3, 0, Math.PI * 2);
  ctx.arc(4.5, -2, 1.3, 0, Math.PI * 2);
  ctx.fill();

  if (e.type === 'grinch_boss' && cosmetics.includes('sunglasses_grinch')) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -5, 8, 5);
    ctx.fillRect(2, -5, 8, 5);
    ctx.fillRect(-2, -4, 4, 2);
  }

  if (e.freezeTimer > 0) {
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 3, 0, Math.PI * 2);
    ctx.stroke();
  } else if (e.stunTimer > 0) {
    drawTinyStar(ctx, -6, -e.radius - 4, 3.2, '#fde047');
    drawTinyStar(ctx, 6, -e.radius - 4, 3.2, '#fde047');
  }

  const bw = Math.max(24, e.radius * 2);
  const bh = 4.5;
  const pct = Math.max(0, e.hp / e.maxHp);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(-bw / 2 - 1, -e.radius - 10, bw + 2, bh + 2);
  ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
  ctx.fillRect(-bw / 2, -e.radius - 9, bw * pct, bh);

  ctx.restore();
}
