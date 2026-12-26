import test from 'node:test';
import assert from 'node:assert/strict';
import { ARENA_OBSTACLES, DIFFICULTIES, SCORE_BODY_KILL, SCORE_HEADSHOT_KILL } from './constants';
import {
  applyReload,
  computeMatchOutcome,
  computeWeaponSpread,
  cycleWeapon,
  evaluateShotDamage,
  formatMatchTime,
  hasLineOfSight,
  pickFarthestSpawn,
  rayIntersectsAABB,
  resolveHorizontalCollision,
  updateKillStreak,
} from './rules';

test('collision resolves player outside arena bounds', () => {
  const pos = resolveHorizontalCollision(40, 0, -50, 0.55, 1.85, ARENA_OBSTACLES);
  assert.ok(pos.x <= 28 - 0.55 + 1e-6);
  assert.ok(pos.z >= -34 + 0.55 - 1e-6);
});

test('collision pushes player out of solid mid pillar', () => {
  // mid_core_left sits at x=-4.8, z=0, w=2.2, d=5.6 (X: -5.9..-3.7)
  const pos = resolveHorizontalCollision(-4.8, 0, 0, 0.55, 1.85, ARENA_OBSTACLES);
  const insideX = pos.x > -5.9 && pos.x < -3.7;
  const insideZ = pos.z > -2.8 && pos.z < 2.8;
  assert.equal(insideX && insideZ, false);
});

test('rayIntersectsAABB detects hit and respects maxDist', () => {
  const box = {
    id: 'test',
    kind: 'crate' as const,
    x: 0,
    y: 0,
    z: -10,
    w: 2,
    h: 2,
    d: 2,
    blocksBullets: true,
    blocksMovement: true,
  };
  const hit = rayIntersectsAABB({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, box, 20);
  assert.ok(hit !== null && Math.abs(hit - 9) < 1e-4);

  const shortMiss = rayIntersectsAABB({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: -1 }, box, 5);
  assert.equal(shortMiss, null);
});

test('hasLineOfSight is blocked by spawn flanking cover and clear in open center lane', () => {
  // spawn_shield_sw at (-5.4,0,22.5) h=1.4 blocks low sightline through z=22.5
  assert.equal(
    hasLineOfSight({ x: -5.4, y: 0.9, z: 26 }, { x: -5.4, y: 0.9, z: 18 }, ARENA_OBSTACLES),
    false,
  );
  // Open center lane from spawn straight toward mid
  assert.equal(
    hasLineOfSight({ x: 0, y: 1.5, z: 26 }, { x: 0, y: 1.5, z: 12 }, ARENA_OBSTACLES),
    true,
  );
});

test('headshot yields +100 score and body yields +50 score', () => {
  const body = evaluateShotDamage('rifle', false);
  const head = evaluateShotDamage('rifle', true);
  assert.equal(body.killScore, SCORE_BODY_KILL);
  assert.equal(head.killScore, SCORE_HEADSHOT_KILL);
  assert.ok(head.damage > body.damage);

  const pistolHead = evaluateShotDamage('pistol', true);
  assert.equal(pistolHead.damage, 100);
});

test('multi-kill streak detects double, triple, and resets after window', () => {
  const first = updateKillStreak(0, -10, 5.0);
  assert.equal(first.streak, 1);
  assert.equal(first.label, null);

  const second = updateKillStreak(first.streak, 5.0, 7.2);
  assert.equal(second.streak, 2);
  assert.equal(second.label, 'DOUBLE KILL!');

  const third = updateKillStreak(second.streak, 7.2, 9.0);
  assert.equal(third.streak, 3);
  assert.equal(third.label, 'TRIPLE KILL!');

  const expired = updateKillStreak(third.streak, 9.0, 20.0);
  assert.equal(expired.streak, 1);
  assert.equal(expired.label, null);
});

test('reload transfers exact bullet count and melee returns 0', () => {
  const partial = applyReload(18, 45, 30);
  assert.deepEqual(partial, { ammo: 30, reserve: 33, reloaded: 12 });

  const lowReserve = applyReload(5, 7, 30);
  assert.deepEqual(lowReserve, { ammo: 12, reserve: 0, reloaded: 7 });

  const melee = applyReload(0, 0, 0);
  assert.deepEqual(melee, { ammo: 0, reserve: 0, reloaded: 0 });
});

test('weapon cycle wraps around 1-2-3 cleanly', () => {
  assert.equal(cycleWeapon('rifle', 1), 'pistol');
  assert.equal(cycleWeapon('pistol', 1), 'baton');
  assert.equal(cycleWeapon('baton', 1), 'rifle');
  assert.equal(cycleWeapon('rifle', -1), 'baton');
});

test('spread tightens while ADS and widens while sprinting/jumping', () => {
  const ads = computeWeaponSpread('rifle', {
    isMoving: false,
    isSprinting: false,
    isAirborne: false,
    isAds: true,
    recoilBloom: 0,
  });
  const runJump = computeWeaponSpread('rifle', {
    isMoving: true,
    isSprinting: true,
    isAirborne: true,
    isAds: false,
    recoilBloom: 0.01,
  });
  assert.ok(ads < runJump);
  assert.equal(
    computeWeaponSpread('baton', {
      isMoving: true,
      isSprinting: true,
      isAirborne: true,
      isAds: false,
      recoilBloom: 0.02,
    }),
    0,
  );
});

test('difficulty scaling increases bot count, HP, and speed monotonically', () => {
  assert.equal(DIFFICULTIES.easy.botCount, 4);
  assert.equal(DIFFICULTIES.normal.botCount, 5);
  assert.equal(DIFFICULTIES.hard.botCount, 6);
  assert.ok(DIFFICULTIES.easy.botMaxHp < DIFFICULTIES.normal.botMaxHp);
  assert.ok(DIFFICULTIES.normal.botMaxHp < DIFFICULTIES.hard.botMaxHp);
  assert.ok(DIFFICULTIES.easy.botSpeed < DIFFICULTIES.hard.botSpeed);
});

test('timer formatting and TDM match outcomes', () => {
  assert.equal(formatMatchTime(180), '03:00');
  assert.equal(formatMatchTime(65.2), '01:06');
  assert.equal(formatMatchTime(0), '00:00');
  assert.equal(formatMatchTime(-5), '00:00');

  assert.equal(computeMatchOutcome(450, 200), 'victory');
  assert.equal(computeMatchOutcome(100, 250), 'defeat');
  assert.equal(computeMatchOutcome(200, 200), 'draw');
});

test('pickFarthestSpawn picks spawn distant from threat', () => {
  const spawn = pickFarthestSpawn(
    [
      { x: 0, y: 0, z: 25 },
      { x: 0, y: 0, z: -28 },
    ],
    { x: 0, y: 0, z: 26 },
    20,
  );
  assert.equal(spawn.z, -28);
});
