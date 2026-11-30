import { describe, expect, it } from "vitest";
import { pickSpanishVoice, type VoiceLike } from "@/lib/audio/voice";

const v = (lang: string, name = lang, localService = true): VoiceLike => ({
  lang,
  name,
  localService,
});

describe("pickSpanishVoice", () => {
  it("prefers es-CL over other Spanish variants", () => {
    expect(pickSpanishVoice([v("es-ES"), v("es-MX"), v("es-CL")])?.lang).toBe("es-CL");
  });

  it("falls back to Latin American before Spain", () => {
    expect(pickSpanishVoice([v("es-ES"), v("en-US"), v("es_MX")])?.lang).toBe("es_MX");
  });

  it("uses any Spanish voice when no preferred one exists", () => {
    expect(pickSpanishVoice([v("en-US"), v("es-AR")])?.lang).toBe("es-AR");
  });

  it("prefers local (offline) voices", () => {
    const picked = pickSpanishVoice([v("es-CL", "remote", false), v("es-CL", "local", true)]);
    expect(picked?.name).toBe("local");
  });

  it("returns undefined without Spanish voices", () => {
    expect(pickSpanishVoice([v("en-US"), v("fr-FR")])).toBeUndefined();
  });
});
