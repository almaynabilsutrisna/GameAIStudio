import { DIFFICULTIES } from '../game/constants';
import { formatMatchTime } from '../game/rules';
import type { HudState } from '../game/types';

interface PauseModalProps {
  hud: HudState;
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({ hud, onResume, onRestart, onTitle }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090d14]/72 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="hud-plate w-full max-w-md rounded-xl p-7 text-center"
      >
        <div className="text-xs font-semibold tracking-[0.2em] text-amber-400 uppercase">
          {DIFFICULTIES[hud.difficulty].label} · Sisa {formatMatchTime(hud.timeRemaining)}
        </div>
        <h2 id="pause-title" className="font-display mt-1 text-5xl font-bold tracking-wide text-white uppercase">
          Jeda
        </h2>

        <div className="mt-5 grid grid-cols-3 gap-3 border-y border-slate-700/80 py-4">
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Skor</div>
            <div className="font-mono-num mt-0.5 text-2xl font-bold text-white">{hud.score}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Eliminasi</div>
            <div className="font-mono-num mt-0.5 text-2xl font-bold text-cyan-300">{hud.kills}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Headshot</div>
            <div className="font-mono-num mt-0.5 text-2xl font-bold text-amber-300">{hud.headshots}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="font-display w-full rounded-lg bg-amber-500 py-3 text-xl font-bold tracking-wider text-slate-950 uppercase transition-colors hover:bg-amber-400"
          >
            Lanjutkan
          </button>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="rounded-lg border border-slate-600 bg-slate-800/80 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
            >
              Mulai Ulang
            </button>
            <button
              type="button"
              onClick={onTitle}
              className="rounded-lg border border-slate-700 bg-slate-900/80 py-2.5 text-sm font-semibold text-slate-200 transition-colors hover:bg-slate-800"
            >
              Menu Utama
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MatchEndModalProps {
  hud: HudState;
  onPlayAgain: () => void;
  onTitle: () => void;
}

export function MatchEndModal({ hud, onPlayAgain, onTitle }: MatchEndModalProps) {
  const snap = hud.snapshot;
  if (!snap) return null;

  const accuracy = snap.shotsFired > 0 ? Math.round((snap.shotsHit / snap.shotsFired) * 100) : 0;
  const heading =
    snap.outcome === 'victory'
      ? 'Menang'
      : snap.outcome === 'defeat'
        ? 'Kalah'
        : 'Seri';
  const accentClass =
    snap.outcome === 'victory'
      ? 'text-cyan-300'
      : snap.outcome === 'defeat'
        ? 'text-red-400'
        : 'text-amber-300';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#090d14]/78 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="end-title"
        className="hud-plate w-full max-w-lg rounded-xl p-8 text-center"
      >
        <div className="text-xs font-semibold tracking-[0.2em] text-slate-400 uppercase">
          Team Deathmatch Selesai · {DIFFICULTIES[snap.difficulty].label}
        </div>
        <h2 id="end-title" className={`font-display mt-1 text-6xl font-extrabold tracking-wide uppercase ${accentClass}`}>
          {heading}
        </h2>

        <div className="mt-4 flex items-center justify-center gap-6">
          <div>
            <div className="text-xs text-cyan-300 uppercase">Anda</div>
            <div className="font-mono-num text-4xl font-bold text-white">{snap.playerScore}</div>
          </div>
          <div className="font-display text-2xl font-bold text-slate-500">VS</div>
          <div>
            <div className="text-xs text-red-400 uppercase">Bots</div>
            <div className="font-mono-num text-4xl font-bold text-white">{snap.botScore}</div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-4 gap-2 border-y border-slate-700/80 py-4">
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Kill</div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-white">{snap.kills}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Headshot</div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-amber-300">{snap.headshots}</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Akurasi</div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-cyan-300">{accuracy}%</div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400 uppercase">Rekor</div>
            <div className="font-mono-num mt-0.5 text-xl font-bold text-white">{snap.bestScore}</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="font-display flex-1 rounded-lg bg-amber-500 py-3 text-xl font-bold tracking-wider text-slate-950 uppercase transition-colors hover:bg-amber-400"
          >
            Main Lagi
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="rounded-lg border border-slate-600 bg-slate-800/80 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}
