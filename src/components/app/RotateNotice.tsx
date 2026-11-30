import { strings } from "@/content/strings.es-CL";

/** Shown by CSS only on touch devices held in portrait (see .rotate-notice in globals.css). */
export function RotateNotice() {
  return (
    <div className="rotate-notice" role="alert" data-testid="rotate-notice">
      <svg
        viewBox="0 0 16 16"
        width={120}
        height={120}
        shapeRendering="crispEdges"
        aria-hidden="true"
        className="rotate-notice__device"
      >
        <rect x={4} y={1} width={8} height={14} fill="#13293d" />
        <rect x={5} y={2} width={6} height={11} fill="#2ec4b6" />
        <rect x={7} y={13} width={2} height={1} fill="#9ff7ff" />
      </svg>
      <p className="text-4xl font-black text-ink">{strings.rotate.title}</p>
      <p className="text-xl font-bold text-ink/80">{strings.rotate.hint}</p>
    </div>
  );
}
