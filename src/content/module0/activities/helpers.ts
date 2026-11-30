import type { Card } from "@/core/activities/types";
import type { KnownPicId } from "../pictures";

/** A card whose id is its picture id (the common case). */
export const card = (pic: KnownPicId, id: string = pic): Card => ({ id, pic });
