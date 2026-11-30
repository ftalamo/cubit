import { describe, expect, it } from "vitest";
import { narratables, strings } from "@/content/strings.es-CL";

describe("strings.es-CL", () => {
  it("every narratable has a unique id and non-empty text", () => {
    const ids = new Set<string>();
    for (const entry of narratables) {
      expect(entry.id).toMatch(/^[a-z0-9]+(\.[a-zA-Z0-9-]+)+$/);
      expect(entry.text.trim().length).toBeGreaterThan(0);
      if (entry.speech !== undefined) expect(entry.speech.trim().length).toBeGreaterThan(0);
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
    }
  });

  it("lists every narratable entry declared in strings.home", () => {
    const homeNarratables = Object.values(strings.home).filter(
      (v: unknown) => typeof v === "object" && v !== null && "id" in v,
    );
    for (const entry of homeNarratables) expect(narratables).toContain(entry);
  });

  it("does not mention third-party game brands", () => {
    const all = JSON.stringify(strings).toLowerCase();
    for (const banned of ["minecraft", "mojang", "creeper", "enderman", "steve"]) {
      expect(all).not.toContain(banned);
    }
  });
});
