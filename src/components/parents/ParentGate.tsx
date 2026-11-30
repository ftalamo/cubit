"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { strings } from "@/content/strings.es-CL";
import { stopSpeaking } from "@/lib/audio/speak";
import { checkGateAnswer, gateQuestion, type GateQuestion } from "@/lib/save/saveData";
import { useParentSession } from "@/lib/store/parentSession";

export const HOLD_MS = 2000;

const t = strings.parents;

/**
 * Discreet lock: hold 2 s, then answer an adult multiplication (written, never narrated).
 * On success the parents session is unlocked in memory and `onUnlocked` runs.
 */
export function ParentLockButton({
  onUnlocked,
  className = "",
  size = "small",
}: {
  onUnlocked: () => void;
  className?: string;
  size?: "small" | "large";
}) {
  const [holding, setHolding] = useState(false);
  const [question, setQuestion] = useState<GateQuestion | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const cancel = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <>
      <button
        type="button"
        aria-label={t.gateLabel}
        title={t.gateHold}
        data-testid="parent-lock"
        data-holding={holding}
        onPointerDown={(e) => {
          e.preventDefault();
          setHolding(true);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => {
            setHolding(false);
            stopSpeaking();
            setQuestion(gateQuestion());
          }, HOLD_MS);
        }}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative flex touch-none items-center justify-center rounded-full border-2 border-ink/30 bg-paper/60 text-ink/60 select-none ${
          size === "large" ? "size-16" : "size-11"
        } ${className}`}
      >
        <PixelIcon name="lock" size={size === "large" ? 30 : 20} />
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border-4 border-cmd-move ${
            holding ? "animate-hold-ring" : "opacity-0"
          }`}
        />
      </button>
      {question ? (
        <GateDialog
          question={question}
          onCancel={() => setQuestion(null)}
          onPass={() => {
            setQuestion(null);
            useParentSession.getState().unlock();
            onUnlocked();
          }}
        />
      ) : null}
    </>
  );
}

function GateDialog({
  question,
  onPass,
  onCancel,
}: {
  question: GateQuestion;
  onPass: () => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState("");
  const [wrong, setWrong] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (checkGateAnswer(question, value)) onPass();
    else {
      setWrong(true);
      setValue("");
    }
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/60 p-4"
    >
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-left text-base text-ink shadow-xl"
      >
        <h2 id="gate-title" className="text-xl font-bold">
          {t.gateTitle}
        </h2>
        <label className="mt-4 block font-semibold" htmlFor="gate-answer">
          {t.gateQuestion(question.a, question.b)}
        </label>
        <input
          id="gate-answer"
          data-testid="gate-answer"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setWrong(false);
          }}
          aria-describedby={wrong ? "gate-wrong" : undefined}
          className="mt-2 w-full rounded-lg border-2 border-ink/30 px-3 py-2 text-lg"
        />
        {wrong ? (
          <p id="gate-wrong" role="alert" className="mt-2 text-sm text-red-700">
            {t.gateWrong}
          </p>
        ) : null}
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 font-semibold text-ink/70 hover:bg-ink/5"
          >
            {t.gateCancel}
          </button>
          <button
            type="submit"
            data-testid="gate-enter"
            className="rounded-lg bg-ink px-4 py-2 font-semibold text-white"
          >
            {t.gateEnter}
          </button>
        </div>
      </form>
    </div>
  );
}
