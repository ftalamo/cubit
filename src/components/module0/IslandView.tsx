import type { CSSProperties, ReactNode } from "react";

/**
 * Floating island drawn in original voxel style (SVG, 800×500). Layers are cumulative:
 * stage 0 is bare grey rock; each completed station adds its layer (1–9).
 * Layers listed in `fresh` play the terraforming pop-in animation.
 */

const pop = (delay: number): CSSProperties => ({
  transformBox: "fill-box",
  transformOrigin: "center bottom",
  animationDelay: `${delay}ms`,
});

function Layer({
  show,
  fresh,
  children,
  delay = 0,
}: {
  show: boolean;
  fresh: boolean;
  children: ReactNode;
  delay?: number;
}) {
  if (!show) return null;
  return (
    <g className={fresh ? "animate-pop-in" : undefined} style={fresh ? pop(delay) : undefined}>
      {children}
    </g>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} shapeRendering="crispEdges">
      <rect x={-6} y={-24} width={12} height={24} fill="#7a4a26" />
      <rect x={-26} y={-60} width={52} height={36} fill="#3d8b40" />
      <rect x={-18} y={-76} width={36} height={18} fill="#5cb85c" />
      <rect x={-26} y={-60} width={52} height={6} fill="#5cb85c" />
      <rect x={10} y={-50} width={10} height={10} fill="#2f6f33" />
    </g>
  );
}

function House({
  x,
  y,
  s = 1,
  roof = "#c0473a",
}: {
  x: number;
  y: number;
  s?: number;
  roof?: string;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} shapeRendering="crispEdges">
      <rect x={-34} y={-46} width={68} height={46} fill="#f1d9a8" />
      <rect x={-34} y={-6} width={68} height={6} fill="#d9b98a" />
      <polygon points="-44,-44 0,-82 44,-44" fill={roof} />
      <rect x={-8} y={-26} width={16} height={26} fill="#7a4a26" />
      <rect x={14} y={-36} width={12} height={12} fill="#9ed6ff" />
      <rect x={-26} y={-36} width={12} height={12} fill="#9ed6ff" />
    </g>
  );
}

export interface IslandViewProps {
  /** Island stages already unlocked (1–9). */
  stages: ReadonlySet<number>;
  /** Stages that just appeared: animate them. */
  fresh?: ReadonlySet<number>;
}

export function IslandView({ stages, fresh = new Set() }: IslandViewProps) {
  const has = (n: number) => stages.has(n);
  const isFresh = (n: number) => fresh.has(n);
  const green = has(1);

  return (
    <svg viewBox="0 0 800 500" className="h-full w-full" role="img" aria-label="La isla de Cubi">
      <defs>
        <radialGradient id="portal-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#f5e1ff" />
          <stop offset="60%" stopColor="#b57cf2" />
          <stop offset="100%" stopColor="#6d3fb8" />
        </radialGradient>
      </defs>

      {/* Underside rock */}
      <polygon
        points="70,280 730,280 705,350 610,410 500,455 400,490 300,455 185,405 100,345"
        fill="#7d8690"
      />
      <polygon points="300,455 400,490 500,455 440,470 400,500 360,470" fill="#5e666f" />
      {/* Soil band under the grass */}
      <Layer show={green} fresh={isFresh(1)}>
        <polygon points="70,280 730,280 718,318 82,318" fill="#a86b3c" />
        <rect x={150} y={300} width={14} height={10} fill="#7a4a26" />
        <rect x={420} y={296} width={18} height={10} fill="#7a4a26" />
        <rect x={620} y={304} width={14} height={8} fill="#7a4a26" />
      </Layer>
      {/* Top surface */}
      <ellipse cx={400} cy={280} rx={330} ry={72} fill={green ? "#5cb85c" : "#9aa3ad"} />
      <ellipse cx={400} cy={272} rx={312} ry={60} fill={green ? "#6cc76c" : "#b4bcc4"} />

      {/* 2: trees */}
      <Layer show={has(2)} fresh={isFresh(2)}>
        <Tree x={130} y={268} />
        <Tree x={205} y={236} s={0.85} />
        <Tree x={660} y={262} s={0.95} />
      </Layer>

      {/* 3: path and fence */}
      <Layer show={has(3)} fresh={isFresh(3)}>
        {[160, 220, 280, 340, 400, 460].map((x) => (
          <rect
            key={x}
            x={x}
            y={322 - Math.abs(x - 310) / 12}
            width={34}
            height={12}
            rx={3}
            fill="#f1d58a"
          />
        ))}
        {[480, 510, 540, 570].map((x) => (
          <rect key={x} x={x} y={214} width={6} height={22} fill="#8a5a2b" />
        ))}
        <rect x={476} y={220} width={102} height={4} fill="#b07a43" />
      </Layer>

      {/* 4: river, waterfall and bridge */}
      <Layer show={has(4)} fresh={isFresh(4)}>
        <polygon points="520,222 560,222 575,345 535,345" fill="#3a8fd9" />
        <rect x={538} y={345} width={36} height={110} fill="#3a8fd9" opacity={0.85} />
        <rect x={548} y={350} width={6} height={90} fill="#9ed6ff" opacity={0.8} />
        <rect x={510} y={296} width={80} height={10} fill="#b07a43" />
        <rect x={510} y={310} width={80} height={10} fill="#9a6535" />
      </Layer>

      {/* 5: windmill and lamps */}
      <Layer show={has(5)} fresh={isFresh(5)}>
        <g transform="translate(300 232)">
          <polygon points="-16,0 16,0 10,-70 -10,-70" fill="#d9d2c3" />
          <g
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            className="motion-safe:animate-[spin_6s_linear_infinite]"
          >
            <rect x={-4} y={-118} width={8} height={48} fill="#b07a43" />
            <rect x={-4} y={-70} width={8} height={48} fill="#b07a43" />
            <rect x={-48} y={-74} width={48} height={8} fill="#b07a43" />
            <rect x={0} y={-74} width={48} height={8} fill="#b07a43" />
          </g>
          <rect x={-6} y={-76} width={12} height={12} fill="#7a4a26" />
        </g>
        {[95, 705].map((x) => (
          <g key={x} transform={`translate(${x} 292)`}>
            <rect x={-3} y={-40} width={6} height={40} fill="#4a4f55" />
            <rect
              x={-9}
              y={-52}
              width={18}
              height={14}
              fill="#ffd23f"
              className="motion-safe:animate-glow"
            />
          </g>
        ))}
      </Layer>

      {/* 6: repaired house */}
      <Layer show={has(6)} fresh={isFresh(6)}>
        <House x={440} y={232} />
      </Layer>

      {/* 7: village */}
      <Layer show={has(7)} fresh={isFresh(7)}>
        <House x={370} y={224} s={0.7} roof="#3a7bd5" />
        <House x={610} y={232} s={0.7} roof="#8e5cc8" />
      </Layer>

      {/* 8: storehouse and chest */}
      <Layer show={has(8)} fresh={isFresh(8)}>
        <g transform="translate(230 286)" shapeRendering="crispEdges">
          <rect x={-22} y={-26} width={44} height={26} fill="#6b4423" />
          <rect x={-20} y={-24} width={40} height={10} fill="#b07a43" />
          <rect x={-4} y={-18} width={8} height={10} fill="#ffd23f" />
        </g>
        <g transform="translate(700 228)" shapeRendering="crispEdges">
          <rect x={-30} y={-40} width={60} height={40} fill="#b07a43" />
          <polygon points="-36,-38 0,-60 36,-38" fill="#8a5a2b" />
          <rect x={-10} y={-24} width={20} height={24} fill="#6b4423" />
        </g>
      </Layer>

      {/* 9: portal */}
      {has(9) ? (
        <g
          className={isFresh(9) ? "animate-pop-in" : undefined}
          style={isFresh(9) ? pop(0) : undefined}
        >
          <ellipse
            cx={400}
            cy={110}
            rx={70}
            ry={82}
            fill="url(#portal-glow)"
            className="motion-safe:animate-glow"
          />
          <ellipse
            cx={400}
            cy={110}
            rx={70}
            ry={82}
            fill="none"
            stroke="#4a2a85"
            strokeWidth={12}
          />
          {[
            [320, 60],
            [478, 70],
            [330, 170],
            [470, 160],
          ].map(([x, y]) => (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={10}
              height={10}
              fill="#ffd23f"
              className="motion-safe:animate-pulse"
            />
          ))}
        </g>
      ) : (
        <ellipse
          cx={400}
          cy={110}
          rx={70}
          ry={82}
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.6}
          strokeWidth={6}
          strokeDasharray="14 12"
        />
      )}
    </svg>
  );
}
