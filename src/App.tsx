import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Cookie,
  Gamepad2,
  Gift,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import {
  AVATAR_DEFS,
  ELF_SKINS,
  ENEMY_COSMETICS,
  STREAK_REWARDS,
  WORLDS,
  getDailyGrinchChallenge,
} from './data/gameData';
import {
  evaluateBadges,
  fetchLeaderboard,
  fetchMatchHistory,
  loadLocalProfile,
  openSurpriseGift,
  restoreAccountSession,
  saveLocalProfile,
  setStoredToken,
  submitLeaderboardMatch,
  syncRemoteProfile,
  upgradeSkillBranch,
} from './services/api';
import { soundFx } from './services/sound';
import type {
  BattleConfig,
  ElfSkinId,
  LeaderboardEntry,
  MainTab,
  MatchRecord,
  PlayerProfile,
  SkillId,
  TowerId,
} from './types/game';
import { AuthScreen } from './components/AuthScreen';
import { BattleArena } from './components/BattleArena';
import { DefenseTutorialModal } from './components/DefenseTutorialModal';
import { PlayHubView } from './components/PlayHubView';
import { CookiesHubView, UpgradesHubView } from './components/CookiesAndUpgradesViews';
import {
  ProfileHubView,
  RankingHubView,
  RewardsHubView,
} from './components/RewardsRankingProfileViews';
import { GuideModal } from './components/GuideModal';

export function App() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [username, setUsername] = useState('');
  const [profile, setProfile] = useState<PlayerProfile>(() => loadLocalProfile());

  const [activeTab, setActiveTab] = useState<MainTab>('play');
  const [activeBattle, setActiveBattle] = useState<BattleConfig | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [tutorialModalTowerId, setTutorialModalTowerId] = useState<TowerId | null>(null);

  const [globalBoard, setGlobalBoard] = useState<LeaderboardEntry[]>([]);
  const [weeklyBoard, setWeeklyBoard] = useState<LeaderboardEntry[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [matchHistory, setMatchHistory] = useState<MatchRecord[]>([]);
  const [bannerToast, setBannerToast] = useState<{ title: string; detail?: string } | null>(null);

  const notify = useCallback((title: string, detail?: string) => {
    setBannerToast({ title, detail });
    window.setTimeout(() => setBannerToast(null), 3200);
  }, []);

  const refreshCloudData = useCallback(async (guestMode: boolean) => {
    setLoadingBoard(true);
    const board = await fetchLeaderboard();
    if (board) {
      setGlobalBoard(board.global);
      setWeeklyBoard(board.weekly);
    }
    if (!guestMode) {
      const matches = await fetchMatchHistory();
      setMatchHistory(matches);
    }
    setLoadingBoard(false);
  }, []);

  useEffect(() => {
    let active = true;
    restoreAccountSession()
      .then((res) => {
        if (!active) return;
        if (res) {
          setUsername(res.username);
          setProfile(res.profile);
          saveLocalProfile(res.profile);
          setAuthenticated(true);
          setIsGuest(false);
          refreshCloudData(false);
        }
      })
      .catch(() => {
        // stay on auth screen
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });
    return () => {
      active = false;
    };
  }, [refreshCloudData]);

  const commitProfile = useCallback(
    (updater: (prev: PlayerProfile) => PlayerProfile) => {
      setProfile((prev) => {
        const next = evaluateBadges(updater(prev));
        saveLocalProfile(next);
        if (!isGuest) {
          syncRemoteProfile(next).catch(() => {});
        }
        return next;
      });
    },
    [isGuest]
  );

  const handleCompleteTowerTutorial = useCallback(
    (towerId: TowerId) => {
      commitProfile((prev) => {
        if (prev.tutorialCompletedTowers.includes(towerId)) return prev;
        return {
          ...prev,
          tutorialCompletedTowers: [...prev.tutorialCompletedTowers, towerId],
          xp: prev.xp + 25,
        };
      });
    },
    [commitProfile]
  );

  const handleAuthenticated = async (res: {
    username: string;
    profile?: Partial<PlayerProfile>;
    isGuest?: boolean;
  }) => {
    const guestMode = !!res.isGuest;
    setUsername(res.username);
    setIsGuest(guestMode);
    if (res.profile) {
      const merged = evaluateBadges({ ...loadLocalProfile(), ...res.profile });
      setProfile(merged);
      saveLocalProfile(merged);
      if (!guestMode) {
        syncRemoteProfile(merged).catch(() => {});
      }
    }
    setAuthenticated(true);
    refreshCloudData(guestMode);
  };

  const handleLogout = () => {
    setStoredToken(null);
    setAuthenticated(false);
    setActiveBattle(null);
    setUsername('');
  };

  const handleMatchFinished = useCallback(
    (res: {
      victory: boolean;
      score: number;
      wave: number;
      livesLeft: number;
      kills: number;
      towersPlaced: number;
    }) => {
      if (!activeBattle) return;
      const modeLabel = activeBattle.title;
      const starsEarned = !res.victory
        ? 0
        : res.livesLeft >= 20
        ? 3
        : res.livesLeft >= 10
        ? 2
        : 1;
      const rewardCoins = (res.victory ? 75 : 25) + res.wave * 8;
      const rewardXp = (res.victory ? 55 : 20) + res.wave * 5;
      const dailyGrinch = getDailyGrinchChallenge();

      commitProfile((prev) => {
        const nextStars = { ...prev.levelStars };
        let nextHighest = prev.highestCampaignLevel;
        if (activeBattle.mode === 'campaign' && res.victory) {
          nextStars[activeBattle.campaignLevel] = Math.max(
            nextStars[activeBattle.campaignLevel] || 0,
            starsEarned
          );
          if (activeBattle.campaignLevel >= nextHighest && nextHighest < 50) {
            nextHighest = activeBattle.campaignLevel + 1;
          }
        }

        const totalPts = prev.totalPoints + res.score;
        let gifts = prev.unopenedGifts;
        let nextThreshold = prev.nextGiftThreshold;
        while (totalPts >= nextThreshold) {
          gifts += 1;
          nextThreshold += 500;
        }

        const nextChallenges = prev.dailyChallenges.map((ch) => {
          if (ch.id === 'daily_enemies') {
            return { ...ch, progress: Math.min(ch.target, ch.progress + res.kills) };
          }
          if (ch.id === 'daily_synergy' && res.towersPlaced >= 3) {
            return { ...ch, progress: ch.target };
          }
          return ch;
        });

        return {
          ...prev,
          chocolateCoins: prev.chocolateCoins + rewardCoins,
          xp: prev.xp + rewardXp,
          totalPoints: totalPts,
          highestCampaignLevel: nextHighest,
          levelStars: nextStars,
          unopenedGifts: gifts,
          nextGiftThreshold: nextThreshold,
          dailyChallenges: nextChallenges,
          dailyGrinchCompletedDate:
            activeBattle.mode === 'daily_grinch' && res.victory
              ? dailyGrinch.utcDateKey
              : prev.dailyGrinchCompletedDate,
          totalMatchesPlayed: prev.totalMatchesPlayed + 1,
        };
      });

      if (!isGuest && res.score > 0) {
        submitLeaderboardMatch(modeLabel, res.score, res.wave).then(() => {
          refreshCloudData(false);
        });
      }
    },
    [activeBattle, commitProfile, isGuest, refreshCloudData]
  );

  if (checkingAuth) {
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-[#06101b] text-slate-300">
        <div className="text-center">
          <div className="mb-3 text-4xl animate-bounce">🍪</div>
          <p className="text-sm font-bold">Comprobando tu cuenta…</p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return <AuthScreen localProfile={profile} onAuthenticated={handleAuthenticated} />;
  }

  const currentAvatar = AVATAR_DEFS.find((a) => a.id === profile.avatarId) || AVATAR_DEFS[0];

  const navItems: { id: MainTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'play', label: 'Juego', icon: Gamepad2 },
    { id: 'cookies', label: 'Galletas', icon: Cookie },
    { id: 'upgrades', label: 'Mejoras', icon: Sparkles },
    { id: 'rewards', label: 'Premios', icon: Gift },
    { id: 'ranking', label: 'Ranking', icon: Trophy },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-[#06101b] text-slate-100">
      {/* Fullscreen Battle Mode vs Hub Shell */}
      <div
        className={
          activeBattle
            ? 'h-[100dvh] w-full overflow-hidden'
            : 'mx-auto flex min-h-[100dvh] w-full max-w-[1100px] flex-col bg-gradient-to-b from-[#091827] via-[#081523] to-[#06101b] shadow-[0_0_50px_rgba(0,0,0,0.65)]'
        }
      >
        {/* Top Profile Header & Tabs — hidden completely during battle */}
        {!activeBattle && (
          <header className="sticky top-0 z-30 border-b border-cyan-300/15 bg-[#091827]/95 px-3 pt-safe pb-2 backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                {profile.avatarDataUrl ? (
                  <img
                    src={profile.avatarDataUrl}
                    alt={profile.playerName}
                    referrerPolicy="no-referrer"
                    className="h-9 w-9 shrink-0 rounded-full border-2 border-amber-300/70 object-cover"
                  />
                ) : (
                  <div
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-amber-300/60 text-lg"
                    style={{ backgroundColor: currentAvatar.bg }}
                  >
                    {currentAvatar.emoji}
                  </div>
                )}
                <div className="min-w-0">
                  <h1 className="font-display text-base font-bold leading-tight text-white truncate">
                    Guardianes del Polo
                  </h1>
                  <p className="text-[10px] font-bold tracking-wider text-cyan-300/80 uppercase">
                    NERIUM · Defensa Navideña
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="rounded-xl border border-amber-400/25 bg-amber-500/15 px-2 py-1 text-[11px] font-extrabold text-amber-300 tabular-nums">
                  {profile.chocolateCoins}🪙
                </span>
                <span className="rounded-xl border border-cyan-400/25 bg-cyan-500/15 px-2 py-1 text-[11px] font-extrabold text-cyan-200 tabular-nums">
                  {profile.xp} XP
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide(true)}
                  className="grid h-8 w-8 place-items-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:border-cyan-400/40"
                  aria-label="Manual del juego"
                >
                  <BookOpen className="h-4 w-4" />
                </button>
              </div>
            </div>

            <nav className="mt-2 flex gap-1 overflow-x-auto no-scrollbar">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const hasBadge = item.id === 'rewards' && profile.unopenedGifts > 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-extrabold transition whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow'
                        : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                    {hasBadge && (
                      <span className="ml-0.5 rounded-full bg-rose-500 px-1.5 text-[9px] font-black text-white">
                        {profile.unopenedGifts}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </header>
        )}

        {/* Celebration / Reward Toast (outside battle) */}
        {!activeBattle && bannerToast && (
          <div className="mx-3 mt-2 rounded-2xl border border-amber-400/40 bg-amber-500/20 px-3.5 py-2.5 text-xs shadow-lg">
            <p className="font-extrabold text-amber-200">{bannerToast.title}</p>
            {bannerToast.detail && <p className="mt-0.5 text-slate-200">{bannerToast.detail}</p>}
          </div>
        )}

        {/* Main Content */}
        <main className={activeBattle ? 'h-full w-full' : 'flex-1 px-3 pt-2.5 pb-safe'}>
          {activeBattle ? (
            <BattleArena
              key={`${activeBattle.mode}-${activeBattle.campaignLevel}-${activeBattle.eventId || ''}`}
              config={activeBattle}
              profile={profile}
              onExit={() => setActiveBattle(null)}
              onOpenGuide={() => setShowGuide(true)}
              onUpgradeSkill={(skillId: SkillId) => {
                soundFx.playPlace();
                commitProfile((prev) => upgradeSkillBranch(prev, skillId));
                notify('Habilidad mejorada en batalla');
              }}
              onCompleteTowerTutorial={handleCompleteTowerTutorial}
              onNextLevel={
                activeBattle.mode === 'campaign' && activeBattle.campaignLevel < 50
                  ? () => {
                      const nextLv = activeBattle.campaignLevel + 1;
                      const wIdx = Math.min(4, Math.floor((nextLv - 1) / 10));
                      const w = WORLDS[wIdx];
                      setActiveBattle({
                        mode: 'campaign',
                        campaignLevel: nextLv,
                        worldIndex: wIdx,
                        title: `${w.name} · Nv. ${nextLv}`,
                        subtitle: w.subtitle,
                        startCoins: 240 + Math.min(120, nextLv * 4),
                        totalWaves: 8,
                        speedMult: 1 + (nextLv - 1) * 0.015,
                        enemyHpMult: 1 + (nextLv - 1) * 0.05,
                        bossWaves: nextLv % 5 === 0 ? [4, 8] : [8],
                      });
                    }
                  : undefined
              }
              onCounterattackComplete={(res) => {
                commitProfile((prev) => ({
                  ...prev,
                  chocolateCoins: prev.chocolateCoins + res.coinsEarned,
                  xp: prev.xp + res.xpEarned,
                  counterattackWins: prev.counterattackWins + (res.won ? 1 : 0),
                  dailyChallenges: prev.dailyChallenges.map((c) =>
                    c.id === 'daily_ninja' ? { ...c, progress: c.target } : c
                  ),
                }));
              }}
              onMatchFinished={handleMatchFinished}
            />
          ) : (
            <>
              {activeTab === 'play' && (
                <PlayHubView
                  profile={profile}
                  onStartBattle={(cfg) => setActiveBattle(cfg)}
                  onOpenTutorial={(towerId) => setTutorialModalTowerId(towerId)}
                  onClaimWorldChest={(chestKey, req) => {
                    soundFx.playCookie();
                    commitProfile((prev) => ({
                      ...prev,
                      claimedWorldChests: [...prev.claimedWorldChests, chestKey],
                      chocolateCoins: prev.chocolateCoins + (req === 15 ? 200 : 350),
                      xp: prev.xp + (req === 15 ? 120 : 180),
                      unopenedGifts: prev.unopenedGifts + (req === 25 ? 1 : 0),
                    }));
                    notify(`¡Cofre ${req} ★ reclamado!`, 'Has recibido recompensas del taller.');
                  }}
                />
              )}

              {activeTab === 'cookies' && (
                <CookiesHubView
                  profile={profile}
                  onEquipLegendary={(id) => {
                    soundFx.playPlace();
                    commitProfile((prev) => ({ ...prev, equippedLegendaryId: id }));
                    notify('Galleta legendaria equipada');
                  }}
                />
              )}

              {activeTab === 'upgrades' && (
                <UpgradesHubView
                  profile={profile}
                  onUpgradeSkill={(skillId: SkillId) => {
                    soundFx.playPlace();
                    commitProfile((prev) => upgradeSkillBranch(prev, skillId));
                    notify('Habilidad mejorada');
                  }}
                  onSelectElfSkin={(skinId: ElfSkinId) => {
                    const skin = ELF_SKINS.find((s) => s.id === skinId);
                    if (!skin) return;
                    commitProfile((prev) => {
                      if (prev.unlockedElfSkins.includes(skinId)) {
                        return { ...prev, equippedElfSkin: skinId };
                      }
                      if (prev.chocolateCoins < skin.costCoins) return prev;
                      soundFx.playCookie();
                      return {
                        ...prev,
                        chocolateCoins: prev.chocolateCoins - skin.costCoins,
                        unlockedElfSkins: [...prev.unlockedElfSkins, skinId],
                        equippedElfSkin: skinId,
                      };
                    });
                  }}
                  onToggleEnemyCosmetic={(cosId: string) => {
                    const cos = ENEMY_COSMETICS.find((c) => c.id === cosId);
                    if (!cos) return;
                    commitProfile((prev) => {
                      if (prev.unlockedEnemyCosmetics.includes(cosId)) {
                        const enabled = prev.enabledEnemyCosmetics.includes(cosId)
                          ? prev.enabledEnemyCosmetics.filter((x) => x !== cosId)
                          : [...prev.enabledEnemyCosmetics, cosId];
                        return { ...prev, enabledEnemyCosmetics: enabled };
                      }
                      if (prev.chocolateCoins < cos.costCoins) return prev;
                      soundFx.playCookie();
                      return {
                        ...prev,
                        chocolateCoins: prev.chocolateCoins - cos.costCoins,
                        unlockedEnemyCosmetics: [...prev.unlockedEnemyCosmetics, cosId],
                        enabledEnemyCosmetics: [...prev.enabledEnemyCosmetics, cosId],
                      };
                    });
                  }}
                />
              )}

              {activeTab === 'rewards' && (
                <RewardsHubView
                  profile={profile}
                  onClaimStreak={() => {
                    if (profile.streakClaimedToday) return;
                    const idx = Math.min(6, Math.max(0, profile.dailyStreak - 1));
                    const reward = STREAK_REWARDS[idx];
                    soundFx.playCookie();
                    commitProfile((prev) => ({
                      ...prev,
                      chocolateCoins: prev.chocolateCoins + reward.coins,
                      xp: prev.xp + reward.xp,
                      unopenedGifts: prev.unopenedGifts + (reward.bonusCookie ? 1 : 0),
                      streakClaimedToday: true,
                    }));
                    notify(`¡Racha Día ${reward.day}!`, reward.label);
                  }}
                  onOpenGift={() => {
                    const opened = openSurpriseGift(profile);
                    if (!opened) return;
                    soundFx.playVictory();
                    commitProfile(() => opened.nextProfile);
                    notify(opened.rewardTitle, opened.rewardDetail);
                  }}
                  onClaimChallenge={(id) => {
                    const ch = profile.dailyChallenges.find((c) => c.id === id);
                    if (!ch || ch.claimed || ch.progress < ch.target) return;
                    soundFx.playCoin();
                    commitProfile((prev) => ({
                      ...prev,
                      chocolateCoins: prev.chocolateCoins + ch.rewardCoins,
                      xp: prev.xp + ch.rewardXp,
                      dailyChallenges: prev.dailyChallenges.map((c) =>
                        c.id === id ? { ...c, claimed: true } : c
                      ),
                    }));
                    notify('¡Reto completado!', `+${ch.rewardCoins}🪙 · +${ch.rewardXp} XP`);
                  }}
                />
              )}

              {activeTab === 'ranking' && (
                <RankingHubView
                  profile={profile}
                  globalEntries={globalBoard}
                  weeklyEntries={weeklyBoard}
                  loading={loadingBoard}
                  onRefresh={() => refreshCloudData(isGuest)}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileHubView
                  profile={profile}
                  username={username}
                  isGuest={isGuest}
                  matches={matchHistory}
                  onUpdateProfile={(partial) => {
                    commitProfile((prev) => ({ ...prev, ...partial }));
                    notify('Perfil actualizado');
                  }}
                  onLogout={handleLogout}
                />
              )}
            </>
          )}
        </main>
      </div>

      {showGuide && (
        <GuideModal
          completedTowers={profile.tutorialCompletedTowers}
          onOpenTutorial={(id) => setTutorialModalTowerId(id)}
          onClose={() => setShowGuide(false)}
        />
      )}

      {tutorialModalTowerId && (
        <DefenseTutorialModal
          initialTowerId={tutorialModalTowerId}
          completedTowers={profile.tutorialCompletedTowers}
          onCompleteTutorial={(id) => {
            handleCompleteTowerTutorial(id);
            notify('¡Defensa desbloqueada!', 'Has ganado +25 XP por completar su tutorial.');
          }}
          onClose={() => setTutorialModalTowerId(null)}
        />
      )}
    </div>
  );
}

export default App;
