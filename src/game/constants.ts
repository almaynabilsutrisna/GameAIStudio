import type { ArenaObstacle, Difficulty, DifficultyConfig, Vec3Like, WeaponId, WeaponSpec } from './types';

export const ARENA_HALF_W = 28;
export const ARENA_HALF_L = 34;
export const ARENA_HEIGHT = 12;

export const PLAYER_RADIUS = 0.55;
export const PLAYER_EYE_HEIGHT = 1.68;
export const PLAYER_HEIGHT = 1.85;
export const PLAYER_WALK_SPEED = 7.4;
export const PLAYER_SPRINT_MULT = 1.48;
export const PLAYER_JUMP_SPEED = 8.4;
export const GRAVITY = 22.0;
export const BASE_FOV = 74;

export const MATCH_DURATION_SEC = 180; // 3-minute Team Deathmatch
export const BOT_RESPAWN_DELAY = 3.0;
export const PLAYER_RESPAWN_DELAY = 2.0;
export const MULTI_KILL_WINDOW_SEC = 4.2;

export const SCORE_BODY_KILL = 50;
export const SCORE_HEADSHOT_KILL = 100;
export const SCORE_BOT_KILL_PLAYER = 50;

export const WEAPON_ORDER: WeaponId[] = ['rifle', 'pistol', 'baton'];

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  rifle: {
    id: 'rifle',
    slot: 1,
    name: 'Assault Pulse Rifle',
    role: 'Otomatis · Jarak Menengah',
    auto: true,
    melee: false,
    damageBody: 26,
    damageHead: 68,
    fireRate: 8.6,
    magSize: 30,
    reserveMax: 150,
    reloadTime: 1.75,
    range: 95,
    spreadBase: 0.008,
    spreadMove: 0.024,
    spreadAir: 0.048,
    spreadAds: 0.0025,
    recoilKick: 0.016,
    recoilSpread: 0.018,
    adsFov: 52,
    moveSpeedMult: 0.98,
  },
  pistol: {
    id: 'pistol',
    slot: 2,
    name: 'Tactical Pistol',
    role: 'Semi-Otomatis · Akurasi Tinggi',
    auto: false,
    melee: false,
    damageBody: 36,
    damageHead: 100,
    fireRate: 4.5,
    magSize: 12,
    reserveMax: 72,
    reloadTime: 1.15,
    range: 85,
    spreadBase: 0.003,
    spreadMove: 0.012,
    spreadAir: 0.032,
    spreadAds: 0.001,
    recoilKick: 0.024,
    recoilSpread: 0.012,
    adsFov: 60,
    moveSpeedMult: 1.06,
  },
  baton: {
    id: 'baton',
    slot: 3,
    name: 'Energy Baton',
    role: 'Melee · Lari Lebih Cepat',
    auto: false,
    melee: true,
    damageBody: 72,
    damageHead: 120,
    fireRate: 2.1,
    magSize: 0,
    reserveMax: 0,
    reloadTime: 0,
    range: 3.4,
    spreadBase: 0,
    spreadMove: 0,
    spreadAir: 0,
    spreadAds: 0,
    recoilKick: 0.01,
    recoilSpread: 0,
    adsFov: 74,
    moveSpeedMult: 1.24,
  },
};

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    subtitle: '4 Bot · Reaksi Santai',
    botCount: 4,
    botMaxHp: 80,
    botSpeed: 3.4,
    botReactionTime: 0.62,
    botFireInterval: 1.75,
    botDamage: 9,
    botAccuracy: 0.42,
    botDetectRange: 30,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    subtitle: '5 Bot · Latihan Standar',
    botCount: 5,
    botMaxHp: 100,
    botSpeed: 4.3,
    botReactionTime: 0.44,
    botFireInterval: 1.22,
    botDamage: 12,
    botAccuracy: 0.62,
    botDetectRange: 38,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    subtitle: '6 Bot · Agresif & Tajam',
    botCount: 6,
    botMaxHp: 120,
    botSpeed: 5.2,
    botReactionTime: 0.30,
    botFireInterval: 0.88,
    botDamage: 15,
    botAccuracy: 0.78,
    botDetectRange: 46,
  },
};

/**
 * Symmetrical 3-lane esports tactical arena layout.
 * All cover blocks sit flush on y=0 (except stacked upper crates).
 */
export const ARENA_OBSTACLES: ArenaObstacle[] = [
  // North & South spawn flanking cover wings (open central sightline >= 6m wide through mid arch)
  { id: 'spawn_shield_sw', kind: 'concrete', x: -5.4, y: 0, z: 22.5, w: 4.4, h: 1.4, d: 1.0, blocksBullets: true, blocksMovement: true },
  { id: 'spawn_shield_se', kind: 'concrete', x: 5.4, y: 0, z: 22.5, w: 4.4, h: 1.4, d: 1.0, blocksBullets: true, blocksMovement: true },
  { id: 'spawn_shield_nw', kind: 'concrete', x: -5.4, y: 0, z: -22.5, w: 4.4, h: 1.4, d: 1.0, blocksBullets: true, blocksMovement: true },
  { id: 'spawn_shield_ne', kind: 'concrete', x: 5.4, y: 0, z: -22.5, w: 4.4, h: 1.4, d: 1.0, blocksBullets: true, blocksMovement: true },

  // Central Mid Platform (tactical landmark with flanking ramps/steps feel)
  { id: 'mid_core_left', kind: 'pillar', x: -4.8, y: 0, z: 0, w: 2.2, h: 4.8, d: 5.6, blocksBullets: true, blocksMovement: true },
  { id: 'mid_core_right', kind: 'pillar', x: 4.8, y: 0, z: 0, w: 2.2, h: 4.8, d: 5.6, blocksBullets: true, blocksMovement: true },
  { id: 'mid_arch_beam', kind: 'wall', x: 0, y: 3.6, z: 0, w: 11.8, h: 1.2, d: 2.6, blocksBullets: true, blocksMovement: false },
  { id: 'mid_low_cover_s', kind: 'concrete', x: 0, y: 0, z: 8.2, w: 3.8, h: 1.25, d: 0.9, blocksBullets: true, blocksMovement: true },
  { id: 'mid_low_cover_n', kind: 'concrete', x: 0, y: 0, z: -8.2, w: 3.8, h: 1.25, d: 0.9, blocksBullets: true, blocksMovement: true },

  // Central wooden crate clusters for diagonal mid duels
  { id: 'crate_mid_sw', kind: 'crate', x: -6.2, y: 0, z: 14.2, w: 1.7, h: 1.45, d: 1.7, blocksBullets: true, blocksMovement: true },
  { id: 'crate_mid_se', kind: 'crate', x: 6.2, y: 0, z: 14.2, w: 1.7, h: 1.45, d: 1.7, blocksBullets: true, blocksMovement: true },
  { id: 'crate_mid_nw', kind: 'crate', x: -6.2, y: 0, z: -14.2, w: 1.7, h: 1.45, d: 1.7, blocksBullets: true, blocksMovement: true },
  { id: 'crate_mid_ne', kind: 'crate', x: 6.2, y: 0, z: -14.2, w: 1.7, h: 1.45, d: 1.7, blocksBullets: true, blocksMovement: true },

  // Stacked crate accent pairs
  { id: 'crate_stack_sw', kind: 'crate', x: -8.1, y: 0, z: 14.0, w: 1.6, h: 1.35, d: 1.6, blocksBullets: true, blocksMovement: true },
  { id: 'crate_stack_sw_top', kind: 'crate', x: -8.0, y: 1.35, z: 14.0, w: 1.25, h: 1.15, d: 1.25, blocksBullets: true, blocksMovement: true },
  { id: 'crate_stack_ne', kind: 'crate', x: 8.1, y: 0, z: -14.0, w: 1.6, h: 1.35, d: 1.6, blocksBullets: true, blocksMovement: true },
  { id: 'crate_stack_ne_top', kind: 'crate', x: 8.0, y: 1.35, z: -14.0, w: 1.25, h: 1.15, d: 1.25, blocksBullets: true, blocksMovement: true },

  // West Lane — Shipping Containers
  { id: 'cont_w_center', kind: 'containerBlue', x: -16.2, y: 0, z: 0, w: 3.1, h: 2.85, d: 8.8, blocksBullets: true, blocksMovement: true },
  { id: 'cont_w_south', kind: 'containerOrange', x: -17.5, y: 0, z: 18.2, w: 6.8, h: 2.85, d: 2.9, blocksBullets: true, blocksMovement: true },
  { id: 'cont_w_north', kind: 'containerOrange', x: -17.5, y: 0, z: -18.2, w: 6.8, h: 2.85, d: 2.9, blocksBullets: true, blocksMovement: true },
  { id: 'cover_w_1', kind: 'concrete', x: -23.5, y: 0, z: 8.6, w: 3.8, h: 1.45, d: 1.0, blocksBullets: true, blocksMovement: true },
  { id: 'cover_w_2', kind: 'concrete', x: -23.5, y: 0, z: -8.6, w: 3.8, h: 1.45, d: 1.0, blocksBullets: true, blocksMovement: true },

  // East Lane — Mirrored Shipping Containers & Crate Depot
  { id: 'cont_e_center', kind: 'containerOrange', x: 16.2, y: 0, z: 0, w: 3.1, h: 2.85, d: 8.8, blocksBullets: true, blocksMovement: true },
  { id: 'cont_e_south', kind: 'containerBlue', x: 17.5, y: 0, z: 18.2, w: 6.8, h: 2.85, d: 2.9, blocksBullets: true, blocksMovement: true },
  { id: 'cont_e_north', kind: 'containerBlue', x: 17.5, y: 0, z: -18.2, w: 6.8, h: 2.85, d: 2.9, blocksBullets: true, blocksMovement: true },
  { id: 'cover_e_1', kind: 'concrete', x: 23.5, y: 0, z: 8.6, w: 3.8, h: 1.45, d: 1.0, blocksBullets: true, blocksMovement: true },
  { id: 'cover_e_2', kind: 'concrete', x: 23.5, y: 0, z: -8.6, w: 3.8, h: 1.45, d: 1.0, blocksBullets: true, blocksMovement: true },

  // Mid-flank crate boxes for peek angles
  { id: 'crate_w_mid', kind: 'crate', x: -10.5, y: 0, z: -4.2, w: 1.7, h: 1.5, d: 1.7, blocksBullets: true, blocksMovement: true },
  { id: 'crate_e_mid', kind: 'crate', x: 10.5, y: 0, z: 4.2, w: 1.7, h: 1.5, d: 1.7, blocksBullets: true, blocksMovement: true },
  { id: 'crate_s_back_w', kind: 'crate', x: -11.5, y: 0, z: 27.5, w: 2.0, h: 1.55, d: 2.0, blocksBullets: true, blocksMovement: true },
  { id: 'crate_s_back_e', kind: 'crate', x: 11.5, y: 0, z: 27.5, w: 2.0, h: 1.55, d: 2.0, blocksBullets: true, blocksMovement: true },
  { id: 'crate_n_back_w', kind: 'crate', x: -11.5, y: 0, z: -27.5, w: 2.0, h: 1.55, d: 2.0, blocksBullets: true, blocksMovement: true },
  { id: 'crate_n_back_e', kind: 'crate', x: 11.5, y: 0, z: -27.5, w: 2.0, h: 1.55, d: 2.0, blocksBullets: true, blocksMovement: true },
];

export const PLAYER_SPAWN: Vec3Like = { x: 0, y: 0, z: 28.5 };

export const BOT_SPAWN_POINTS: Vec3Like[] = [
  { x: -12, y: 0, z: -29 },
  { x: 0, y: 0, z: -29 },
  { x: 12, y: 0, z: -29 },
  { x: -24, y: 0, z: -22 },
  { x: 24, y: 0, z: -22 },
  { x: -24, y: 0, z: 22 },
  { x: 24, y: 0, z: 22 },
  { x: -11, y: 0, z: 29 },
  { x: 11, y: 0, z: 29 },
];

export const PATROL_WAYPOINTS: Vec3Like[] = [
  { x: 0, y: 0, z: -13 },
  { x: 0, y: 0, z: 0 },
  { x: 0, y: 0, z: 13 },
  { x: -11, y: 0, z: -11 },
  { x: 11, y: 0, z: -11 },
  { x: -11, y: 0, z: 11 },
  { x: 11, y: 0, z: 11 },
  { x: -22.5, y: 0, z: -14 },
  { x: -22.5, y: 0, z: 0 },
  { x: -22.5, y: 0, z: 14 },
  { x: 22.5, y: 0, z: -14 },
  { x: 22.5, y: 0, z: 0 },
  { x: 22.5, y: 0, z: 14 },
  { x: -7, y: 0, z: -27 },
  { x: 7, y: 0, z: -27 },
  { x: -7, y: 0, z: 27 },
  { x: 7, y: 0, z: 27 },
];
