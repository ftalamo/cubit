import { notFound } from "next/navigation";
import { LevelScreen } from "@/components/game/LevelScreen";
import { allLevels, findLevel } from "@/content/worlds";

export function generateStaticParams() {
  return allLevels.map((l) => ({ levelId: l.id }));
}

export default async function LevelPage({ params }: PageProps<"/nivel/[levelId]">) {
  const { levelId } = await params;
  if (!findLevel(levelId)) notFound();
  // Remount per level so the editor and world start fresh when moving to the next level.
  return <LevelScreen key={levelId} levelId={levelId} />;
}
