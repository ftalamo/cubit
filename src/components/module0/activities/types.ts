import type { ActivityOf, ActivityType, AnswerOf } from "@/core/activities/types";

/** Contract shared by every activity component. */
export interface ActivityProps<T extends ActivityType> {
  activity: ActivityOf<T>;
  /** After 2 failed attempts: highlight the next correct action so the child can repeat it. */
  hint: boolean;
  onSubmit: (given: AnswerOf<T>) => void;
}
