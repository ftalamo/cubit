"use client";

import { useState } from "react";
import { minigameOf, minigameRecordId } from "@/content/minigames";
import { stations } from "@/content/module0/stations";
import { strings } from "@/content/strings.es-CL";
import { worlds } from "@/content/worlds";
import { isModule0Done, isWorldComplete, unlockedWorlds, worldProgress } from "@/core/progress";
import { module0Completed } from "@/lib/save/saveData";
import { useSaveStore } from "@/lib/store/saveStore";
import { Card } from "./ParentsShell";
import { ProfileTabs } from "./ProfileTabs";

const t = strings.parents;

const formatDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? t.notPlayed
    : d.toLocaleDateString("es-CL", { day: "numeric", month: "short", year: "numeric" });
};

/** Per-child progress: Module 0, each world's levels and the concepts already mastered. */
export function ProgressView() {
  const profiles = useSaveStore((s) => s.profiles);
  const activeId = useSaveStore((s) => s.activeProfileId);
  const allData = useSaveStore((s) => s.data);
  const [selected, setSelected] = useState(activeId);
  const profile = profiles.find((p) => p.id === selected) ?? profiles[0];
  const data = allData[profile.id];
  const progress = data?.progress ?? {};
  const m0 = data ? module0Completed(data) : [];
  const m0Done = isModule0Done(m0, profile.skipModule0);
  const open = unlockedWorlds(worlds, progress, m0Done);
  const mastered = worlds
    .filter((w) => isWorldComplete(w, progress))
    .map((w) => w.levels[0].concept);

  return (
    <>
      <ProfileTabs profiles={profiles} selected={profile.id} onSelect={setSelected} />

      <Card title={t.concepts}>
        {mastered.length ? (
          <ul className="flex flex-wrap gap-2" data-testid="concepts">
            {mastered.map((c) => (
              <li key={c} className="rounded-full bg-cmd-move/15 px-3 py-1 font-semibold">
                ✓ {t.conceptNames[c]}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-ink/60">{t.noConcepts}</p>
        )}
      </Card>

      <Card title={t.module0} hint={profile.skipModule0 ? t.module0Skipped : undefined}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {stations.map((station) => {
            const done = m0.includes(station.id);
            return (
              <li
                key={station.id}
                data-testid={`p-station-${station.id}`}
                data-done={done}
                className="rounded-xl border border-ink/10 p-3"
              >
                <p className="font-semibold">
                  {done ? "✓" : "○"} {station.order}. {station.name}
                  <span className="ml-2 text-sm font-normal text-ink/60">
                    {done ? t.stationDone : t.stationPending}
                  </span>
                </p>
                <p className="mt-1 text-sm text-ink/70">
                  <span className="font-semibold">{t.unplugged}: </span>
                  {station.unpluggedTip}
                </p>
              </li>
            );
          })}
        </ul>
      </Card>

      {worlds.map((world) => {
        const summary = worldProgress(world, progress);
        const minigame = minigameOf(world.id);
        const mg = minigame ? progress[minigameRecordId(minigame.id)] : undefined;
        return (
          <Card
            key={world.id}
            title={t.world(world.order, world.name)}
            hint={
              open.has(world.id)
                ? t.worldSummary(summary.done, summary.total, summary.stars, summary.maxStars)
                : t.worldLocked
            }
          >
            <table className="w-full text-left text-sm" data-testid={`p-world-${world.id}`}>
              <thead className="text-ink/60">
                <tr>
                  <th className="py-1 font-semibold">{t.levelCol}</th>
                  <th className="py-1 font-semibold">{t.starsCol}</th>
                  <th className="py-1 font-semibold">{t.blocksCol}</th>
                  <th className="py-1 font-semibold">{t.dateCol}</th>
                </tr>
              </thead>
              <tbody>
                {world.levels.map((level) => {
                  const r = progress[level.id];
                  return (
                    <tr
                      key={level.id}
                      className="border-t border-ink/5"
                      data-testid={`p-${level.id}`}
                    >
                      <td className="py-1">
                        {level.isChallenge ? t.challenge : `${world.order}-${level.order}`}
                      </td>
                      <td className="py-1" aria-label={r ? `${r.stars}` : t.notPlayed}>
                        {r ? "★".repeat(r.stars) + "☆".repeat(3 - r.stars) : t.notPlayed}
                      </td>
                      <td className="py-1">{r ? r.bestBlocks : t.notPlayed}</td>
                      <td className="py-1">{r ? formatDate(r.completedAt) : t.notPlayed}</td>
                    </tr>
                  );
                })}
                {minigame ? (
                  <tr className="border-t border-ink/5">
                    <td className="py-1">
                      {t.minigame}: {minigame.name}
                    </td>
                    <td className="py-1">{mg ? "✓" : t.notPlayed}</td>
                    <td />
                    <td className="py-1">{mg ? formatDate(mg.completedAt) : t.notPlayed}</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </Card>
        );
      })}
    </>
  );
}
