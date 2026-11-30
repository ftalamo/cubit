import { describe, expect, it } from "vitest";
import { evaluate, validateActivity } from "@/core/activities/evaluate";
import { ACTIVITY_TYPES, type Activity } from "@/core/activities/types";
import { getPicture } from "@/content/module0/pictures";
import { bookStations, FINAL_STATION_ID, stations } from "@/content/module0/stations";

const allActivities = stations.flatMap((s) => s.activities);

/** Every picture id referenced by an activity. */
function picturesOf(a: Activity): string[] {
  const p = a.payload as Record<string, unknown>;
  const ids: string[] = [];
  const visit = (value: unknown) => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object" && "pic" in value)
      ids.push(String((value as { pic: unknown }).pic));
    else if (value && typeof value === "object" && "effect" in value)
      ids.push(String((value as { effect: unknown }).effect));
  };
  Object.values(p).forEach(visit);
  for (const key of ["scene", "outcome", "result", "ask", "counted"] as const) {
    if (typeof p[key] === "string") ids.push(p[key]);
  }
  if (a.type === "pattern-complete")
    ids.push(...a.payload.options, ...a.payload.row.filter((x): x is string => x !== null));
  if (a.type === "count-repeat") ids.push(...a.payload.row);
  if (a.type === "counter") ids.push(...a.payload.events);
  return ids;
}

/** A wrong answer for each type (must be evaluated as incorrect). */
function wrong(a: Activity): unknown {
  switch (a.type) {
    case "count-repeat":
    case "counter":
      return a.answer + 1;
    case "choose-one":
    case "find-the-bug":
    case "cause-effect":
      return "wrong";
    case "fix-sequence":
      return { stepId: a.answer.stepId, optionId: "wrong" };
    case "name-a-recipe":
      return { steps: a.answer.steps.slice(1), uses: a.answer.uses };
    case "label-boxes":
      return { placement: a.answer.placement, count: a.answer.count + 1 };
    case "sort-by-rule":
    case "match-pairs":
      return {};
    default:
      return [...a.answer].reverse().concat(["wrong"]);
  }
}

describe("Module 0 — Terraformación", () => {
  it("has 8 stations plus the grand finale, in order, unlocking stages 1–9", () => {
    expect(stations.map((s) => s.id)).toEqual([
      "s1",
      "s2",
      "s3",
      "s4",
      "s5",
      "s6",
      "s7",
      "s8",
      FINAL_STATION_ID,
    ]);
    expect(stations.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(stations.map((s) => s.islandStage)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(bookStations).toHaveLength(8);
  });

  it("gives every regular station 3–4 activities and the finale 5", () => {
    for (const s of stations) {
      if (s.id === FINAL_STATION_ID) expect(s.activities).toHaveLength(5);
      else expect(s.activities.length, s.id).toBeGreaterThanOrEqual(3);
      expect(s.activities.length).toBeLessThanOrEqual(s.id === FINAL_STATION_ID ? 5 : 4);
    }
  });

  it("uses all 16 activity types", () => {
    expect(new Set(allActivities.map((a) => a.type))).toEqual(new Set(ACTIVITY_TYPES));
  });

  it("matches the curriculum: station 0.2 is all about ordering cards", () => {
    expect(stations[1]!.activities.every((a) => a.type === "order-cards")).toBe(true);
  });

  it("has unique activity ids that belong to their station", () => {
    const ids = allActivities.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of stations) for (const a of s.activities) expect(a.stationId).toBe(s.id);
  });

  it("has a concept phrase, intro and unplugged tip for every station", () => {
    for (const s of stations) {
      expect(s.conceptPhrase.length).toBeGreaterThan(10);
      expect(s.intro.length).toBeGreaterThan(10);
      expect(s.unpluggedTip.length).toBeGreaterThan(20);
    }
  });

  it("never shows code: no Java or command words in Module 0 text", () => {
    const text = JSON.stringify(stations).toLowerCase();
    for (const banned of ["java", "cubi.", "for (", "if (", "while", "minecraft", "creeper"]) {
      expect(text).not.toContain(banned);
    }
  });
});

describe.each(allActivities.map((a) => [a.id, a] as const))("activity %s", (_id, activity) => {
  it("is consistent with its own answer", () => {
    expect(validateActivity(activity)).toEqual([]);
  });

  it("evaluates its answer as correct and a wrong answer as incorrect", () => {
    expect(evaluate(activity, activity.answer).correct).toBe(true);
    expect(evaluate(activity, wrong(activity)).correct).toBe(false);
  });

  it("has all narration lines and only known pictures", () => {
    for (const text of Object.values(activity.narration))
      expect(text.trim().length).toBeGreaterThan(5);
    for (const pic of picturesOf(activity)) expect(getPicture(pic), pic).toBeDefined();
  });
});
