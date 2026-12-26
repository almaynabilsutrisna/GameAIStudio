import { ARENA_HALF_L, ARENA_HALF_W, ARENA_OBSTACLES } from '../game/constants';
import type { MinimapBot } from '../game/types';

interface MinimapProps {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  bots: MinimapBot[];
}

export function Minimap({ playerX, playerZ, playerYaw, bots }: MinimapProps) {
  const width = 124;
  const height = 148;
  const toX = (wx: number) => ((wx + ARENA_HALF_W) / (ARENA_HALF_W * 2)) * width;
  const toY = (wz: number) => ((wz + ARENA_HALF_L) / (ARENA_HALF_L * 2)) * height;
  const scaleX = width / (ARENA_HALF_W * 2);
  const scaleY = height / (ARENA_HALF_L * 2);

  const px = toX(playerX);
  const py = toY(playerZ);
  // Three.js camera forward at yaw=0 is -Z (up on minimap)
  const headingDeg = (-playerYaw * 180) / Math.PI;

  return (
    <div
      className="hud-plate rounded-lg p-2"
      aria-label="Peta taktis arena"
    >
      <div className="mb-1 flex items-center justify-between text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
        <span>Radar</span>
        <span className="font-mono-num text-slate-400">
          {bots.filter((b) => b.alive).length} BOT
        </span>
      </div>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block rounded bg-[#141b24]"
      >
        {/* Subtle lane center line */}
        <line
          x1={0}
          y1={height / 2}
          x2={width}
          y2={height / 2}
          stroke="rgba(245, 158, 11, 0.25)"
          strokeWidth={1}
          strokeDasharray="3 3"
        />

        {/* Real arena obstacles */}
        {ARENA_OBSTACLES.filter((o) => o.blocksMovement).map((o) => {
          const fill =
            o.kind === 'containerBlue'
              ? '#3b6d96'
              : o.kind === 'containerOrange'
                ? '#c9742a'
                : o.kind === 'crate'
                  ? '#9c784c'
                  : '#5a6573';
          return (
            <rect
              key={o.id}
              x={toX(o.x - o.w / 2)}
              y={toY(o.z - o.d / 2)}
              width={Math.max(2, o.w * scaleX)}
              height={Math.max(2, o.d * scaleY)}
              fill={fill}
              opacity={0.9}
              rx={0.5}
            />
          );
        })}

        {/* Active bot blips */}
        {bots.map((bot, idx) =>
          bot.alive ? (
            <circle
              key={idx}
              cx={toX(bot.x)}
              cy={toY(bot.z)}
              r={bot.alerted ? 4.2 : 3.2}
              fill={bot.alerted ? '#ff3b30' : '#dc2626'}
              stroke="#0b0f16"
              strokeWidth={1}
            />
          ) : null,
        )}

        {/* Player facing chevron */}
        <g transform={`translate(${px}, ${py}) rotate(${headingDeg})`}>
          <polygon points="0,-14 -7,0 7,0" fill="rgba(34, 211, 238, 0.16)" />
          <polygon
            points="0,-6 -4.5,4.5 0,2.2 4.5,4.5"
            fill="#22d3ee"
            stroke="#0b0f16"
            strokeWidth={1}
          />
        </g>
      </svg>
    </div>
  );
}
