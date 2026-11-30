"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak, stopSpeaking } from "@/lib/audio/speak";
import { useSaveStore } from "@/lib/store/saveStore";
import { IconButton } from "./IconButton";
import { PixelIcon } from "./PixelIcon";

export interface TopBarProps {
  /** Where the "house" button goes (home or island). */
  back: { href: string; label: "home" | "island" | "map" | "worldMap" };
  title?: string;
  /** Replays the current narration. */
  onListen?: () => void;
  extra?: ReactNode;
}

/** Always-visible top bar: back home/island, title, listen again, mute. */
export function TopBar({ back, title, onListen, extra }: TopBarProps) {
  const muted = useSaveStore((s) => s.settings.muted);
  const toggleMuted = useSaveStore((s) => s.toggleMuted);
  const backLabel = strings.nav[back.label];
  return (
    <header className="flex items-center gap-3 px-4 py-3">
      <Link
        href={back.href}
        aria-label={backLabel.text}
        data-testid="nav-back"
        onClick={() => {
          playSfx("tap");
          speak(backLabel);
        }}
        className="flex min-h-16 min-w-16 items-center justify-center rounded-2xl border-4 border-ink/70 bg-paper text-ink shadow-[0_5px_0_0_rgba(19,41,61,0.3)] active:translate-y-1"
      >
        <PixelIcon name="home" size={32} />
      </Link>
      <h1 className="flex-1 truncate text-center text-3xl font-black text-screen drop-shadow-[0_2px_0_rgba(255,255,255,0.7)]">
        {title}
      </h1>
      {extra}
      {onListen ? (
        <IconButton
          icon="bubble"
          label={strings.nav.listen}
          narrate={false}
          onClick={onListen}
          testId="listen"
        />
      ) : null}
      <IconButton
        icon={muted ? "muted" : "speaker"}
        label={muted ? strings.nav.unmute : strings.nav.mute}
        narrate={false}
        tone={muted ? "glow" : "light"}
        onClick={() => {
          if (!muted) stopSpeaking();
          toggleMuted();
        }}
        testId="mute"
      />
    </header>
  );
}
