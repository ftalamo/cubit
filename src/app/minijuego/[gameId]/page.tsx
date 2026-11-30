import { notFound } from "next/navigation";
import { MinigamePlayer } from "@/components/game/MinigamePlayer";
import { findMinigame, minigames } from "@/content/minigames";

export function generateStaticParams() {
  return minigames.map((m) => ({ gameId: m.id }));
}

export default async function MinigamePage({ params }: PageProps<"/minijuego/[gameId]">) {
  const { gameId } = await params;
  if (!findMinigame(gameId)) notFound();
  return <MinigamePlayer key={gameId} gameId={gameId} />;
}
