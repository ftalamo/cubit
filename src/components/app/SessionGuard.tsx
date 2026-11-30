"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { CubiSprite } from "@/components/game/CubiSprite";
import { ParentLockButton } from "@/components/parents/ParentGate";
import { strings } from "@/content/strings.es-CL";
import { speak } from "@/lib/audio/speak";
import { useSaveStore } from "@/lib/store/saveStore";
import { useHydrated } from "@/lib/store/useHydrated";

/** How often active play time is counted. */
export const SESSION_TICK_MS = 15_000;

/**
 * Session limit set by a parent: counts active (visible) play time and, when the limit
 * is reached, covers the game with a kind "recharging" screen until an adult reopens it.
 * The parents area is never blocked.
 */
export function SessionGuard() {
  const hydrated = useHydrated();
  const pathname = usePathname();
  const limit = useSaveStore((s) => s.settings.sessionMinutes);
  const locked = useSaveStore((s) => s.session.locked);
  const inParents = pathname.startsWith("/padres");

  useEffect(() => {
    if (!hydrated || limit === 0 || inParents) return;
    const tick = () => {
      if (document.visibilityState === "visible") useSaveStore.getState().tickSession(Date.now());
    };
    tick();
    const id = window.setInterval(tick, SESSION_TICK_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [hydrated, limit, inParents]);

  const show = hydrated && locked && limit > 0 && !inParents;
  useEffect(() => {
    if (show) speak(strings.session.recharge);
  }, [show]);

  if (!show) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={strings.session.recharge.text}
      data-testid="session-locked"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-gradient-to-b from-[#2b3f6b] to-[#13293d] p-6 text-center"
    >
      <div className="relative">
        <CubiSprite expression="thinking" size={180} title={strings.home.cubiLabel} />
        <span
          aria-hidden="true"
          className="absolute -right-6 bottom-2 rounded-lg border-4 border-white/80 px-2 text-3xl"
        >
          🔋
        </span>
      </div>
      <p className="text-4xl font-black text-white">{strings.session.recharge.text}</p>
      <p className="text-2xl font-bold text-white/80">{strings.session.bye}</p>
      <div className="absolute right-4 bottom-4 flex items-center gap-3 text-sm text-white/60">
        <span>{strings.session.adults}</span>
        <ParentLockButton onUnlocked={() => useSaveStore.getState().unlockSession(Date.now())} />
      </div>
    </div>
  );
}
