"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { strings } from "@/content/strings.es-CL";
import { stopSpeaking } from "@/lib/audio/speak";
import { isParentUnlocked, useParentSession } from "@/lib/store/parentSession";
import { useHydrated } from "@/lib/store/useHydrated";
import { ParentLockButton } from "./ParentGate";

const t = strings.parents;

export type ParentsTab = "progress" | "settings" | "guide";
const TABS: { id: ParentsTab; href: string }[] = [
  { id: "progress", href: "/padres" },
  { id: "settings", href: "/padres/ajustes" },
  { id: "guide", href: "/padres/guia" },
];

const noop = () => () => {};

/**
 * Adult-facing frame for the parents area: plain text UI, no narration.
 * Without a fresh pass through the gate it only shows the lock.
 */
export function ParentsShell({ tab, children }: { tab: ParentsTab; children: ReactNode }) {
  const hydrated = useHydrated();
  const unlockedAt = useParentSession((s) => s.unlockedAt);
  // Read the clock outside render purity rules: re-evaluated on each store change.
  const open = useSyncExternalStore(
    noop,
    () => isParentUnlocked(unlockedAt),
    () => false,
  );

  useEffect(() => stopSpeaking(), []);

  if (!open) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#eef3f7] p-6 text-ink">
        <h1 className="text-2xl font-bold">{t.gateTitle}</h1>
        <p className="text-base text-ink/70">{t.gateHold}</p>
        <ParentLockButton size="large" onUnlocked={() => {}} />
        <Link href="/" className="mt-6 text-base font-semibold text-ink/70 underline">
          {t.exit}
        </Link>
      </main>
    );
  }

  return (
    <main
      className="min-h-dvh bg-[#eef3f7] text-base text-ink select-text"
      data-testid="parents-area"
    >
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-ink/10 bg-white px-5 py-3">
        <h1 className="mr-auto text-xl font-bold">{t.title}</h1>
        <nav className="flex gap-1" aria-label={t.title}>
          {TABS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              aria-current={item.id === tab ? "page" : undefined}
              data-testid={`parents-tab-${item.id}`}
              className={`rounded-lg px-3 py-2 font-semibold ${
                item.id === tab ? "bg-ink text-white" : "text-ink/70 hover:bg-ink/5"
              }`}
            >
              {t.tabs[item.id]}
            </Link>
          ))}
        </nav>
        <Link
          href="/"
          data-testid="parents-exit"
          onClick={() => useParentSession.getState().lock()}
          className="rounded-lg border border-ink/20 px-3 py-2 font-semibold"
        >
          {t.exit}
        </Link>
      </header>
      <div className="mx-auto max-w-4xl space-y-6 p-5">{hydrated ? children : null}</div>
    </main>
  );
}

export function Card({
  title,
  children,
  hint,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">{title}</h2>
      {hint ? <p className="mt-1 text-sm text-ink/60">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
