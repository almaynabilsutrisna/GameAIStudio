import { DIFFICULTIES } from '../game/constants';
import type { Difficulty } from '../game/types';

interface TitleOverlayProps {
  difficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onStart: () => void;
}

const DIFF_ORDER: Difficulty[] = ['easy', 'normal', 'hard'];

export function TitleOverlay({ difficulty, onSelectDifficulty, onStart }: TitleOverlayProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Asymmetric dark scrim on left third so typography stays crisp over the bright 3D arena */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(96deg, rgba(11,15,22,0.92) 0%, rgba(11,15,22,0.74) 38%, rgba(11,15,22,0.12) 72%, rgba(11,15,22,0.22) 100%)',
        }}
      />

      {/* Main Title Lockup & Controls */}
      <div className="relative z-10 flex flex-1 items-center px-8 md:px-16">
        <div className="pointer-events-auto max-w-lg">
          {/* Custom inline SVG emblem + title lockup */}
          <div className="mb-4 flex items-center gap-3">
            <svg
              width="42"
              height="42"
              viewBox="0 0 42 42"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="21,2 38,11.5 38,30.5 21,40 4,30.5 4,11.5"
                fill="rgba(245, 158, 11, 0.16)"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              <circle cx="21" cy="21" r="7" stroke="#f8fafc" strokeWidth="2" />
              <line x1="21" y1="8" x2="21" y2="14" stroke="#f59e0b" strokeWidth="2" />
              <line x1="21" y1="28" x2="21" y2="34" stroke="#f59e0b" strokeWidth="2" />
              <line x1="8" y1="21" x2="14" y2="21" stroke="#f59e0b" strokeWidth="2" />
              <line x1="28" y1="21" x2="34" y2="21" stroke="#f59e0b" strokeWidth="2" />
              <circle cx="21" cy="21" r="2" fill="#ef4444" />
            </svg>
            <div className="text-xs font-semibold tracking-[0.22em] text-amber-400 uppercase">
              Mode Team Deathmatch · 3 Menit
            </div>
          </div>

          <h1 className="font-display text-6xl font-extrabold leading-[0.9] tracking-tight text-white uppercase md:text-7xl">
            Tactical Arena
            <span className="mt-1 block text-4xl font-bold tracking-[0.12em] text-amber-400 md:text-5xl">
              Bot Ops
            </span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Pertempuran FPS taktis 3D offline melawan squad Cyber Training Bots di arena tiga jalur. Incar kepala untuk skor critical lebih tinggi.
          </p>

          {/* Difficulty Selector */}
          <div className="mt-7">
            <div className="mb-2 text-xs font-semibold tracking-wider text-slate-300 uppercase">
              Tingkat Kesulitan Bot
            </div>
            <div
              className="inline-flex rounded-lg bg-slate-900/90 p-1"
              role="group"
              aria-label="Tingkat kesulitan bot"
            >
              {DIFF_ORDER.map((id) => {
                const cfg = DIFFICULTIES[id];
                const active = difficulty === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectDifficulty(id)}
                    className={`min-w-[92px] rounded-md px-4 py-2 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                      active
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {cfg.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-2 text-xs text-slate-300">
              {DIFFICULTIES[difficulty].subtitle}
            </div>
          </div>

          {/* Primary Start Action */}
          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="font-display inline-flex items-center gap-3 rounded-lg bg-amber-500 px-8 py-3.5 text-2xl font-bold tracking-wider text-slate-950 uppercase transition-colors hover:bg-amber-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Mulai Pertandingan</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Borderless single-line control hint */}
      <div className="relative z-10 px-8 pb-5 md:px-16">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-200 hud-text-shadow">
          <span>WASD Gerak</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>Shift Lari</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>Spasi Lompat</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>Klik Kiri Tembak</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>Klik Kanan Bidik</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>1–3 / Scroll Senjata</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>R Reload</span>
          <span aria-hidden="true" className="text-slate-400">·</span>
          <span>ESC Pause</span>
        </div>
      </div>
    </div>
  );
}
