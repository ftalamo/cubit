import { stations } from "@/content/module0/stations";
import { strings } from "@/content/strings.es-CL";
import { worlds } from "@/content/worlds";
import { Card } from "./ParentsShell";

const g = strings.parents.guide;

/** "Cómo acompañar": questions to ask while playing and the unplugged activities. */
export function GuideView() {
  return (
    <>
      <Card title={strings.parents.tabs.guide}>
        <p>{g.intro}</p>
        <ul className="mt-3 list-disc space-y-1 pl-6">
          {g.general.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </Card>
      <Card title={g.worldsTitle}>
        <ul className="space-y-2">
          {worlds.map((w) => (
            <li key={w.id}>
              <span className="font-semibold">{strings.parents.world(w.order, w.name)}: </span>
              {g.worlds[w.id as keyof typeof g.worlds]}
            </li>
          ))}
        </ul>
      </Card>
      <Card title={g.unpluggedTitle}>
        <ol className="space-y-2">
          {stations.map((s) => (
            <li key={s.id}>
              <span className="font-semibold">
                {s.order}. {s.name}:{" "}
              </span>
              {s.unpluggedTip}
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}
