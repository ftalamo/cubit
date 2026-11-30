/** Goal flag (original pixel sprite). */
export function FlagSprite({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x={4} y={1} width={1} height={14} fill="#4a4f55" />
      <rect x={5} y={2} width={8} height={5} fill="#ffd23f" />
      <rect x={5} y={2} width={2} height={2} fill="#e5484d" />
      <rect x={9} y={2} width={2} height={2} fill="#e5484d" />
      <rect x={7} y={4} width={2} height={2} fill="#e5484d" />
      <rect x={11} y={4} width={2} height={2} fill="#e5484d" />
      <rect x={2} y={14} width={5} height={1} fill="#5e666f" />
    </svg>
  );
}
