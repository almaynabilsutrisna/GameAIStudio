import * as THREE from 'three';
import type { BotPolicy, WeaponId } from './types';

export interface BotRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  muzzlePoint: THREE.Object3D;
  telegraphLine: THREE.Line;
  telegraphMat: THREE.LineBasicMaterial;
  armorMat: THREE.MeshStandardMaterial;
  glowMat: THREE.MeshStandardMaterial;
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  hitMeshes: THREE.Object3D[];
}

export interface WeaponViewRig {
  container: THREE.Group;
  models: Record<WeaponId, THREE.Group>;
  muzzlePoints: Record<WeaponId, THREE.Object3D>;
  magMeshes: Partial<Record<WeaponId, THREE.Mesh>>;
  muzzleFlashMesh: THREE.Mesh;
  muzzleFlashLight: THREE.PointLight;
  batonGlowMat: THREE.MeshStandardMaterial;
}

const SHARED_BOX = new THREE.BoxGeometry(1, 1, 1);

/**
 * Builds a composite multi-part Cyber Training Bot with distinct head/body hitboxes.
 * Bottom-center pivot sits flush on y = 0.
 */
export function buildBotRig(
  botId: number,
  policy: BotPolicy,
  shadowTex: THREE.CanvasTexture,
  castShadow: boolean,
): BotRig {
  const root = new THREE.Group();
  root.userData.botId = botId;

  // Color variation per policy while staying strongly readable crimson red
  const primaryHex = policy === 'aggressor' ? 0xd82828 : policy === 'marksman' ? 0xbd263d : 0xe03d24;
  const glowHex = policy === 'aggressor' ? 0xff4526 : policy === 'marksman' ? 0xff2f6d : 0xff6229;

  const armorMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    roughness: 0.36,
    metalness: 0.62,
  });
  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x222831,
    roughness: 0.72,
    metalness: 0.35,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.85,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowHex,
    emissive: glowHex,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });

  // Ground contact shadow disc
  const shadowPlane = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 16),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.6, depthWrite: false }),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  root.add(shadowPlane);

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const hitMeshes: THREE.Object3D[] = [];
  const tagHit = (obj: THREE.Object3D, hitbox: 'head' | 'body') => {
    obj.userData.botId = botId;
    obj.userData.hitbox = hitbox;
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = castShadow;
      obj.receiveShadow = false;
    }
    hitMeshes.push(obj);
  };

  // Legs (articulated at hip y = 0.84)
  const legGeo = new THREE.BoxGeometry(0.22, 0.72, 0.24);
  const footGeo = new THREE.BoxGeometry(0.25, 0.12, 0.38);

  const leftLeg = new THREE.Mesh(legGeo, chassisMat);
  leftLeg.position.set(-0.2, 0.44, 0);
  const leftShin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.27), armorMat);
  leftShin.position.set(0, -0.06, 0.03);
  leftLeg.add(leftShin);
  const leftFoot = new THREE.Mesh(footGeo, trimMat);
  leftFoot.position.set(0, -0.36, 0.07);
  leftLeg.add(leftFoot);
  tagHit(leftLeg, 'body');
  tagHit(leftShin, 'body');
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Mesh(legGeo, chassisMat);
  rightLeg.position.set(0.2, 0.44, 0);
  const rightShin = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.27), armorMat);
  rightShin.position.set(0, -0.06, 0.03);
  rightLeg.add(rightShin);
  const rightFoot = new THREE.Mesh(footGeo, trimMat);
  rightFoot.position.set(0, -0.36, 0.07);
  rightLeg.add(rightFoot);
  tagHit(rightLeg, 'body');
  tagHit(rightShin, 'body');
  bodyPivot.add(rightLeg);

  // Pelvis / Waist core
  const waist = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.3), chassisMat);
  waist.position.set(0, 0.9, 0);
  tagHit(waist, 'body');
  bodyPivot.add(waist);

  // Armored Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.38), armorMat);
  torso.position.set(0, 1.3, 0);
  tagHit(torso, 'body');
  bodyPivot.add(torso);

  // Chest core plate + glowing reactor
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, 0.1), chassisMat);
  chestPlate.position.set(0, 1.34, 0.2);
  tagHit(chestPlate, 'body');
  bodyPivot.add(chestPlate);

  const reactor = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.08, 12), glowMat);
  reactor.rotation.x = Math.PI / 2;
  reactor.position.set(0, 1.35, 0.23);
  bodyPivot.add(reactor);

  // Shoulder pauldrons
  const pauldronGeo = new THREE.BoxGeometry(0.28, 0.22, 0.42);
  const leftPauldron = new THREE.Mesh(pauldronGeo, trimMat);
  leftPauldron.position.set(-0.46, 1.54, 0);
  tagHit(leftPauldron, 'body');
  bodyPivot.add(leftPauldron);

  const rightPauldron = new THREE.Mesh(pauldronGeo, trimMat);
  rightPauldron.position.set(0.46, 1.54, 0);
  tagHit(rightPauldron, 'body');
  bodyPivot.add(rightPauldron);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.48, 1.44, 0);
  const lUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.2), chassisMat);
  lUpper.position.set(0, -0.26, 0.04);
  leftArm.add(lUpper);
  tagHit(lUpper, 'body');
  bodyPivot.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.48, 1.44, 0);
  const rUpper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.2), chassisMat);
  rUpper.position.set(0, -0.18, 0.08);
  rUpper.rotation.x = -0.45;
  rightArm.add(rUpper);
  const blaster = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.56), chassisMat);
  blaster.position.set(0, -0.16, 0.44);
  rightArm.add(blaster);
  const blasterTip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), glowMat);
  blasterTip.position.set(0, -0.16, 0.72);
  rightArm.add(blasterTip);
  tagHit(rUpper, 'body');
  tagHit(blaster, 'body');

  const muzzlePoint = new THREE.Object3D();
  muzzlePoint.position.set(0, -0.16, 0.78);
  rightArm.add(muzzlePoint);
  bodyPivot.add(rightArm);

  // Head Group (generous crisp headshot hitbox with glowing crimson visor)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.84, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.14, 8), chassisMat);
  neck.position.y = -0.18;
  headGroup.add(neck);

  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), armorMat);
  tagHit(helmet, 'head');
  headGroup.add(helmet);

  const helmetCrown = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.44), trimMat);
  helmetCrown.position.y = 0.22;
  tagHit(helmetCrown, 'head');
  headGroup.add(helmetCrown);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.08), glowMat);
  visor.position.set(0, 0.03, 0.2);
  tagHit(visor, 'head');
  headGroup.add(visor);

  // Antenna fin accent
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.24, 6), trimMat);
  antenna.position.set(0.17, 0.28, -0.1);
  headGroup.add(antenna);

  // Slightly oversized invisible head hitbox sphere makes crisp tactical flick headshots feel great
  const headHitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 8, 8),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  headHitSphere.position.set(0, 0.02, 0);
  tagHit(headHitSphere, 'head');
  headGroup.add(headHitSphere);

  bodyPivot.add(headGroup);

  // Floating overhead HP bar (tiny, crisp, unintrusive)
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, 2.38, 0);
  const hpBg = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.1),
    new THREE.MeshBasicMaterial({ color: 0x0b0f16, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
  );
  hpBarGroup.add(hpBg);

  const hpFillGeo = new THREE.PlaneGeometry(0.78, 0.06);
  hpFillGeo.translate(0.39, 0, 0); // anchor left edge for clean scale.x
  const hpBarFill = new THREE.Mesh(
    hpFillGeo,
    new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }),
  );
  hpBarFill.position.set(-0.39, 0, 0.005);
  hpBarGroup.add(hpBarFill);
  root.add(hpBarGroup);

  // Attack Telegraph Laser Sight (hidden unless charging a shot)
  const lineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0, 1),
  ]);
  const telegraphMat = new THREE.LineBasicMaterial({
    color: 0xff3b30,
    transparent: true,
    opacity: 0.0,
  });
  const telegraphLine = new THREE.Line(lineGeo, telegraphMat);
  telegraphLine.frustumCulled = false;

  return {
    root,
    bodyPivot,
    headGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    muzzlePoint,
    telegraphLine,
    telegraphMat,
    armorMat,
    glowMat,
    hpBarFill,
    hpBarGroup,
    hitMeshes,
  };
}

/**
 * Builds 3 distinct composite 3D weapon viewmodels attached to the FPS camera rig.
 */
export function buildWeaponViewmodels(): WeaponViewRig {
  const container = new THREE.Group();

  const matteSteel = new THREE.MeshStandardMaterial({ color: 0x242a33, roughness: 0.62, metalness: 0.55 });
  const brushedMetal = new THREE.MeshStandardMaterial({ color: 0x525e6e, roughness: 0.28, metalness: 0.85 });
  const polymer = new THREE.MeshStandardMaterial({ color: 0x1a1f26, roughness: 0.82, metalness: 0.1 });
  const amberAccent = new THREE.MeshStandardMaterial({ color: 0xe58e26, roughness: 0.42, metalness: 0.2 });
  const cyanGlow = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });
  const opticGlass = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.36,
    roughness: 0.08,
    metalness: 0.2,
  });

  // 1. Assault Pulse Rifle
  const rifle = new THREE.Group();
  const rBody = new THREE.Mesh(SHARED_BOX, matteSteel);
  rBody.scale.set(0.085, 0.11, 0.56);
  rifle.add(rBody);

  const rTopRail = new THREE.Mesh(SHARED_BOX, brushedMetal);
  rTopRail.scale.set(0.056, 0.025, 0.5);
  rTopRail.position.set(0, 0.065, -0.02);
  rifle.add(rTopRail);

  const rShroud = new THREE.Mesh(SHARED_BOX, polymer);
  rShroud.scale.set(0.072, 0.078, 0.28);
  rShroud.position.set(0, -0.008, -0.28);
  rifle.add(rShroud);

  const rBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.24, 10), brushedMetal);
  rBarrel.rotation.x = Math.PI / 2;
  rBarrel.position.set(0, 0.01, -0.46);
  rifle.add(rBarrel);

  const rPulseStrip = new THREE.Mesh(SHARED_BOX, cyanGlow);
  rPulseStrip.scale.set(0.09, 0.014, 0.22);
  rPulseStrip.position.set(0, 0.012, -0.14);
  rifle.add(rPulseStrip);

  const rAmberTrim = new THREE.Mesh(SHARED_BOX, amberAccent);
  rAmberTrim.scale.set(0.09, 0.024, 0.08);
  rAmberTrim.position.set(0, -0.02, 0.06);
  rifle.add(rAmberTrim);

  // Holo sight frame + glass
  const rSightBase = new THREE.Mesh(SHARED_BOX, polymer);
  rSightBase.scale.set(0.058, 0.026, 0.11);
  rSightBase.position.set(0, 0.086, 0.06);
  rifle.add(rSightBase);
  const rSightL = new THREE.Mesh(SHARED_BOX, polymer);
  rSightL.scale.set(0.01, 0.055, 0.07);
  rSightL.position.set(-0.026, 0.12, 0.06);
  rifle.add(rSightL);
  const rSightR = new THREE.Mesh(SHARED_BOX, polymer);
  rSightR.scale.set(0.01, 0.055, 0.07);
  rSightR.position.set(0.026, 0.12, 0.06);
  rifle.add(rSightR);
  const rSightGlass = new THREE.Mesh(SHARED_BOX, opticGlass);
  rSightGlass.scale.set(0.044, 0.045, 0.008);
  rSightGlass.position.set(0, 0.12, 0.06);
  rifle.add(rSightGlass);
  const rSightDot = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
  rSightDot.position.set(0, 0.12, 0.06);
  rifle.add(rSightDot);

  // Magazine
  const rMag = new THREE.Mesh(SHARED_BOX, polymer);
  rMag.scale.set(0.048, 0.19, 0.08);
  rMag.position.set(0, -0.12, -0.06);
  rMag.rotation.x = 0.16;
  rifle.add(rMag);

  // Stock & grip
  const rGrip = new THREE.Mesh(SHARED_BOX, polymer);
  rGrip.scale.set(0.052, 0.14, 0.065);
  rGrip.position.set(0, -0.1, 0.14);
  rGrip.rotation.x = -0.22;
  rifle.add(rGrip);

  const rifleMuzzle = new THREE.Object3D();
  rifleMuzzle.position.set(0, 0.012, -0.6);
  rifle.add(rifleMuzzle);

  // 2. Tactical Pistol
  const pistol = new THREE.Group();
  const pSlide = new THREE.Mesh(SHARED_BOX, brushedMetal);
  pSlide.scale.set(0.052, 0.058, 0.28);
  pSlide.position.set(0, 0.032, -0.06);
  pistol.add(pSlide);

  const pFrame = new THREE.Mesh(SHARED_BOX, polymer);
  pFrame.scale.set(0.048, 0.04, 0.25);
  pFrame.position.set(0, -0.01, -0.045);
  pistol.add(pFrame);

  const pStrip = new THREE.Mesh(SHARED_BOX, amberAccent);
  pStrip.scale.set(0.056, 0.01, 0.09);
  pStrip.position.set(0, 0.036, -0.14);
  pistol.add(pStrip);

  const pBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8), matteSteel);
  pBarrel.rotation.x = Math.PI / 2;
  pBarrel.position.set(0, 0.032, -0.22);
  pistol.add(pBarrel);

  const pGrip = new THREE.Mesh(SHARED_BOX, polymer);
  pGrip.scale.set(0.044, 0.15, 0.064);
  pGrip.position.set(0, -0.085, 0.05);
  pGrip.rotation.x = -0.24;
  pistol.add(pGrip);

  const pMag = new THREE.Mesh(SHARED_BOX, matteSteel);
  pMag.scale.set(0.034, 0.04, 0.05);
  pMag.position.set(0, -0.155, 0.068);
  pistol.add(pMag);

  const pRearSight = new THREE.Mesh(SHARED_BOX, cyanGlow);
  pRearSight.scale.set(0.034, 0.014, 0.016);
  pRearSight.position.set(0, 0.066, 0.06);
  pistol.add(pRearSight);

  const pFrontSight = new THREE.Mesh(SHARED_BOX, cyanGlow);
  pFrontSight.scale.set(0.01, 0.016, 0.016);
  pFrontSight.position.set(0, 0.068, -0.185);
  pistol.add(pFrontSight);

  const pistolMuzzle = new THREE.Object3D();
  pistolMuzzle.position.set(0, 0.032, -0.26);
  pistol.add(pistolMuzzle);

  // 3. Energy Baton (Melee)
  const baton = new THREE.Group();
  const batonGlowMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x06b6d4,
    emissiveIntensity: 2.5,
    roughness: 0.15,
    metalness: 0.2,
  });

  const bHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.24, 10), polymer);
  bHandle.position.set(0, -0.08, 0);
  baton.add(bHandle);

  const bCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.065, 10), brushedMetal);
  bCollar.position.set(0, 0.05, 0);
  baton.add(bCollar);

  const bGuard = new THREE.Mesh(SHARED_BOX, amberAccent);
  bGuard.scale.set(0.09, 0.018, 0.04);
  bGuard.position.set(0, 0.04, 0);
  baton.add(bGuard);

  const bCore = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.34, 10), batonGlowMat);
  bCore.position.set(0, 0.24, 0);
  baton.add(bCore);

  const bTip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.065, 10), batonGlowMat);
  bTip.position.set(0, 0.44, 0);
  baton.add(bTip);

  baton.rotation.set(-0.22, 0.15, 0.38);

  const batonMuzzle = new THREE.Object3D();
  batonMuzzle.position.set(0, 0.36, 0);
  baton.add(batonMuzzle);

  // Muzzle flash sprite-like star mesh + short point light
  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const muzzleFlashMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flashMat);
  muzzleFlashMesh.visible = false;

  const muzzleFlashLight = new THREE.PointLight(0xffb74d, 0, 8, 2);

  container.add(rifle, pistol, baton, muzzleFlashMesh, muzzleFlashLight);
  pistol.visible = false;
  baton.visible = false;

  return {
    container,
    models: { rifle, pistol, baton },
    muzzlePoints: { rifle: rifleMuzzle, pistol: pistolMuzzle, baton: batonMuzzle },
    magMeshes: { rifle: rMag, pistol: pMag },
    muzzleFlashMesh,
    muzzleFlashLight,
    batonGlowMat,
  };
}
