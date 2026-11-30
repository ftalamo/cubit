"use client";

import type { Activity } from "@/core/activities/types";
import { BuildParts } from "./activities/BuildParts";
import { CauseEffect } from "./activities/CauseEffect";
import { ChooseOne } from "./activities/ChooseOne";
import { Counter } from "./activities/Counter";
import { CountRepeat } from "./activities/CountRepeat";
import { FindTheBug } from "./activities/FindTheBug";
import { FixSequence } from "./activities/FixSequence";
import { IfElseChoice } from "./activities/IfElseChoice";
import { LabelBoxes } from "./activities/LabelBoxes";
import { MatchPairs } from "./activities/MatchPairs";
import { NameARecipe } from "./activities/NameARecipe";
import { OrderCards } from "./activities/OrderCards";
import { PatternComplete } from "./activities/PatternComplete";
import { PatternSound } from "./activities/PatternSound";
import { SortByRule } from "./activities/SortByRule";
import { TapCommand } from "./activities/TapCommand";

/** Picks the component for an activity type (one per type, 16 in total). */
export function ActivityView({
  activity,
  hint,
  onSubmit,
}: {
  activity: Activity;
  hint: boolean;
  onSubmit: (given: unknown) => void;
}) {
  switch (activity.type) {
    case "tap-command":
      return <TapCommand activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "choose-one":
      return <ChooseOne activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "order-cards":
      return <OrderCards activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "pattern-complete":
      return <PatternComplete activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "pattern-sound":
      return <PatternSound activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "count-repeat":
      return <CountRepeat activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "sort-by-rule":
      return <SortByRule activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "if-else-choice":
      return <IfElseChoice activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "cause-effect":
      return <CauseEffect activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "match-pairs":
      return <MatchPairs activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "find-the-bug":
      return <FindTheBug activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "fix-sequence":
      return <FixSequence activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "build-parts":
      return <BuildParts activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "name-a-recipe":
      return <NameARecipe activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "label-boxes":
      return <LabelBoxes activity={activity} hint={hint} onSubmit={onSubmit} />;
    case "counter":
      return <Counter activity={activity} hint={hint} onSubmit={onSubmit} />;
  }
}
