export type TowerId = 'elf' | 'dog' | 'trap' | 'snowman' | 'bell' | 'led';

export type EnemyId =
  | 'squirrel'
  | 'fox'
  | 'goblin'
  | 'robot'
  | 'mech_snowman'
  | 'choco_mouse'
  | 'gummy'
  | 'penguin'
  | 'polar_bear'
  | 'lightning_boss'
  | 'grinch_boss';

export type ActiveCookieId = 'gingerbread' | 'mint' | 'chocolate' | 'golden';
export type SkillId = 'speed' | 'damage' | 'economy' | 'magic';
export type ElfSkinId = 'classic' | 'ninja' | 'mage' | 'mech';

export interface TowerDef {
  id: TowerId;
  name: string;
  shortName: string;
  cost: number;
  range: number;
  damage: number;
  fireRate: number;
  color: string;
  accent: string;
  role: string;
  description: string;
  synergyWith: TowerId;
  synergyName: string;
  unlockLevel: number;
}

export interface TowerTutorialDef {
  towerId: TowerId;
  placementTip: string;
  usageTip: string;
  synergyTip: string;
  quizQuestion: string;
  quizOptions: string[];
  correctOptionIndex: number;
}

export interface SynergyDef {
  id: string;
  pair: [TowerId, TowerId];
  name: string;
  description: string;
  badgeColor: string;
}

export interface ActiveCookieDef {
  id: ActiveCookieId;
  name: string;
  shortName: string;
  shortDesc: string;
  cooldownSec: number;
  durationSec: number;
  color: string;
  glowColor: string;
  borderColor: string;
  imagePath: string;
  hotkey: string;
}

export interface LegendaryCookieDef {
  id: string;
  name: string;
  subtitle: string;
  effectSummary: string;
  rarity: 'Común' | 'Rara' | 'Épica' | 'Legendaria';
  primaryColor: string;
  secondaryColor: string;
  icingColor: string;
  shape: 'star' | 'circle' | 'heart' | 'bell' | 'ghost' | 'crown' | 'rainbow';
  mechanicTag: string;
}

export interface Waypoint {
  x: number;
  y: number;
}

export interface WorldDef {
  id: number;
  name: string;
  subtitle: string;
  levelsRange: [number, number];
  enemies: EnemyId[];
  boss: EnemyId;
  groundColor: string;
  groundAccent: string;
  pathColor: string;
  pathBorder: string;
  accentColor: string;
  waypoints: Waypoint[];
}

export interface EnemyDef {
  id: EnemyId;
  name: string;
  hp: number;
  speed: number;
  reward: number;
  color: string;
  radius: number;
  isBoss?: boolean;
  isStealth?: boolean;
}

export interface SkillDef {
  id: SkillId;
  name: string;
  perRankLabel: string;
  description: string;
  color: string;
  costs: [number, number, number];
}

export interface ElfSkinDef {
  id: ElfSkinId;
  name: string;
  costCoins: number;
  summary: string;
  color: string;
  fireRateMult: number;
  damageMult: number;
  special: string;
}

export interface EnemyCosmeticDef {
  id: string;
  name: string;
  costCoins: number;
  description: string;
}

export interface AvatarDef {
  id: string;
  label: string;
  bg: string;
  emoji: string;
}

export interface WeeklyEventDef {
  id: string;
  weekNumber: number;
  week: string;
  unlockDayUtc: number;
  title: string;
  description: string;
  accent: string;
}

export interface DailyChallengeDef {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}

export interface BadgeDef {
  id: string;
  title: string;
  description: string;
  color: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  avatarId: string;
  avatarDataUrl?: string;
  equippedBadgeId?: string;
  modeLabel: string;
  score: number;
  wave: number;
  createdAt?: string;
}

export interface MatchRecord {
  id: string;
  modeLabel: string;
  score: number;
  wave: number;
  createdAt: string;
}

export interface PlayerProfile {
  playerName: string;
  avatarId: string;
  avatarDataUrl?: string;
  chocolateCoins: number;
  xp: number;
  totalPoints: number;
  highestCampaignLevel: number;
  levelStars: Record<number, number>;
  claimedWorldChests: string[];
  infiniteUnlocked: boolean;
  skillRanks: Record<SkillId, number>;
  unlockedCookies: string[];
  equippedLegendaryId: string;
  unlockedElfSkins: ElfSkinId[];
  equippedElfSkin: ElfSkinId;
  unlockedEnemyCosmetics: string[];
  enabledEnemyCosmetics: string[];
  unopenedGifts: number;
  nextGiftThreshold: number;
  doubleDamageCharges: number;
  adventClaimedDays: number[];
  dailyChallenges: DailyChallengeDef[];
  dailyMysteryClaimed: boolean;
  lastDailyReset: string;
  dailyStreak: number;
  lastStreakDate: string;
  streakClaimedToday: boolean;
  unlockedBadges: string[];
  equippedBadgeId: string;
  dailyGrinchCompletedDate: string;
  globalLeaderboard: LeaderboardEntry[];
  weeklyLeaderboard: LeaderboardEntry[];
  counterattackWins: number;
  totalMatchesPlayed: number;
  tutorialCompletedTowers: TowerId[];
}

export interface PlacedTower {
  uid: string;
  type: TowerId;
  x: number;
  y: number;
  level: number; // 1..3
  cooldown: number;
  angle: number;
  recoil: number;
  frozenTimer: number;
  synergyActive: boolean;
  synergyName?: string;
  kills: number;
  totalSpent: number;
}

export interface ActiveEnemy {
  uid: string;
  type: EnemyId;
  x: number;
  y: number;
  waypointIndex: number;
  hp: number;
  maxHp: number;
  speed: number;
  reward: number;
  radius: number;
  color: string;
  isBoss: boolean;
  isStealth: boolean;
  revealedTimer: number;
  slowTimer: number;
  freezeTimer: number;
  stunTimer: number;
  blindTimer: number;
  scareTimer: number;
  hitFlash: number;
  distanceWalked: number;
}

export interface BattleConfig {
  mode: 'campaign' | 'infinite' | 'daily_grinch' | 'event';
  campaignLevel: number;
  worldIndex: number;
  eventId?: string;
  title: string;
  subtitle: string;
  startCoins: number;
  totalWaves: number;
  speedMult: number;
  enemyHpMult: number;
  bossWaves: number[];
}

export type MainTab = 'play' | 'cookies' | 'upgrades' | 'rewards' | 'ranking' | 'profile';
export type ProfileSubTab = 'summary' | 'history' | 'badges' | 'account';
