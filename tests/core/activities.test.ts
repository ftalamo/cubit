import { describe, expect, it } from "vitest";
import { evaluate, isCorrect, validateActivity } from "@/core/activities/evaluate";
import type { Activity, ActivityBody } from "@/core/activities/types";

const narration = { intro: "a", retry: "b", reveal: "c", success: "d" };
const make = (body: ActivityBody): Activity =>
  ({ id: "t", stationId: "s", narration, ...body }) as Activity;
const c = (id: string) => ({ id, pic: id });

const samples: Activity[] = [
  make({
    type: "tap-command",
    payload: { commands: [c("jump"), c("wave")], prompts: [{ say: "x", commandId: "wave" }] },
    answer: ["wave"],
  }),
  make({ type: "choose-one", payload: { options: [c("a"), c("b")] }, answer: "b" }),
  make({ type: "order-cards", payload: { cards: [c("b"), c("a")] }, answer: ["a", "b"] }),
  make({
    type: "pattern-complete",
    payload: { row: ["x", "y", null], options: ["x", "y"] },
    answer: ["x"],
  }),
  make({
    type: "pattern-sound",
    payload: { sounds: ["clap", "drum"], rhythm: ["clap", "drum"] },
    answer: ["clap", "drum"],
  }),
  make({
    type: "count-repeat",
    payload: { row: ["a", "b", "a", "b"], unit: ["a", "b"], choices: [1, 2] },
    answer: 2,
  }),
  make({
    type: "sort-by-rule",
    payload: { groups: [c("g1"), c("g2")], items: [c("i1"), c("i2")] },
    answer: { i1: "g1", i2: "g2" },
  }),
  make({
    type: "if-else-choice",
    payload: { options: [c("o1"), c("o2")], rounds: [c("r1"), c("r2")] },
    answer: ["o2", "o1"],
  }),
  make({
    type: "cause-effect",
    payload: {
      levers: [
        { id: "l1", color: "red", effect: "lamp" },
        { id: "l2", color: "blue", effect: "bell" },
      ],
      ask: "bell",
    },
    answer: "l2",
  }),
  make({
    type: "match-pairs",
    payload: { whens: [c("w1"), c("w2")], thens: [c("t1"), c("t2")] },
    answer: { w1: "t2", w2: "t1" },
  }),
  make({
    type: "find-the-bug",
    payload: { steps: [c("a"), c("bad")], outcome: "yuck" },
    answer: "bad",
  }),
  make({
    type: "fix-sequence",
    payload: { steps: [c("a"), c("bad")], options: [c("good"), c("meh")] },
    answer: { stepId: "bad", optionId: "good" },
  }),
  make({
    type: "build-parts",
    payload: { parts: [c("roof"), c("floor")], result: "house" },
    answer: ["floor", "roof"],
  }),
  make({
    type: "name-a-recipe",
    payload: { steps: [c("a"), c("b"), c("x")], spots: 2, result: "tree" },
    answer: { steps: ["a", "b"], uses: 2 },
  }),
  make({
    type: "label-boxes",
    payload: {
      boxes: [
        { id: "br", color: "red" },
        { id: "bb", color: "blue" },
      ],
      gems: [
        { id: "g1", color: "red" },
        { id: "g2", color: "blue" },
      ],
      askBox: "br",
      choices: [1, 2],
    },
    answer: { placement: { g1: "br", g2: "bb" }, count: 1 },
  }),
  make({
    type: "counter",
    payload: { events: ["apple", "rock", "apple"], counted: "apple" },
    answer: 2,
  }),
];

/** A plausible wrong answer for each activity type. */
function wrongAnswer(a: Activity): unknown {
  switch (a.type) {
    case "choose-one":
    case "find-the-bug":
    case "cause-effect":
      return "nope";
    case "count-repeat":
    case "counter":
      return a.answer + 1;
    case "tap-command":
    case "order-cards":
    case "pattern-complete":
    case "pattern-sound":
    case "if-else-choice":
    case "build-parts":
      return [...a.answer].reverse().concat(a.answer.length === 1 ? ["extra"] : []);
    case "sort-by-rule":
    case "match-pairs": {
      const keys = Object.keys(a.answer);
      const values = Object.values(a.answer).reverse();
      return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
    }
    case "fix-sequence":
      return { ...a.answer, optionId: "nope" };
    case "name-a-recipe":
      return { ...a.answer, uses: a.answer.uses + 1 };
    case "label-boxes":
      return { ...a.answer, count: a.answer.count + 1 };
  }
}

describe("activity evaluators", () => {
  it("cover all 16 activity types", () => {
    expect(new Set(samples.map((s) => s.type)).size).toBe(16);
  });

  it.each(samples.map((s) => [s.type, s] as const))(
    "%s: answer is correct, a wrong one is not",
    (_t, a) => {
      expect(evaluate(a, a.answer)).toEqual({ correct: true, feedbackId: "correct" });
      expect(evaluate(a, wrongAnswer(a))).toEqual({ correct: false, feedbackId: "incorrect" });
      expect(validateActivity(a)).toEqual([]);
    },
  );

  it.each(samples.map((s) => [s.type, s] as const))(
    "%s: never throws on garbage input",
    (_t, a) => {
      for (const junk of [
        undefined,
        null,
        42,
        "x",
        [],
        {},
        [1, 2],
        { steps: 1 },
        { placement: [] },
      ]) {
        expect(isCorrect(a, junk)).toBe(false);
      }
    },
  );

  it("compares records ignoring key order but not extra keys", () => {
    const sort = samples.find((s) => s.type === "sort-by-rule")!;
    expect(isCorrect(sort, { i2: "g2", i1: "g1" })).toBe(true);
    expect(isCorrect(sort, { i1: "g1", i2: "g2", i3: "g1" })).toBe(false);
    expect(isCorrect(sort, { i1: "g1", i2: 3 })).toBe(false);
  });

  it("requires the exact recipe steps and placement", () => {
    const recipe = samples.find((s) => s.type === "name-a-recipe")!;
    expect(isCorrect(recipe, { steps: ["a", "x"], uses: 2 })).toBe(false);
    const boxes = samples.find((s) => s.type === "label-boxes")!;
    expect(isCorrect(boxes, { placement: { g1: "bb", g2: "bb" }, count: 1 })).toBe(false);
  });
});

describe("validateActivity", () => {
  const broken: [string, ActivityBody, string][] = [
    [
      "prompts",
      { type: "tap-command", payload: { commands: [c("a")], prompts: [] }, answer: ["a"] },
      "needs prompts",
    ],
    [
      "unknown command",
      {
        type: "tap-command",
        payload: { commands: [c("a")], prompts: [{ say: "x", commandId: "b" }] },
        answer: ["b"],
      },
      "answer uses unknown commands",
    ],
    [
      "answer vs prompts",
      {
        type: "tap-command",
        payload: { commands: [c("a")], prompts: [{ say: "x", commandId: "a" }] },
        answer: [],
      },
      "answer must follow the prompts",
    ],
    [
      "option",
      { type: "choose-one", payload: { options: [c("a"), c("b")] }, answer: "z" },
      "answer is not an option",
    ],
    [
      "too many options",
      { type: "choose-one", payload: { options: [c("a"), c("b"), c("c"), c("d")] }, answer: "a" },
      "needs 2–3 options",
    ],
    [
      "ordered cards",
      { type: "order-cards", payload: { cards: [c("a"), c("b")] }, answer: ["a", "b"] },
      "cards must not start already in order",
    ],
    [
      "missing card",
      { type: "order-cards", payload: { cards: [c("a"), c("b")] }, answer: ["b"] },
      "answer must use every card once",
    ],
    [
      "repeated card",
      {
        type: "build-parts",
        payload: { parts: [c("a"), c("b")], result: "x" },
        answer: ["b", "b"],
      },
      "answer repeats a card",
    ],
    [
      "too few cards",
      { type: "order-cards", payload: { cards: [c("a")] }, answer: ["a"] },
      "needs 2–4 cards",
    ],
    [
      "no blank",
      { type: "pattern-complete", payload: { row: ["a"], options: ["a"] }, answer: [] },
      "row needs at least one blank",
    ],
    [
      "blank count",
      {
        type: "pattern-complete",
        payload: { row: ["a", null], options: ["a"] },
        answer: ["a", "a"],
      },
      "one answer per blank",
    ],
    [
      "not an option",
      { type: "pattern-complete", payload: { row: ["a", null], options: ["b"] }, answer: ["a"] },
      "answer uses a picture that is not an option",
    ],
    [
      "rhythm",
      { type: "pattern-sound", payload: { sounds: ["clap"], rhythm: ["clap"] }, answer: ["drum"] },
      "answer must be the rhythm",
    ],
    [
      "sound button",
      { type: "pattern-sound", payload: { sounds: ["clap"], rhythm: ["drum"] }, answer: ["drum"] },
      "rhythm uses a sound without a button",
    ],
    [
      "not repeated",
      {
        type: "count-repeat",
        payload: { row: ["a", "c"], unit: ["a", "b"], choices: [1] },
        answer: 1,
      },
      "row must be the unit repeated",
    ],
    [
      "count",
      { type: "count-repeat", payload: { row: ["a", "a"], unit: ["a"], choices: [3] }, answer: 3 },
      "answer must be how many times the unit repeats",
    ],
    [
      "choices",
      { type: "count-repeat", payload: { row: ["a", "a"], unit: ["a"], choices: [1] }, answer: 2 },
      "answer must be among the choices",
    ],
    [
      "groups",
      { type: "sort-by-rule", payload: { groups: [c("g")], items: [c("i")] }, answer: { i: "g" } },
      "needs exactly 2 groups",
    ],
    [
      "item group",
      {
        type: "sort-by-rule",
        payload: { groups: [c("g"), c("h")], items: [c("i")] },
        answer: { i: "z" },
      },
      "every item needs a valid group",
    ],
    [
      "extra items",
      {
        type: "sort-by-rule",
        payload: { groups: [c("g"), c("h")], items: [c("i")] },
        answer: { i: "g", j: "g" },
      },
      "answer has extra items",
    ],
    [
      "rounds",
      { type: "if-else-choice", payload: { options: [c("o")], rounds: [c("r")] }, answer: [] },
      "one answer per round",
    ],
    [
      "round option",
      { type: "if-else-choice", payload: { options: [c("o")], rounds: [c("r")] }, answer: ["z"] },
      "answer is not an option",
    ],
    [
      "lever",
      {
        type: "cause-effect",
        payload: { levers: [{ id: "l", color: "red", effect: "x" }], ask: "x" },
        answer: "z",
      },
      "answer is not a lever",
    ],
    [
      "lever effect",
      {
        type: "cause-effect",
        payload: {
          levers: [
            { id: "l", color: "red", effect: "x" },
            { id: "m", color: "blue", effect: "y" },
          ],
          ask: "y",
        },
        answer: "l",
      },
      "answer lever must cause the asked effect",
    ],
    [
      "unique effect",
      {
        type: "cause-effect",
        payload: {
          levers: [
            { id: "l", color: "red", effect: "x" },
            { id: "m", color: "blue", effect: "x" },
          ],
          ask: "x",
        },
        answer: "l",
      },
      "exactly one lever must cause the asked effect",
    ],
    [
      "pairs",
      {
        type: "match-pairs",
        payload: { whens: [c("w")], thens: [c("t"), c("u")] },
        answer: { w: "t" },
      },
      "whens and thens must pair up",
    ],
    [
      "then",
      { type: "match-pairs", payload: { whens: [c("w")], thens: [c("t")] }, answer: { w: "z" } },
      "every when needs a then",
    ],
    [
      "repeated then",
      {
        type: "match-pairs",
        payload: { whens: [c("w"), c("v")], thens: [c("t"), c("u")] },
        answer: { w: "t", v: "t" },
      },
      "thens repeat",
    ],
    [
      "bug step",
      { type: "find-the-bug", payload: { steps: [c("a")], outcome: "x" }, answer: "z" },
      "answer is not a step",
    ],
    [
      "fix step",
      {
        type: "fix-sequence",
        payload: { steps: [c("a")], options: [c("b")] },
        answer: { stepId: "z", optionId: "b" },
      },
      "stepId is not a step",
    ],
    [
      "fix option",
      {
        type: "fix-sequence",
        payload: { steps: [c("a")], options: [c("b")] },
        answer: { stepId: "a", optionId: "z" },
      },
      "optionId is not an option",
    ],
    [
      "recipe steps",
      {
        type: "name-a-recipe",
        payload: { steps: [c("a")], spots: 1, result: "x" },
        answer: { steps: ["z"], uses: 1 },
      },
      "recipe uses unknown steps",
    ],
    [
      "recipe uses",
      {
        type: "name-a-recipe",
        payload: { steps: [c("a")], spots: 2, result: "x" },
        answer: { steps: ["a"], uses: 1 },
      },
      "uses must equal the number of spots",
    ],
    [
      "ask box",
      {
        type: "label-boxes",
        payload: { boxes: [{ id: "b", color: "red" }], gems: [], askBox: "z", choices: [0] },
        answer: { placement: {}, count: 0 },
      },
      "askBox is not a box",
    ],
    [
      "gem color",
      {
        type: "label-boxes",
        payload: {
          boxes: [{ id: "b", color: "red" }],
          gems: [{ id: "g", color: "blue" }],
          askBox: "b",
          choices: [1],
        },
        answer: { placement: { g: "b" }, count: 1 },
      },
      "each gem goes to the box of its color",
    ],
    [
      "box count",
      {
        type: "label-boxes",
        payload: {
          boxes: [{ id: "b", color: "red" }],
          gems: [{ id: "g", color: "red" }],
          askBox: "b",
          choices: [2],
        },
        answer: { placement: { g: "b" }, count: 2 },
      },
      "count must match the gems in askBox",
    ],
    [
      "count choice",
      {
        type: "label-boxes",
        payload: {
          boxes: [{ id: "b", color: "red" }],
          gems: [{ id: "g", color: "red" }],
          askBox: "b",
          choices: [2],
        },
        answer: { placement: { g: "b" }, count: 1 },
      },
      "count must be among the choices",
    ],
    [
      "counter",
      { type: "counter", payload: { events: ["a", "b"], counted: "a" }, answer: 2 },
      "answer must count the counted events",
    ],
  ];

  it.each(broken)("detects: %s", (_name, body, message) => {
    expect(validateActivity(make(body))).toContain(`t: ${message}`);
  });

  it("detects empty narration", () => {
    const a = { ...samples[1]!, narration: { ...narration, retry: " " } } as Activity;
    expect(validateActivity(a)).toContain("t: narration.retry is empty");
  });
});
