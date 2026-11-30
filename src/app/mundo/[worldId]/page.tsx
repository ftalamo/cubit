import { notFound } from "next/navigation";
import { WorldScreen } from "@/components/game/WorldScreen";
import { findWorld, worlds } from "@/content/worlds";

export function generateStaticParams() {
  return worlds.map((w) => ({ worldId: w.id }));
}

export default async function WorldPage({ params }: PageProps<"/mundo/[worldId]">) {
  const { worldId } = await params;
  if (!findWorld(worldId)) notFound();
  return <WorldScreen worldId={worldId} />;
}
