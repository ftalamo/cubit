import { notFound } from "next/navigation";
import { StationPlayer } from "@/components/module0/StationPlayer";
import { findStation, stations } from "@/content/module0/stations";

export function generateStaticParams() {
  return stations.map((s) => ({ stationId: s.id }));
}

export default async function StationPage({ params }: PageProps<"/isla/[stationId]">) {
  const { stationId } = await params;
  if (!findStation(stationId)) notFound();
  return <StationPlayer stationId={stationId} />;
}
