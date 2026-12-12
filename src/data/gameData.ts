import type {
  ActiveCookieDef,
  AvatarDef,
  BadgeDef,
  DailyChallengeDef,
  ElfSkinDef,
  EnemyCosmeticDef,
  EnemyDef,
  EnemyId,
  LegendaryCookieDef,
  SkillDef,
  SynergyDef,
  TowerDef,
  TowerId,
  TowerTutorialDef,
  WeeklyEventDef,
  WorldDef,
} from '../types/game';

export const LOGICAL_WIDTH = 800;
export const LOGICAL_HEIGHT = 450;
export const MIN_TOWER_SEPARATION = 27; // Compact blocking circle tightly matching tower footprint
export const PATH_CLEARANCE = 24; // Tight road edge clearance
export const MAX_TOWERS_PER_MATCH = 20;

export const TOWER_DEFS: TowerDef[] = [
  {
    id: 'elf',
    name: 'Elfo Arquero',
    shortName: 'Elfo',
    cost: 60,
    range: 76,
    damage: 25,
    fireRate: 1.45,
    color: '#10b981',
    accent: '#a7f3d0',
    role: 'Tirador preciso',
    description: 'Dispara flechas navideñas veloces. Cambia de aspecto y ataque según tu Skin de Elfo.',
    synergyWith: 'dog',
    synergyName: 'Aullido Certero',
    unlockLevel: 1,
  },
  {
    id: 'dog',
    name: 'Perro Guardián',
    shortName: 'Perro',
    cost: 75,
    range: 58,
    damage: 11,
    fireRate: 0.95,
    color: '#d97706',
    accent: '#fde68a',
    role: 'Control y susto',
    description: 'Ladra en área para asustar y ralentizar enemigos cercanos.',
    synergyWith: 'elf',
    synergyName: 'Aullido Certero',
    unlockLevel: 1,
  },
  {
    id: 'trap',
    name: 'Trampa de Ratones',
    shortName: 'Trampa',
    cost: 55,
    range: 52,
    damage: 64,
    fireRate: 0.68,
    color: '#e11d48',
    accent: '#fecdd3',
    role: 'Golpe crítico',
    description: 'Impacto devastador. Elimina al instante enemigos congelados por el Muñeco.',
    synergyWith: 'snowman',
    synergyName: 'Trampa Glacial',
    unlockLevel: 1,
  },
  {
    id: 'snowman',
    name: 'Muñeco de Nieve',
    shortName: 'Muñeco',
    cost: 80,
    range: 64,
    damage: 17,
    fireRate: 1.05,
    color: '#38bdf8',
    accent: '#e0f2fe',
    role: 'Congelación',
    description: 'Lanza bolas de nieve mágicas que congelan y frenan la marcha enemiga.',
    synergyWith: 'trap',
    synergyName: 'Trampa Glacial',
    unlockLevel: 1,
  },
  {
    id: 'bell',
    name: 'Campana Navideña',
    shortName: 'Campana',
    cost: 95,
    range: 68,
    damage: 29,
    fireRate: 0.78,
    color: '#f59e0b',
    accent: '#fef3c7',
    role: 'Aturdimiento',
    description: 'Emite ondas doradas que aturden en área y castigan objetivos cegados.',
    synergyWith: 'led',
    synergyName: 'Deslumbramiento Festivo',
    unlockLevel: 1,
  },
  {
    id: 'led',
    name: 'Luces LED',
    shortName: 'Luces LED',
    cost: 85,
    range: 80,
    damage: 15,
    fireRate: 1.65,
    color: '#a855f7',
    accent: '#f3e8ff',
    role: 'Ceguera y radar',
    description: 'Destellos rápidos que ciegan enemigos y detectan zorros sigilosos a distancia completa.',
    synergyWith: 'bell',
    synergyName: 'Deslumbramiento Festivo',
    unlockLevel: 1,
  },
];

export const SYNERGY_DEFS: SynergyDef[] = [
  {
    id: 'howl_aim',
    pair: ['elf', 'dog'],
    name: 'Aullido Certero',
    description: 'El Perro asusta y frena un 50% a los enemigos; el Elfo cercano inflige +35% daño crítico.',
    badgeColor: '#f59e0b',
  },
  {
    id: 'glacial_trap',
    pair: ['trap', 'snowman'],
    name: 'Trampa Glacial',
    description: 'El Muñeco congela enemigos y la Trampa los ejecuta al instante (x4 daño a jefes).',
    badgeColor: '#38bdf8',
  },
  {
    id: 'festive_dazzle',
    pair: ['bell', 'led'],
    name: 'Deslumbramiento Festivo',
    description: 'Las Luces ciegan objetivos y la Campana los aturde 2.5s con +40% de daño recibido.',
    badgeColor: '#c084fc',
  },
];

export const ACTIVE_COOKIES: ActiveCookieDef[] = [
  {
    id: 'gingerbread',
    name: 'Galleta de Jengibre',
    shortName: 'Jengibre',
    shortDesc: 'Acelera x2 todas tus defensas durante 10s.',
    cooldownSec: 20,
    durationSec: 10,
    color: '#d97706',
    glowColor: 'rgba(245, 158, 11, 0.35)',
    borderColor: '#fbbf24',
    imagePath: '/src/assets/images/cookie_gingerbread_icon_1797085916097.jpg',
    hotkey: '1',
  },
  {
    id: 'mint',
    name: 'Galleta de Menta',
    shortName: 'Menta',
    shortDesc: 'Congela a todos los enemigos en su lugar durante 6s.',
    cooldownSec: 24,
    durationSec: 6,
    color: '#06b6d4',
    glowColor: 'rgba(34, 211, 238, 0.35)',
    borderColor: '#38bdf8',
    imagePath: '/src/assets/images/cookie_mint_icon_1797085915459.jpg',
    hotkey: '2',
  },
  {
    id: 'chocolate',
    name: 'Galleta de Chocolate',
    shortName: 'Chocolate',
    shortDesc: 'Duplica el daño de todas tus torres durante 10s.',
    cooldownSec: 26,
    durationSec: 10,
    color: '#7c3aed',
    glowColor: 'rgba(168, 85, 247, 0.35)',
    borderColor: '#c084fc',
    imagePath: '/src/assets/images/cookie_chocolate_icon_1797085916688.jpg',
    hotkey: '3',
  },
  {
    id: 'golden',
    name: 'Galleta Dorada',
    shortName: 'Dorada',
    shortDesc: 'Invoca el rayo solar de Rudolph barriendo todo el mapa.',
    cooldownSec: 36,
    durationSec: 3,
    color: '#eab308',
    glowColor: 'rgba(250, 204, 21, 0.42)',
    borderColor: '#fde047',
    imagePath: '/src/assets/images/cookie_golden_icon_1797085917625.jpg',
    hotkey: '4',
  },
];

export const LEGENDARY_COOKIES: LegendaryCookieDef[] = [
  {
    id: 'cookie_rainbow',
    name: 'Galleta Arcoíris',
    subtitle: 'Espectro Festivo',
    effectSummary: 'Potencia aleatoria de cadencia (+20%) o daño (+20%) en cada oleada.',
    rarity: 'Legendaria',
    primaryColor: '#ec4899',
    secondaryColor: '#38bdf8',
    icingColor: '#fef08a',
    shape: 'rainbow',
    mechanicTag: 'rainbow_random',
  },
  {
    id: 'cookie_ghost',
    name: 'Galleta Fantasma',
    subtitle: 'Susurro Invernal',
    effectSummary: 'Todas tus torres detectan enemigos ocultos a rango completo y atraviesan defensas.',
    rarity: 'Legendaria',
    primaryColor: '#94a3b8',
    secondaryColor: '#e2e8f0',
    icingColor: '#38bdf8',
    shape: 'ghost',
    mechanicTag: 'ghost_pierce',
  },
  {
    id: 'cookie_giant',
    name: 'Galleta Gigante',
    subtitle: 'Horneado Colosal',
    effectSummary: 'Aumenta +18% el alcance y +15% el poder de ataque de todas las defensas.',
    rarity: 'Épica',
    primaryColor: '#b45309',
    secondaryColor: '#f59e0b',
    icingColor: '#fef3c7',
    shape: 'circle',
    mechanicTag: 'giant_aura',
  },
  {
    id: 'cookie_turbo_sleigh',
    name: 'Galleta Trineo Turbo',
    subtitle: 'Velocidad Supersónica',
    effectSummary: 'Reduce un 20% el tiempo de recarga de todas las Galletas Activas.',
    rarity: 'Legendaria',
    primaryColor: '#b91c1c',
    secondaryColor: '#f59e0b',
    icingColor: '#fef08a',
    shape: 'star',
    mechanicTag: 'turbo_haste',
  },
  {
    id: 'cookie_jingle',
    name: 'Galleta Cascabel',
    subtitle: 'Ritmo Alegre',
    effectSummary: 'Aumenta +15% la cadencia de disparo de Luces LED y Perros Guardianes.',
    rarity: 'Rara',
    primaryColor: '#f59e0b',
    secondaryColor: '#10b981',
    icingColor: '#fef3c7',
    shape: 'bell',
    mechanicTag: 'jingle_aoe',
  },
  {
    id: 'cookie_pinata',
    name: 'Galleta Piñata',
    subtitle: 'Lluvia de Confeti',
    effectSummary: '25% de probabilidad de soltar monedas dobles al derrotar enemigos.',
    rarity: 'Épica',
    primaryColor: '#db2777',
    secondaryColor: '#f59e0b',
    icingColor: '#a7f3d0',
    shape: 'heart',
    mechanicTag: 'pinata_loot',
  },
  {
    id: 'cookie_royal_crown',
    name: 'Corona Real del Polo',
    subtitle: 'Soberana Navideña',
    effectSummary: 'Combina +12% daño, +12% velocidad y +12% monedas en cada partida.',
    rarity: 'Legendaria',
    primaryColor: '#ca8a04',
    secondaryColor: '#7c3aed',
    icingColor: '#fef9c3',
    shape: 'crown',
    mechanicTag: 'royal_all',
  },
  {
    id: 'cookie_reindeer_beam',
    name: 'Emblema de Rudolph',
    subtitle: 'Faro Escarlata',
    effectSummary: 'La Galleta Dorada inflige un 50% más de daño con el láser de Rudolph.',
    rarity: 'Legendaria',
    primaryColor: '#991b1b',
    secondaryColor: '#fbbf24',
    icingColor: '#ffffff',
    shape: 'crown',
    mechanicTag: 'reindeer_beam',
  },
];

// Wide 16:9 waypoints keeping top bar (y < 0.16) and bottom HUD corners (y > 0.76) unobstructed!
export const WORLDS: WorldDef[] = [
  {
    id: 1,
    name: 'Bosque Encantado',
    subtitle: 'Senderos nevados entre pinos centenarios',
    levelsRange: [1, 10],
    enemies: ['squirrel', 'fox', 'goblin'],
    boss: 'goblin',
    groundColor: '#0f2b3c',
    groundAccent: '#1b475d',
    pathColor: '#d9a46c',
    pathBorder: '#8d5d33',
    accentColor: '#10b981',
    waypoints: [
      { x: 0.02, y: 0.56 },
      { x: 0.14, y: 0.56 },
      { x: 0.14, y: 0.28 },
      { x: 0.36, y: 0.28 },
      { x: 0.36, y: 0.62 },
      { x: 0.58, y: 0.62 },
      { x: 0.58, y: 0.36 },
      { x: 0.84, y: 0.36 },
      { x: 0.84, y: 0.26 },
    ],
  },
  {
    id: 2,
    name: 'Ciudad de Juguete',
    subtitle: 'Engranajes de hojalata y nieve mecánica',
    levelsRange: [11, 20],
    enemies: ['robot', 'mech_snowman', 'goblin'],
    boss: 'mech_snowman',
    groundColor: '#122039',
    groundAccent: '#1f365c',
    pathColor: '#9fb4cf',
    pathBorder: '#4f688a',
    accentColor: '#38bdf8',
    waypoints: [
      { x: 0.02, y: 0.32 },
      { x: 0.20, y: 0.32 },
      { x: 0.20, y: 0.64 },
      { x: 0.48, y: 0.64 },
      { x: 0.48, y: 0.28 },
      { x: 0.72, y: 0.28 },
      { x: 0.72, y: 0.54 },
      { x: 0.90, y: 0.54 },
    ],
  },
  {
    id: 3,
    name: 'Fábrica de Chocolate',
    subtitle: 'Ríos de cacao y dulces vivientes',
    levelsRange: [21, 30],
    enemies: ['choco_mouse', 'gummy', 'squirrel'],
    boss: 'gummy',
    groundColor: '#261414',
    groundAccent: '#3e221e',
    pathColor: '#c98b5b',
    pathBorder: '#6e3f27',
    accentColor: '#f59e0b',
    waypoints: [
      { x: 0.02, y: 0.26 },
      { x: 0.62, y: 0.26 },
      { x: 0.62, y: 0.48 },
      { x: 0.22, y: 0.48 },
      { x: 0.22, y: 0.68 },
      { x: 0.86, y: 0.68 },
      { x: 0.86, y: 0.42 },
    ],
  },
  {
    id: 4,
    name: 'Polo Norte',
    subtitle: 'Glaciares brillantes bajo la aurora boreal',
    levelsRange: [31, 40],
    enemies: ['penguin', 'polar_bear', 'mech_snowman'],
    boss: 'polar_bear',
    groundColor: '#0c2334',
    groundAccent: '#163d57',
    pathColor: '#bae6fd',
    pathBorder: '#38bdf8',
    accentColor: '#22d3ee',
    waypoints: [
      { x: 0.02, y: 0.48 },
      { x: 0.24, y: 0.26 },
      { x: 0.46, y: 0.68 },
      { x: 0.68, y: 0.26 },
      { x: 0.86, y: 0.56 },
    ],
  },
  {
    id: 5,
    name: 'Guarida del Grinch',
    subtitle: 'La fortaleza helada del ladrón de la Navidad',
    levelsRange: [41, 50],
    enemies: ['goblin', 'robot', 'polar_bear', 'choco_mouse'],
    boss: 'grinch_boss',
    groundColor: '#142218',
    groundAccent: '#223a28',
    pathColor: '#98b475',
    pathBorder: '#475f2b',
    accentColor: '#84cc16',
    waypoints: [
      { x: 0.02, y: 0.26 },
      { x: 0.30, y: 0.26 },
      { x: 0.30, y: 0.68 },
      { x: 0.14, y: 0.68 },
      { x: 0.14, y: 0.46 },
      { x: 0.66, y: 0.46 },
      { x: 0.66, y: 0.28 },
      { x: 0.88, y: 0.28 },
    ],
  },
];

export const ENEMY_DEFS: Record<EnemyId, EnemyDef> = {
  squirrel: { id: 'squirrel', name: 'Ardilla Traviesa', hp: 55, speed: 82, reward: 12, color: '#d97706', radius: 12 },
  fox: { id: 'fox', name: 'Zorro Sigiloso', hp: 92, speed: 94, reward: 17, color: '#ea580c', radius: 14, isStealth: true },
  goblin: { id: 'goblin', name: 'Duende del Bosque', hp: 140, speed: 70, reward: 20, color: '#65a30d', radius: 15 },
  robot: { id: 'robot', name: 'Robot de Juguete', hp: 195, speed: 60, reward: 24, color: '#64748b', radius: 16 },
  mech_snowman: { id: 'mech_snowman', name: 'Muñeco Mecánico', hp: 270, speed: 52, reward: 30, color: '#93c5fd', radius: 18 },
  choco_mouse: { id: 'choco_mouse', name: 'Ratón Chocolatero', hp: 82, speed: 108, reward: 15, color: '#78350f', radius: 12 },
  gummy: { id: 'gummy', name: 'Gominola Viviente', hp: 215, speed: 64, reward: 25, color: '#ec4899', radius: 17 },
  penguin: { id: 'penguin', name: 'Pingüino Travieso', hp: 150, speed: 86, reward: 22, color: '#334155', radius: 14 },
  polar_bear: { id: 'polar_bear', name: 'Oso Polar Blindado', hp: 420, speed: 44, reward: 42, color: '#e2e8f0', radius: 20 },
  lightning_boss: { id: 'lightning_boss', name: 'Jefe Relámpago', hp: 1100, speed: 50, reward: 140, color: '#facc15', radius: 25, isBoss: true },
  grinch_boss: { id: 'grinch_boss', name: 'El Grinch en su Trono', hp: 1800, speed: 40, reward: 250, color: '#4d7c0f', radius: 28, isBoss: true },
};

export const SKILL_DEFS: SkillDef[] = [
  {
    id: 'speed',
    name: 'Rama de Velocidad',
    perRankLabel: '+10% cadencia por nivel',
    description: 'Tus torres disparan un 10% más rápido en cada nivel desbloqueado.',
    color: '#38bdf8',
    costs: [100, 220, 400],
  },
  {
    id: 'damage',
    name: 'Rama de Daño',
    perRankLabel: '+15% daño por nivel',
    description: 'Aumenta un 15% el daño directo a todos los enemigos.',
    color: '#f43f5e',
    costs: [110, 240, 440],
  },
  {
    id: 'economy',
    name: 'Rama de Economía',
    perRankLabel: '+20% monedas por nivel',
    description: 'Aumenta un 20% las monedas de chocolate recogidas en batalla.',
    color: '#f59e0b',
    costs: [90, 200, 380],
  },
  {
    id: 'magic',
    name: 'Rama de Magia',
    perRankLabel: '+4s duración por nivel',
    description: 'Las Galletas Activas permanecen encendidas 4 segundos extra por rango.',
    color: '#a855f7',
    costs: [120, 250, 460],
  },
];

export const ELF_SKINS: ElfSkinDef[] = [
  {
    id: 'classic',
    name: 'Elfo Clásico',
    costCoins: 0,
    summary: 'Equilibrio tradicional de arco y flechas navideñas.',
    color: '#10b981',
    fireRateMult: 1,
    damageMult: 1,
    special: 'Disparo preciso estándar',
  },
  {
    id: 'ninja',
    name: 'Elfo Ninja',
    costCoins: 240,
    summary: 'Lanza shurikens festivos a gran velocidad.',
    color: '#e11d48',
    fireRateMult: 1.5,
    damageMult: 0.8,
    special: 'Shurikens ultra rápidos',
  },
  {
    id: 'mage',
    name: 'Elfo Mago',
    costCoins: 360,
    summary: 'Lanza hechizos navideños en área que dañan grupos.',
    color: '#8b5cf6',
    fireRateMult: 0.92,
    damageMult: 1.18,
    special: 'Explosión arcana en área',
  },
  {
    id: 'mech',
    name: 'Elfo Mecánico',
    costCoins: 520,
    summary: 'Dispara rayos láser instantáneos de alta precisión.',
    color: '#06b6d4',
    fireRateMult: 1.25,
    damageMult: 1.22,
    special: 'Haz láser instantáneo',
  },
];

export const ENEMY_COSMETICS: EnemyCosmeticDef[] = [
  {
    id: 'top_hat_mice',
    name: 'Ratón con Sombrero de Copa',
    costCoins: 120,
    description: 'Los ratones chocolateros marchan con un elegante sombrero.',
  },
  {
    id: 'sunglasses_grinch',
    name: 'Grinch con Gafas de Sol',
    costCoins: 180,
    description: 'El Grinch aparece con gafas oscuras de actitud imparable.',
  },
  {
    id: 'jetpack_goblin',
    name: 'Duende con Mochila Propulsora',
    costCoins: 150,
    description: 'Los duendes llevan mochilas propulsoras con estela de chispas.',
  },
];

export const AVATAR_DEFS: AvatarDef[] = [
  { id: 'elf', label: 'Elfo Guardián', bg: '#064e3b', emoji: '🧝' },
  { id: 'santa', label: 'Papá Noel', bg: '#7f1d1d', emoji: '🎅' },
  { id: 'reindeer', label: 'Reno Rudolph', bg: '#78350f', emoji: '🦌' },
  { id: 'snowman', label: 'Muñeco de Nieve', bg: '#0c4a6e', emoji: '⛄' },
  { id: 'gingerbread', label: 'Galleta Jengibre', bg: '#92400e', emoji: '🍪' },
  { id: 'penguin', label: 'Pingüino Polar', bg: '#1e293b', emoji: '🐧' },
  { id: 'tree', label: 'Árbol Festivo', bg: '#14532d', emoji: '🎄' },
  { id: 'grinch', label: 'Grinch Estelar', bg: '#365314', emoji: '💚' },
];

export const WEEKLY_EVENTS: WeeklyEventDef[] = [
  {
    id: 'event_mice',
    weekNumber: 1,
    week: 'Semana 1',
    unlockDayUtc: 1,
    title: 'Invasión de Ratones',
    description: 'Solo aparecen ratones chocolateros a gran velocidad.',
    accent: '#f59e0b',
  },
  {
    id: 'event_blizzard',
    weekNumber: 2,
    week: 'Semana 2',
    unlockDayUtc: 8,
    title: 'Tormenta de Nieve',
    description: 'Ráfagas heladas periódicas congelan torres. Tócalas para descongelarlas.',
    accent: '#38bdf8',
  },
  {
    id: 'event_grinch',
    weekNumber: 3,
    week: 'Semana 3',
    unlockDayUtc: 15,
    title: 'El Grinch Ataca',
    description: 'Jefes finales implacables cada 3 oleadas.',
    accent: '#84cc16',
  },
  {
    id: 'event_epic',
    weekNumber: 4,
    week: 'Semana 4',
    unlockDayUtc: 22,
    title: 'Navidad Épica',
    description: 'Todos los enemigos y mecánicas especiales combinadas.',
    accent: '#e11d48',
  },
];

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first_blood', title: 'Primer Guardián', description: 'Completa tu primera partida defendiendo el taller.', color: '#10b981' },
  { id: 'untouchable', title: 'Taller Intocable', description: 'Gana un nivel de Campaña con 20/20 vidas intactas (3 estrellas).', color: '#f59e0b' },
  { id: 'star_collector', title: 'Coleccionista Estelar', description: 'Reúne al menos 15 estrellas en la Campaña Navideña.', color: '#fbbf24' },
  { id: 'combo_master', title: 'Maestro de Sinergias', description: 'Desbloquea al menos una sinergia entre defensas.', color: '#38bdf8' },
  { id: 'ninja_raider', title: 'Asaltante Ninja', description: 'Gana 3 incursiones de Contraataque contra el Grinch.', color: '#84cc16' },
  { id: 'cookie_baker', title: 'Maestro Galletero', description: 'Colecciona 5 o más Galletas Legendarias en tu horno.', color: '#f43f5e' },
  { id: 'streak_hero', title: 'Fiel al Polo', description: 'Mantén una racha diaria de al menos 3 días seguidos.', color: '#c084fc' },
  { id: 'daily_champion', title: 'Retador del Grinch', description: 'Supera un Desafío Diario del Grinch.', color: '#22d3ee' },
];

export const STREAK_REWARDS = [
  { day: 1, coins: 60, xp: 30, label: '+60 Monedas · +30 XP' },
  { day: 2, coins: 90, xp: 45, label: '+90 Monedas · +45 XP' },
  { day: 3, coins: 130, xp: 60, label: '+130 Monedas · +60 XP' },
  { day: 4, coins: 170, xp: 80, label: '+170 Monedas · +80 XP' },
  { day: 5, coins: 220, xp: 100, label: '+220 Monedas · +100 XP' },
  { day: 6, coins: 280, xp: 130, label: '+280 Monedas · +130 XP' },
  { day: 7, coins: 350, xp: 200, bonusCookie: true, label: '+350 Monedas · Galleta Legendaria' },
];

export const DEFAULT_DAILY_CHALLENGES: DailyChallengeDef[] = [
  {
    id: 'daily_enemies',
    title: 'Defensor Incansable',
    description: 'Derrota 40 enemigos defendiendo los senderos.',
    target: 40,
    progress: 0,
    rewardCoins: 90,
    rewardXp: 50,
    claimed: false,
  },
  {
    id: 'daily_synergy',
    title: 'Estratega Polar',
    description: 'Completa 1 partida usando al menos 3 defensas.',
    target: 1,
    progress: 0,
    rewardCoins: 110,
    rewardXp: 70,
    claimed: false,
  },
  {
    id: 'daily_ninja',
    title: 'Asalto Relámpago',
    description: 'Completa 1 incursión de Contraataque Ninja.',
    target: 1,
    progress: 0,
    rewardCoins: 140,
    rewardXp: 90,
    claimed: false,
  },
];

export function getDailyGrinchChallenge(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth() + 1;
  const d = now.getUTCDate();
  const utcDateKey = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const displayDate = `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')} UTC`;
  const seed = y * 372 + m * 31 + d;

  const presets = [
    {
      worldIndex: 0,
      startCoins: 240,
      twistLabel: 'Emboscada Veloz: enemigos +25% velocidad, Jefe Grinch en oleadas 4 y 8.',
      speedMult: 1.25,
      enemyHpMult: 1.05,
      bossWaves: [4, 8],
    },
    {
      worldIndex: 2,
      startCoins: 260,
      twistLabel: 'Asalto Chocolatero: enemigos +25% vida y oleadas intensas.',
      speedMult: 1.05,
      enemyHpMult: 1.25,
      bossWaves: [5, 8],
    },
    {
      worldIndex: 3,
      startCoins: 250,
      twistLabel: 'Frío Extremo: enemigos veloces y Grinch blindado.',
      speedMult: 1.15,
      enemyHpMult: 1.15,
      bossWaves: [4, 8],
    },
    {
      worldIndex: 4,
      startCoins: 280,
      twistLabel: 'Trono del Grinch: doble jefe final en la guarida helada.',
      speedMult: 1.2,
      enemyHpMult: 1.2,
      bossWaves: [3, 6, 8],
    },
  ];
  const pick = presets[seed % presets.length];
  return {
    utcDateKey,
    displayDate,
    worldIndex: pick.worldIndex,
    worldName: WORLDS[pick.worldIndex].name,
    startCoins: pick.startCoins,
    twistLabel: pick.twistLabel,
    speedMult: pick.speedMult,
    enemyHpMult: pick.enemyHpMult,
    bossWaves: pick.bossWaves,
  };
}

export function getEventUnlockStatus(unlockDayUtc: number, now = new Date()) {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const diff = Date.UTC(y, m, unlockDayUtc, 0, 0, 0) - now.getTime();
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const unlockDateLabel = `${unlockDayUtc} ${months[m]} · 00:00 UTC`;
  if (diff <= 0) {
    return { unlocked: true, unlockDateLabel, countdownLabel: 'Disponible ahora' };
  }
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  return {
    unlocked: false,
    unlockDateLabel,
    countdownLabel: days > 0 ? `Faltan ${days}d ${hours}h` : `Faltan ${hours}h ${mins}m`,
  };
}

export const TOWER_TUTORIALS: Record<TowerId, TowerTutorialDef> = {
  elf: {
    towerId: 'elf',
    placementTip:
      'Colócalo en esquinas o curvas centrales del camino para que aproveche todo su círculo de tiro sobre varios tramos.',
    usageTip:
      'Es tu tirador principal de larga distancia (60 monedas). Dispara flechas veloces a un objetivo y cambia de ataque según la Skin equipada.',
    synergyTip:
      'Combo Aullido Certero: júntalo con un Perro Guardián para lanzar flechas críticas (+35% daño) a enemigos asustados.',
    quizQuestion: '¿Dónde rinde mejor el Elfo Arquero?',
    quizOptions: [
      'En curvas donde su círculo cubra más camino',
      'Lejos del sendero en una esquina vacía',
      'Encima del camino bloqueando el paso',
    ],
    correctOptionIndex: 0,
  },
  dog: {
    towerId: 'dog',
    placementTip:
      'Sitúalo pegado al sendero cerca de tus Elfos Arqueros o en zonas donde se acumulen varios enemigos.',
    usageTip:
      'Su ladrido golpea en área y asusta a los enemigos cercanos, frenando su avance para dar más tiempo a tus torres.',
    synergyTip:
      'Combo Aullido Certero: al asustar enemigos junto al Elfo Arquero, los vuelve vulnerables a golpes críticos (+35%).',
    quizQuestion: '¿Qué efecto principal provoca el Perro Guardián?',
    quizOptions: [
      'Dispara láseres desde la otra punta del mapa',
      'Asusta y ralentiza en área mientras potencia al Elfo',
      'Genera monedas sin atacar enemigos',
    ],
    correctOptionIndex: 1,
  },
  trap: {
    towerId: 'trap',
    placementTip:
      'Ponla muy cerca del camino en puntos clave de paso y justo al lado de un Muñeco de Nieve.',
    usageTip:
      'Tiene el alcance más compacto, pero un golpe brutal (64 de daño). Ideal para rematar enemigos duros o Ratones.',
    synergyTip:
      'Combo Trampa Glacial: si un enemigo está congelado por el Muñeco, la Trampa lo ejecuta al instante (x4 daño a jefes).',
    quizQuestion: '¿Qué pasa si la Trampa golpea a un enemigo congelado por el Muñeco?',
    quizOptions: [
      'Descongela al enemigo sin hacerle daño',
      'Aumenta la velocidad del enemigo',
      'Lo ejecuta al instante (y hace x4 daño a jefes)',
    ],
    correctOptionIndex: 2,
  },
  snowman: {
    towerId: 'snowman',
    placementTip:
      'Colócalo en los primeros tramos del recorrido o junto a Trampas de Ratones para frenar grupos desde el inicio.',
    usageTip:
      'Lanza bolas de nieve mágicas que congelan y reducen drásticamente la velocidad de cualquier enemigo alcanzado.',
    synergyTip:
      'Combo Trampa Glacial: congela a los enemigos para que la Trampa cercana los elimine de un golpe.',
    quizQuestion: '¿Con qué defensa forma el combo Trampa Glacial?',
    quizOptions: [
      'Con la Trampa de Ratones',
      'Con la Galleta Dorada únicamente',
      'No tiene sinergia con ninguna torre',
    ],
    correctOptionIndex: 0,
  },
  bell: {
    towerId: 'bell',
    placementTip:
      'Ubícala en curvas cerradas o cruces centrales donde pueda golpear a múltiples enemigos con su onda expansiva.',
    usageTip:
      'Emite ondas doradas en área que aturden temporalmente a los enemigos en su radio, deteniendo su avance.',
    synergyTip:
      'Combo Deslumbramiento Festivo: junto a Luces LED, aturde durante 2.5s y hace que los objetivos cegados reciban +40% daño.',
    quizQuestion: '¿Cómo aprovechas al máximo la Campana Navideña?',
    quizOptions: [
      'Apartada donde no alcance el camino',
      'En zonas de paso denso y junto a Luces LED',
      'Solo contra un único enemigo lento',
    ],
    correctOptionIndex: 1,
  },
  led: {
    towerId: 'led',
    placementTip:
      'Colócalas al principio o centro del mapa para revelar enemigos ocultos antes de que atraviesen tus defensas.',
    usageTip:
      'Destellan muy rápido, ciegan enemigos y detectan Zorros Sigilosos al 100% de su alcance (las demás torres solo al 85%).',
    synergyTip:
      'Combo Deslumbramiento Festivo: al cegar objetivos cerca de la Campana, amplifica el daño que reciben en un +40%.',
    quizQuestion: '¿Qué ventaja única tienen las Luces LED contra los Zorros Sigilosos?',
    quizOptions: [
      'Los convierten en monedas sin disparar',
      'Solo funcionan en la oleada final',
      'Los detectan al 100% de su alcance y los ciegan',
    ],
    correctOptionIndex: 2,
  },
};
