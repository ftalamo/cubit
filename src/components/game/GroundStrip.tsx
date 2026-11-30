/** Decorative row of original grass-over-dirt blocks, tiled with an SVG pattern. */
export function GroundStrip({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width="100%"
      height="100%"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
    >
      <defs>
        <pattern id="grass-block" width="64" height="64" patternUnits="userSpaceOnUse">
          <g transform="scale(4)">
            <rect width="16" height="16" fill="#a86b3c" />
            <rect y="0" width="16" height="4" fill="#5cb85c" />
            <rect y="4" width="16" height="1" fill="#3d8b40" />
            <rect x="2" y="4" width="2" height="2" fill="#5cb85c" />
            <rect x="9" y="4" width="3" height="2" fill="#5cb85c" />
            <rect x="3" y="9" width="2" height="2" fill="#7a4a26" />
            <rect x="10" y="12" width="2" height="1" fill="#7a4a26" />
            <rect x="12" y="7" width="1" height="2" fill="#c08452" />
            <rect x="6" y="13" width="1" height="1" fill="#c08452" />
            <rect x="0" y="0" width="16" height="1" fill="#7dd87d" />
            <rect x="15" y="0" width="1" height="16" fill="#000" opacity="0.12" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#grass-block)" />
    </svg>
  );
}
