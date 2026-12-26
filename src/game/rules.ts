import {
  ARENA_HALF_L,
  ARENA_HALF_W,
  MULTI_KILL_WINDOW_SEC,
  SCORE_BODY_KILL,
  SCORE_HEADSHOT_KILL,
  WEAPON_ORDER,
  WEAPONS,
} from './constants';
import type {
  ArenaObstacle,
  MatchSnapshot,
  Vec3Like,
  WeaponId,
  WeaponSlotState,
} from './types';

export interface CirclePos {
  x: number;
  z: number;
}

/**
 * Resolves horizontal (XZ) circle collision against arena boundary walls and solid obstacles.
 * Returns the clamped position without allocating extra obstacle structures.
 */
export function resolveHorizontalCollision(
  x: number,
  y: number,
  z: number,
  radius: number,
  actorHeight: number,
  obstacles: ArenaObstacle[],
  halfW: number = ARENA_HALF_W,
  halfL: number = ARENA_HALF_L,
): CirclePos {
  let nx = Math.max(-halfW + radius, Math.min(halfW - radius, x));
  let nz = Math.max(-halfL + radius, Math.min(halfL - radius, z));

  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (!o.blocksMovement) continue;
    // Skip obstacles strictly above actor head or strictly below feet
    if (y >= o.y + o.h - 0.05) continue;
    if (y + actorHeight <= o.y + 0.05) continue;

    const halfOx = o.w * 0.5;
    const halfOz = o.d * 0.5;
    const minX = o.x - halfOx;
    const maxX = o.x + halfOx;
    const minZ = o.z - halfOz;
    const maxZ = o.z + halfOz;

    const closestX = Math.max(minX, Math.min(maxX, nx));
    const closestZ = Math.max(minZ, Math.min(maxZ, nz));

    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      if (distSq > 1e-8) {
        const dist = Math.sqrt(distSq);
        const overlap = radius - dist;
        nx += (dx / dist) * overlap;
        nz += (dz / dist) * overlap;
      } else {
        // Center is inside AABB — push out along shallowest axis
        const penLeft = Math.abs(nx - minX);
        const penRight = Math.abs(maxX - nx);
        const penFront = Math.abs(nz - minZ);
        const penBack = Math.abs(maxZ - nz);
        const minPen = Math.min(penLeft, penRight, penFront, penBack);
        if (minPen === penLeft) nx = minX - radius;
        else if (minPen === penRight) nx = maxX + radius;
        else if (minPen === penFront) nz = minZ - radius;
        else nz = maxZ + radius;
      }
    }
  }

  nx = Math.max(-halfW + radius, Math.min(halfW - radius, nx));
  nz = Math.max(-halfL + radius, Math.min(halfL - radius, nz));
  return { x: nx, z: nz };
}

/**
 * Slab ray-vs-AABB intersection returning distance t in [0, maxDist] or null if missed.
 */
export function rayIntersectsAABB(
  origin: Vec3Like,
  dir: Vec3Like,
  box: ArenaObstacle,
  maxDist: number,
): number | null {
  const minX = box.x - box.w * 0.5;
  const maxX = box.x + box.w * 0.5;
  const minY = box.y;
  const maxY = box.y + box.h;
  const minZ = box.z - box.d * 0.5;
  const maxZ = box.z + box.d * 0.5;

  let tmin = 0;
  let tmax = maxDist;

  // X slab
  if (Math.abs(dir.x) < 1e-8) {
    if (origin.x < minX || origin.x > maxX) return null;
  } else {
    const inv = 1 / dir.x;
    let t1 = (minX - origin.x) * inv;
    let t2 = (maxX - origin.x) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  // Y slab
  if (Math.abs(dir.y) < 1e-8) {
    if (origin.y < minY || origin.y > maxY) return null;
  } else {
    const inv = 1 / dir.y;
    let t1 = (minY - origin.y) * inv;
    let t2 = (maxY - origin.y) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  // Z slab
  if (Math.abs(dir.z) < 1e-8) {
    if (origin.z < minZ || origin.z > maxZ) return null;
  } else {
    const inv = 1 / dir.z;
    let t1 = (minZ - origin.z) * inv;
    let t2 = (maxZ - origin.z) * inv;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
    }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }

  if (tmin >= 0 && tmin <= maxDist) return tmin;
  if (tmax >= 0 && tmax <= maxDist) return tmax;
  return null;
}

/**
 * Checks whether a clear line of sight exists between two 3D points.
 */
export function hasLineOfSight(
  from: Vec3Like,
  to: Vec3Like,
  obstacles: ArenaObstacle[],
): boolean {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dz = to.z - from.z;
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (dist < 1e-4) return true;

  const dir = { x: dx / dist, y: dy / dist, z: dz / dist };
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (!o.blocksBullets) continue;
    const hit = rayIntersectsAABB(from, dir, o, dist - 0.12);
    if (hit !== null && hit > 0.1) return false;
  }
  return true;
}

/**
 * Computes effective weapon bloom/spread radians based on stance & recoil.
 */
export function computeWeaponSpread(
  weaponId: WeaponId,
  opts: { isMoving: boolean; isSprinting: boolean; isAirborne: boolean; isAds: boolean; recoilBloom: number },
): number {
  const spec = WEAPONS[weaponId];
  if (spec.melee) return 0;

  let spread = opts.isAds ? spec.spreadAds : spec.spreadBase;
  if (opts.isMoving) spread += opts.isAds ? spec.spreadMove * 0.35 : spec.spreadMove;
  if (opts.isSprinting) spread += spec.spreadMove * 0.65;
  if (opts.isAirborne) spread += spec.spreadAir;
  spread += opts.recoilBloom;
  return Math.min(0.11, spread);
}

/**
 * Calculates damage and kill score based on weapon and hitbox region.
 */
export function evaluateShotDamage(weaponId: WeaponId, isHeadshot: boolean): {
  damage: number;
  killScore: number;
} {
  const spec = WEAPONS[weaponId];
  return {
    damage: isHeadshot ? spec.damageHead : spec.damageBody,
    killScore: isHeadshot ? SCORE_HEADSHOT_KILL : SCORE_BODY_KILL,
  };
}

/**
 * Multi-kill streak evaluation inside a sliding time window.
 */
export function updateKillStreak(
  prevStreak: number,
  lastKillTime: number,
  nowSec: number,
  windowSec: number = MULTI_KILL_WINDOW_SEC,
): { streak: number; label: string | null } {
  const nextStreak = nowSec - lastKillTime <= windowSec ? prevStreak + 1 : 1;
  let label: string | null = null;
  if (nextStreak === 2) label = 'DOUBLE KILL!';
  else if (nextStreak === 3) label = 'TRIPLE KILL!';
  else if (nextStreak >= 4) label = 'MEGA KILL!';
  return { streak: nextStreak, label };
}

/**
 * Computes reload ammo transfer from reserve into magazine.
 */
export function applyReload(
  ammo: number,
  reserve: number,
  magSize: number,
): { ammo: number; reserve: number; reloaded: number } {
  if (magSize <= 0 || reserve <= 0 || ammo >= magSize) {
    return { ammo, reserve, reloaded: 0 };
  }
  const needed = magSize - ammo;
  const taken = Math.min(needed, reserve);
  return {
    ammo: ammo + taken,
    reserve: reserve - taken,
    reloaded: taken,
  };
}

/**
 * Cycles weapon slot forward (+1) or backward (-1) across WEAPON_ORDER.
 */
export function cycleWeapon(current: WeaponId, delta: 1 | -1): WeaponId {
  const idx = WEAPON_ORDER.indexOf(current);
  const next = (idx + delta + WEAPON_ORDER.length) % WEAPON_ORDER.length;
  return WEAPON_ORDER[next];
}

export function createInitialWeaponSlots(): WeaponSlotState[] {
  return WEAPON_ORDER.map((id) => ({
    id,
    ammo: WEAPONS[id].magSize,
    reserve: WEAPONS[id].reserveMax,
  }));
}

/**
 * Selects the spawn point farthest from the given threat position.
 */
export function pickFarthestSpawn(
  spawns: Vec3Like[],
  threat: Vec3Like,
  minDistance: number = 14,
): Vec3Like {
  if (spawns.length === 0) return { x: 0, y: 0, z: 0 };
  const scored = spawns
    .map((s) => {
      const dx = s.x - threat.x;
      const dz = s.z - threat.z;
      return { s, distSq: dx * dx + dz * dz };
    })
    .sort((a, b) => b.distSq - a.distSq);

  const farPool = scored.filter((item) => item.distSq >= minDistance * minDistance);
  const pool = farPool.length > 0 ? farPool : scored.slice(0, Math.min(3, scored.length));
  return pool[Math.floor(Math.random() * pool.length)].s;
}

/**
 * Formats seconds as MM:SS with tabular-friendly zero padding.
 */
export function formatMatchTime(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function computeMatchOutcome(
  playerScore: number,
  botScore: number,
): MatchSnapshot['outcome'] {
  if (playerScore > botScore) return 'victory';
  if (playerScore < botScore) return 'defeat';
  return 'draw';
}
