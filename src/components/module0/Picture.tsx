import { BlockTile } from "@/components/game/BlockTile";
import { GemIcon } from "@/components/game/GemIcon";
import { getPicture } from "@/content/module0/pictures";

/** Renders a picture from the Module 0 catalog (emoji pictogram, block tile or gem). */
export function Picture({ id, size = 64 }: { id: string; size?: number }) {
  const pic = getPicture(id);
  if (!pic) return null;
  if (pic.block) return <BlockTile block={pic.block} size={size} />;
  if (pic.gem) return <GemIcon color={pic.gem} size={size} />;
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center leading-none select-none"
      style={{ fontSize: size * 0.82, width: size, height: size }}
    >
      {pic.emoji}
    </span>
  );
}

export function pictureSay(id: string): string {
  return getPicture(id)?.say ?? "";
}
