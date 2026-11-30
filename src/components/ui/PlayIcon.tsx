/** Pixel-style "play" triangle icon. */
export function PlayIcon({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="1" width="2" height="10" fill="currentColor" />
      <rect x="4" y="2" width="2" height="8" fill="currentColor" />
      <rect x="6" y="3" width="2" height="6" fill="currentColor" />
      <rect x="8" y="4" width="2" height="4" fill="currentColor" />
      <rect x="10" y="5" width="1" height="2" fill="currentColor" />
    </svg>
  );
}
