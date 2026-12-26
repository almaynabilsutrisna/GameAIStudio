import { useEffect, useRef, useState } from 'react';
import { PlayingHud } from './components/PlayingHud';
import { MatchEndModal, PauseModal } from './components/StatusModals';
import { TitleOverlay } from './components/TitleOverlay';
import { MATCH_DURATION_SEC, WEAPONS } from './game/constants';
import { TacticalFpsEngine } from './game/engine';
import { createInitialWeaponSlots } from './game/rules';
import type { HudState } from './game/types';

const INITIAL_HUD: HudState = {
  phase: 'title',
  difficulty: 'normal',
  hp: 100,
  maxHp: 100,
  score: 0,
  botScore: 0,
  kills: 0,
  deaths: 0,
  headshots: 0,
  timeRemaining: MATCH_DURATION_SEC,
  weaponId: 'rifle',
  ammo: WEAPONS.rifle.magSize,
  magSize: WEAPONS.rifle.magSize,
  reserve: WEAPONS.rifle.reserveMax,
  isReloading: false,
  reloadProgress: 0,
  isAds: false,
  isSprinting: false,
  crosshairSpread: 4,
  hitmarkerKind: 'none',
  damageFlash: 0,
  damageAngle: null,
  playerX: 0,
  playerZ: 28.5,
  playerYaw: 0,
  minimapBots: [],
  callout: null,
  muted: false,
  pointerLocked: false,
  slots: createInitialWeaponSlots(),
  snapshot: null,
  respawnTimer: 0,
};

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<TacticalFpsEngine | null>(null);
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new TacticalFpsEngine(container, (nextState) => {
      setHud(nextState);
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startMatch('normal');
    }

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#141921]">
      {/* Dedicated isolated WebGL canvas container — never re-mounted on HUD updates */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {hud.phase === 'title' && (
        <TitleOverlay
          difficulty={hud.difficulty}
          onSelectDifficulty={(diff) => engineRef.current?.setDifficulty(diff)}
          onStart={() => engineRef.current?.startMatch(hud.difficulty)}
        />
      )}

      {(hud.phase === 'playing' || hud.phase === 'paused') && (
        <PlayingHud
          hud={hud}
          onSelectWeapon={(id) => engineRef.current?.selectWeapon(id)}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onPause={() => engineRef.current?.pauseMatch()}
          onRestart={() => engineRef.current?.startMatch(hud.difficulty)}
          onLockPointer={() => engineRef.current?.requestPointerLockSafe()}
        />
      )}

      {hud.phase === 'paused' && (
        <PauseModal
          hud={hud}
          onResume={() => engineRef.current?.resumeMatch()}
          onRestart={() => engineRef.current?.startMatch(hud.difficulty)}
          onTitle={() => engineRef.current?.returnToTitle()}
        />
      )}

      {hud.phase === 'gameover' && (
        <MatchEndModal
          hud={hud}
          onPlayAgain={() => engineRef.current?.startMatch(hud.difficulty)}
          onTitle={() => engineRef.current?.returnToTitle()}
        />
      )}
    </div>
  );
}
