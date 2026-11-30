import type { Activity, ActivityType, AnswerOf, Card } from "./types";

export type FeedbackId = "correct" | "incorrect";

export interface Evaluation {
  correct: boolean;
  feedbackId: FeedbackId;
}

function sameList<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

function sameRecord(a: Record<string, string>, b: Record<string, string>): boolean {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
}

/** Is `given` exactly the activity's answer? Pure; never throws. */
export function isCorrect(activity: Activity, given: unknown): boolean {
  switch (activity.type) {
    case "choose-one":
    case "find-the-bug":
    case "cause-effect":
    case "count-repeat":
    case "counter":
      return given === activity.answer;
    case "tap-command":
    case "order-cards":
    case "pattern-complete":
    case "pattern-sound":
    case "if-else-choice":
    case "build-parts":
      return Array.isArray(given) && sameList(given, activity.answer);
    case "sort-by-rule":
    case "match-pairs":
      return isRecord(given) && sameRecord(given, activity.answer);
    case "fix-sequence": {
      const g = given as Partial<AnswerOf<"fix-sequence">> | null;
      return (
        typeof g === "object" &&
        g !== null &&
        g.stepId === activity.answer.stepId &&
        g.optionId === activity.answer.optionId
      );
    }
    case "name-a-recipe": {
      const g = given as Partial<AnswerOf<"name-a-recipe">> | null;
      return (
        typeof g === "object" &&
        g !== null &&
        Array.isArray(g.steps) &&
        sameList(g.steps, activity.answer.steps) &&
        g.uses === activity.answer.uses
      );
    }
    case "label-boxes": {
      const g = given as Partial<AnswerOf<"label-boxes">> | null;
      return (
        typeof g === "object" &&
        g !== null &&
        isRecord(g.placement) &&
        sameRecord(g.placement, activity.answer.placement) &&
        g.count === activity.answer.count
      );
    }
  }
}

function isRecord(value: unknown): value is Record<string, string> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((v) => typeof v === "string")
  );
}

export function evaluate(activity: Activity, given: unknown): Evaluation {
  const correct = isCorrect(activity, given);
  return { correct, feedbackId: correct ? "correct" : "incorrect" };
}

/* ------------------------------------------------------------------ */
/* Content validation                                                  */
/* ------------------------------------------------------------------ */

const ids = (cards: readonly Card[]) => new Set(cards.map((c) => c.id));

/** Checks that an activity's answer is consistent with its payload. Empty list = valid. */
export function validateActivity(activity: Activity): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, message: string) => {
    if (!ok) problems.push(`${activity.id}: ${message}`);
  };
  const narration = activity.narration;
  for (const [key, text] of Object.entries(narration)) {
    need(text.trim().length > 0, `narration.${key} is empty`);
  }

  switch (activity.type) {
    case "tap-command": {
      const commands = ids(activity.payload.commands);
      need(activity.payload.prompts.length > 0, "needs prompts");
      need(
        sameList(
          activity.answer,
          activity.payload.prompts.map((p) => p.commandId),
        ),
        "answer must follow the prompts",
      );
      need(
        activity.answer.every((c) => commands.has(c)),
        "answer uses unknown commands",
      );
      break;
    }
    case "choose-one":
      need(ids(activity.payload.options).has(activity.answer), "answer is not an option");
      need(
        activity.payload.options.length >= 2 && activity.payload.options.length <= 3,
        "needs 2–3 options",
      );
      break;
    case "order-cards":
    case "build-parts": {
      const cards =
        activity.type === "order-cards" ? activity.payload.cards : activity.payload.parts;
      need(cards.length >= 2 && cards.length <= 4, "needs 2–4 cards");
      need(
        activity.answer.length === cards.length &&
          activity.answer.every((id) => ids(cards).has(id)),
        "answer must use every card once",
      );
      need(new Set(activity.answer).size === activity.answer.length, "answer repeats a card");
      need(
        !sameList(
          cards.map((c) => c.id),
          activity.answer,
        ),
        "cards must not start already in order",
      );
      break;
    }
    case "pattern-complete": {
      const blanks = activity.payload.row.filter((p) => p === null).length;
      need(blanks > 0, "row needs at least one blank");
      need(activity.answer.length === blanks, "one answer per blank");
      need(
        activity.answer.every((p) => activity.payload.options.includes(p)),
        "answer uses a picture that is not an option",
      );
      break;
    }
    case "pattern-sound":
      need(sameList(activity.answer, activity.payload.rhythm), "answer must be the rhythm");
      need(
        activity.payload.rhythm.every((s) => activity.payload.sounds.includes(s)),
        "rhythm uses a sound without a button",
      );
      break;
    case "count-repeat": {
      const { row, unit, choices } = activity.payload;
      const times =
        unit.length > 0 && row.length % unit.length === 0 ? row.length / unit.length : -1;
      need(
        times > 0 && row.every((p, i) => p === unit[i % unit.length]),
        "row must be the unit repeated",
      );
      need(activity.answer === times, "answer must be how many times the unit repeats");
      need(choices.includes(activity.answer), "answer must be among the choices");
      break;
    }
    case "sort-by-rule": {
      const groups = ids(activity.payload.groups);
      need(activity.payload.groups.length === 2, "needs exactly 2 groups");
      need(
        activity.payload.items.every((item) => groups.has(activity.answer[item.id] ?? "")),
        "every item needs a valid group",
      );
      need(
        Object.keys(activity.answer).length === activity.payload.items.length,
        "answer has extra items",
      );
      break;
    }
    case "if-else-choice": {
      const options = ids(activity.payload.options);
      need(activity.answer.length === activity.payload.rounds.length, "one answer per round");
      need(
        activity.answer.every((a) => options.has(a)),
        "answer is not an option",
      );
      break;
    }
    case "cause-effect": {
      const lever = activity.payload.levers.find((l) => l.id === activity.answer);
      need(lever !== undefined, "answer is not a lever");
      need(lever?.effect === activity.payload.ask, "answer lever must cause the asked effect");
      need(
        activity.payload.levers.filter((l) => l.effect === activity.payload.ask).length === 1,
        "exactly one lever must cause the asked effect",
      );
      break;
    }
    case "match-pairs": {
      const thens = ids(activity.payload.thens);
      need(
        activity.payload.whens.length === activity.payload.thens.length,
        "whens and thens must pair up",
      );
      need(
        activity.payload.whens.every((w) => thens.has(activity.answer[w.id] ?? "")),
        "every when needs a then",
      );
      need(
        new Set(Object.values(activity.answer)).size === activity.payload.thens.length,
        "thens repeat",
      );
      break;
    }
    case "find-the-bug":
      need(ids(activity.payload.steps).has(activity.answer), "answer is not a step");
      break;
    case "fix-sequence":
      need(ids(activity.payload.steps).has(activity.answer.stepId), "stepId is not a step");
      need(
        ids(activity.payload.options).has(activity.answer.optionId),
        "optionId is not an option",
      );
      break;
    case "name-a-recipe":
      need(
        activity.answer.steps.every((s) => ids(activity.payload.steps).has(s)),
        "recipe uses unknown steps",
      );
      need(activity.answer.uses === activity.payload.spots, "uses must equal the number of spots");
      break;
    case "label-boxes": {
      const { boxes, gems, askBox, choices } = activity.payload;
      const boxColor = new Map(boxes.map((b) => [b.id, b.color]));
      need(boxColor.has(askBox), "askBox is not a box");
      need(
        gems.every((g) => boxColor.get(activity.answer.placement[g.id] ?? "") === g.color),
        "each gem goes to the box of its color",
      );
      const count = gems.filter((g) => activity.answer.placement[g.id] === askBox).length;
      need(activity.answer.count === count, "count must match the gems in askBox");
      need(choices.includes(activity.answer.count), "count must be among the choices");
      break;
    }
    case "counter":
      need(
        activity.answer ===
          activity.payload.events.filter((e) => e === activity.payload.counted).length,
        "answer must count the counted events",
      );
      break;
  }
  return problems;
}

export type { ActivityType };
