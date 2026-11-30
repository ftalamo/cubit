/**
 * Module 0 "Terraformación": data-driven activities (no AST, no interpreter).
 * Each type has a payload, a verifiable answer and a pure evaluator (see evaluate.ts).
 */

/** Id of a picture in the picture catalog (src/content/module0/pictures.ts). */
export type PicId = string;

/** Synthesized sound ids used by rhythm activities. */
export type SoundId = "clap" | "drum" | "bell" | "whistle";

/** A big tappable card with a picture. `say` overrides the picture's narration. */
export interface Card {
  id: string;
  pic: PicId;
  say?: string;
}

export type GemColor = "red" | "blue" | "green" | "yellow";

interface Base<T extends string, P, A> {
  type: T;
  payload: P;
  answer: A;
}

export type ActivityBody =
  /** Simón dice: Cubi asks for each order; the child taps it and Cubi does it literally. */
  | Base<
      "tap-command",
      { commands: Card[]; prompts: { say: string; commandId: string }[] },
      string[]
    >
  /** Pick the right option among 2–3 pictures. */
  | Base<"choose-one", { scene?: PicId; options: Card[] }, string>
  /** Put cards in sequence. */
  | Base<"order-cards", { cards: Card[] }, string[]>
  /** Fill the blanks (null) of a repeating row. */
  | Base<"pattern-complete", { row: (PicId | null)[]; options: PicId[] }, PicId[]>
  /** Listen to a rhythm and repeat it. */
  | Base<"pattern-sound", { sounds: SoundId[]; rhythm: SoundId[] }, SoundId[]>
  /** How many times does the unit repeat in the row? */
  | Base<"count-repeat", { row: PicId[]; unit: PicId[]; choices: number[] }, number>
  /** Put each item in one of two groups following a rule. */
  | Base<"sort-by-rule", { groups: Card[]; items: Card[] }, Record<string, string>>
  /** For each situation, choose the action. */
  | Base<"if-else-choice", { options: Card[]; rounds: Card[] }, string[]>
  /** Explore levers, then say which one causes the asked effect. */
  | Base<
      "cause-effect",
      { levers: { id: string; color: GemColor; effect: PicId }[]; ask: PicId },
      string
    >
  /** Join each "when…" with its "then…". */
  | Base<"match-pairs", { whens: Card[]; thens: Card[] }, Record<string, string>>
  /** Watch a sequence go wrong and tap the wrong step. */
  | Base<"find-the-bug", { steps: Card[]; outcome: PicId }, string>
  /** Replace the wrong card with the right one. */
  | Base<"fix-sequence", { steps: Card[]; options: Card[] }, { stepId: string; optionId: string }>
  /** Build an object in the order of its parts. */
  | Base<"build-parts", { parts: Card[]; result: PicId }, string[]>
  /** Group steps into a "magic button" and use it once per spot. */
  | Base<
      "name-a-recipe",
      { steps: Card[]; spots: number; result: PicId },
      { steps: string[]; uses: number }
    >
  /** Store gems in labeled boxes, then answer how many are in one box. */
  | Base<
      "label-boxes",
      {
        boxes: { id: string; color: GemColor }[];
        gems: { id: string; color: GemColor }[];
        askBox: string;
        choices: number[];
      },
      { placement: Record<string, string>; count: number }
    >
  /** Add 1 every time Cubi picks up the counted thing; answer the total. */
  | Base<"counter", { events: PicId[]; counted: PicId }, number>;

export type ActivityType = ActivityBody["type"];

export interface ActivityNarration {
  intro: string;
  retry: string;
  reveal: string;
  success: string;
}

export type Activity = ActivityBody & {
  id: string;
  stationId: string;
  narration: ActivityNarration;
};

export type ActivityOf<T extends ActivityType> = Extract<Activity, { type: T }>;
export type AnswerOf<T extends ActivityType> = ActivityOf<T>["answer"];

export type StationConcept =
  | "instruction"
  | "sequence"
  | "pattern"
  | "condition"
  | "event"
  | "debug"
  | "decomposition"
  | "data"
  | "review";

export interface Station {
  id: string;
  order: number;
  /** Short display name ("La Orden"). */
  name: string;
  concept: StationConcept;
  /** Cubi's concept phrase, always said the same way. */
  conceptPhrase: string;
  /** Terraforming stage unlocked when completed (1–9). */
  islandStage: number;
  /** Spoken when the station opens. */
  intro: string;
  activities: Activity[];
  /** Screen-free activity suggested to parents. */
  unpluggedTip: string;
}

export const ACTIVITY_TYPES: readonly ActivityType[] = [
  "tap-command",
  "choose-one",
  "order-cards",
  "pattern-complete",
  "pattern-sound",
  "count-repeat",
  "sort-by-rule",
  "if-else-choice",
  "cause-effect",
  "match-pairs",
  "find-the-bug",
  "fix-sequence",
  "build-parts",
  "name-a-recipe",
  "label-boxes",
  "counter",
];
