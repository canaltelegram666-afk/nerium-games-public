import {
  DEFAULT_DAILY_CHALLENGES,
  LEGENDARY_COOKIES,
  SKILL_DEFS,
} from '../data/gameData';
import type { LeaderboardEntry, MatchRecord, PlayerProfile, SkillId, TowerId } from '../types/game';

const VALID_TOWER_IDS: TowerId[] = ['elf', 'dog', 'trap', 'snowman', 'bell', 'led'];

const SESSION_KEY = 'nerium_cookie_defense_session';
const SAVE_KEY = 'guardianes_del_polo_save_v1';

let memoryToken: string | null = null;

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function getUtcDateKey(d = new Date()): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function getYesterdayUtcDateKey(): string {
  const d = new Date(Date.now() - 864e5);
  return getUtcDateKey(d);
}

export function getStoredToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    memoryToken = localStorage.getItem(SESSION_KEY);
  } catch {
    memoryToken = null;
  }
  return memoryToken;
}

export function setStoredToken(token: string | null): void {
  memoryToken = token;
  try {
    if (token) localStorage.setItem(SESSION_KEY, token);
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

export function createDefaultProfile(): PlayerProfile {
  const today = getUtcDateKey();
  return {
    playerName: 'Guardián Navideño',
    avatarId: 'elf',
    chocolateCoins: 350,
    xp: 220,
    totalPoints: 0,
    highestCampaignLevel: 1,
    levelStars: {},
    claimedWorldChests: [],
    infiniteUnlocked: false,
    skillRanks: { speed: 0, damage: 0, economy: 0, magic: 0 },
    unlockedCookies: ['cookie_rainbow', 'cookie_giant'],
    equippedLegendaryId: 'cookie_rainbow',
    unlockedElfSkins: ['classic'],
    equippedElfSkin: 'classic',
    unlockedEnemyCosmetics: [],
    enabledEnemyCosmetics: [],
    unopenedGifts: 1,
    nextGiftThreshold: 500,
    doubleDamageCharges: 0,
    adventClaimedDays: [],
    dailyChallenges: DEFAULT_DAILY_CHALLENGES.map((c) => ({ ...c })),
    dailyMysteryClaimed: false,
    lastDailyReset: today,
    dailyStreak: 1,
    lastStreakDate: today,
    streakClaimedToday: false,
    unlockedBadges: [],
    equippedBadgeId: '',
    dailyGrinchCompletedDate: '',
    globalLeaderboard: [],
    weeklyLeaderboard: [],
    counterattackWins: 0,
    totalMatchesPlayed: 0,
    tutorialCompletedTowers: [],
  };
}

export function normalizeProfile(raw?: Partial<PlayerProfile> | null): PlayerProfile {
  const def = createDefaultProfile();
  if (!raw) return def;
  const today = getUtcDateKey();
  const yesterday = getYesterdayUtcDateKey();

  let dailyStreak = raw.dailyStreak || 1;
  let lastStreakDate = raw.lastStreakDate || today;
  let streakClaimedToday = !!raw.streakClaimedToday;

  if (raw.lastStreakDate && raw.lastStreakDate !== today) {
    dailyStreak = raw.lastStreakDate === yesterday ? dailyStreak + 1 : 1;
    lastStreakDate = today;
    streakClaimedToday = false;
  }

  return {
    ...def,
    ...raw,
    levelStars: raw.levelStars || {},
    claimedWorldChests: Array.isArray(raw.claimedWorldChests) ? raw.claimedWorldChests : [],
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    equippedBadgeId: raw.equippedBadgeId || '',
    unlockedCookies: Array.isArray(raw.unlockedCookies) && raw.unlockedCookies.length > 0 ? raw.unlockedCookies : def.unlockedCookies,
    unlockedElfSkins: Array.isArray(raw.unlockedElfSkins) && raw.unlockedElfSkins.length > 0 ? raw.unlockedElfSkins : def.unlockedElfSkins,
    unlockedEnemyCosmetics: Array.isArray(raw.unlockedEnemyCosmetics) ? raw.unlockedEnemyCosmetics : [],
    enabledEnemyCosmetics: Array.isArray(raw.enabledEnemyCosmetics) ? raw.enabledEnemyCosmetics : [],
    dailyGrinchCompletedDate: raw.dailyGrinchCompletedDate || '',
    dailyStreak,
    lastStreakDate,
    streakClaimedToday,
    skillRanks: { ...def.skillRanks, ...(raw.skillRanks || {}) },
    dailyChallenges:
      raw.lastDailyReset === today && Array.isArray(raw.dailyChallenges)
        ? raw.dailyChallenges
        : def.dailyChallenges,
    dailyMysteryClaimed: raw.lastDailyReset === today && !!raw.dailyMysteryClaimed,
    lastDailyReset: today,
    tutorialCompletedTowers: Array.isArray(raw.tutorialCompletedTowers)
      ? raw.tutorialCompletedTowers.filter((id): id is TowerId => VALID_TOWER_IDS.includes(id))
      : [],
  };
}

export function loadLocalProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultProfile();
    return normalizeProfile(JSON.parse(raw));
  } catch {
    return createDefaultProfile();
  }
}

export function saveLocalProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; authenticated?: boolean } = {}
): Promise<T> {
  const headers = new Headers({ Accept: 'application/json' });
  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }
  const token = options.authenticated === false ? null : getStoredToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    cache: 'no-store',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let parsed: Record<string, unknown> | null = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { error: text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() };
    }
  }

  if (!res.ok) {
    if (res.status === 401) setStoredToken(null);
    const errMsg =
      typeof parsed?.error === 'string'
        ? parsed.error
        : `El servicio respondió con error ${res.status}.`;
    throw new ApiError(errMsg, res.status);
  }

  return parsed as T;
}

export async function restoreAccountSession(): Promise<{
  username: string;
  profile: PlayerProfile;
  token: string;
} | null> {
  const token = getStoredToken();
  if (!token) return null;
  try {
    const data = await apiFetch<{ username?: string; profile: Partial<PlayerProfile> }>('/api/profile');
    const normalized = normalizeProfile(data.profile);
    return {
      username: data.username || normalized.playerName,
      profile: normalized,
      token,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

export async function registerAccount(
  username: string,
  password: string
): Promise<{ token: string; username: string; recoveryCode?: string; profile?: Partial<PlayerProfile> }> {
  const data = await apiFetch<{
    token?: string;
    username?: string;
    recoveryCode?: string;
    profile?: Partial<PlayerProfile>;
  }>('/api/auth/register', {
    method: 'POST',
    body: { username: username.trim(), password },
    authenticated: false,
  });
  if (!data.token) {
    throw new ApiError('El servicio no devolvió una sesión válida.', 502);
  }
  setStoredToken(data.token);
  return {
    token: data.token,
    username: data.username || username.trim(),
    recoveryCode: data.recoveryCode,
    profile: data.profile,
  };
}

export async function loginAccount(
  username: string,
  password: string
): Promise<{ token: string; username: string; profile?: Partial<PlayerProfile> }> {
  const data = await apiFetch<{
    token?: string;
    username?: string;
    profile?: Partial<PlayerProfile>;
  }>('/api/auth/login', {
    method: 'POST',
    body: { username: username.trim(), password },
    authenticated: false,
  });
  if (!data.token) {
    throw new ApiError('El servicio no devolvió una sesión válida.', 502);
  }
  setStoredToken(data.token);
  return {
    token: data.token,
    username: data.username || username.trim(),
    profile: data.profile,
  };
}

export async function syncRemoteProfile(profile: PlayerProfile): Promise<PlayerProfile | null> {
  if (!getStoredToken()) return null;
  try {
    const res = await apiFetch<{ profile?: Partial<PlayerProfile> }>('/api/profile', {
      method: 'PUT',
      body: { profile },
    });
    return res.profile ? normalizeProfile(res.profile) : profile;
  } catch {
    return null;
  }
}

export async function fetchMatchHistory(): Promise<MatchRecord[]> {
  if (!getStoredToken()) return [];
  try {
    const res = await apiFetch<{ matches?: MatchRecord[] }>('/api/matches');
    return Array.isArray(res.matches) ? res.matches : [];
  } catch {
    return [];
  }
}

export async function fetchLeaderboard(): Promise<{
  global: LeaderboardEntry[];
  weekly: LeaderboardEntry[];
} | null> {
  try {
    const res = await apiFetch<{ global?: LeaderboardEntry[]; weekly?: LeaderboardEntry[] }>(
      '/api/leaderboard',
      { authenticated: false }
    );
    return {
      global: Array.isArray(res.global) ? res.global : [],
      weekly: Array.isArray(res.weekly) ? res.weekly : [],
    };
  } catch {
    return null;
  }
}

export async function submitLeaderboardMatch(
  modeLabel: string,
  score: number,
  wave: number
): Promise<void> {
  if (!getStoredToken()) return;
  try {
    await apiFetch('/api/leaderboard', {
      method: 'POST',
      body: { modeLabel, score, wave },
    });
  } catch {
    // non-fatal
  }
}

export function upgradeSkillBranch(profile: PlayerProfile, skillId: SkillId): PlayerProfile {
  const currentRank = profile.skillRanks[skillId] || 0;
  if (currentRank >= 3) return profile;
  const def = SKILL_DEFS.find((s) => s.id === skillId);
  if (!def) return profile;
  const cost = def.costs[currentRank];
  if (profile.xp < cost) return profile;
  return {
    ...profile,
    xp: profile.xp - cost,
    skillRanks: { ...profile.skillRanks, [skillId]: currentRank + 1 },
  };
}

export function openSurpriseGift(profile: PlayerProfile): {
  nextProfile: PlayerProfile;
  rewardTitle: string;
  rewardDetail: string;
} | null {
  if (profile.unopenedGifts <= 0) return null;
  const roll = Math.random();
  let next = { ...profile, unopenedGifts: profile.unopenedGifts - 1 };
  const lockedCookies = LEGENDARY_COOKIES.filter((c) => !next.unlockedCookies.includes(c.id));

  if (roll < 0.45 && lockedCookies.length > 0) {
    const pick = lockedCookies[Math.floor(Math.random() * lockedCookies.length)];
    next = { ...next, unlockedCookies: [...next.unlockedCookies, pick.id] };
    return {
      nextProfile: next,
      rewardTitle: `¡Galleta Desbloqueada: ${pick.name}!`,
      rewardDetail: pick.effectSummary,
    };
  }

  const coins = 120 + Math.floor(Math.random() * 140);
  const xp = 75 + Math.floor(Math.random() * 65);
  next = {
    ...next,
    chocolateCoins: next.chocolateCoins + coins,
    xp: next.xp + xp,
  };
  return {
    nextProfile: next,
    rewardTitle: '¡Cofre del Taller Navideño!',
    rewardDetail: `+${coins} Monedas de Chocolate y +${xp} XP para tus mejoras.`,
  };
}

export function evaluateBadges(profile: PlayerProfile): PlayerProfile {
  const earned = new Set(profile.unlockedBadges);
  if (profile.totalMatchesPlayed >= 1) earned.add('first_blood');
  const totalStars = Object.values(profile.levelStars).reduce((a, b) => a + b, 0);
  if (Object.values(profile.levelStars).some((s) => s >= 3)) earned.add('untouchable');
  if (totalStars >= 15) earned.add('star_collector');
  if (profile.highestCampaignLevel >= 2) earned.add('combo_master');
  if (profile.counterattackWins >= 3) earned.add('ninja_raider');
  if (profile.unlockedCookies.length >= 5) earned.add('cookie_baker');
  if (profile.dailyStreak >= 3) earned.add('streak_hero');
  if (profile.dailyGrinchCompletedDate) earned.add('daily_champion');

  const nextBadges = Array.from(earned);
  const equipped = profile.equippedBadgeId || nextBadges[0] || '';
  return {
    ...profile,
    unlockedBadges: nextBadges,
    equippedBadgeId: equipped,
  };
}
