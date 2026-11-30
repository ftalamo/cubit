"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "play" | "primary" | "secondary";

const variantClasses: Record<Variant, string> = {
  play: "bg-cmd-move text-white shadow-[0_8px_0_0_#2b7a37] active:shadow-[0_3px_0_0_#2b7a37]",
  primary: "bg-cubi text-screen shadow-[0_8px_0_0_#16867c] active:shadow-[0_3px_0_0_#16867c]",
  secondary: "bg-paper text-ink shadow-[0_8px_0_0_#c9b99a] active:shadow-[0_3px_0_0_#c9b99a]",
};

export interface BigButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Large icon, always present: the child may not read the label. */
  icon: ReactNode;
  /** Supporting text (optional). Also used as aria-label when `ariaLabel` is not given. */
  label?: string;
  ariaLabel?: string;
  variant?: Variant;
}

/**
 * Chunky, tactile button for pre-readers: ≥ 64 px touch target, icon first, press-down effect.
 */
export function BigButton({
  icon,
  label,
  ariaLabel,
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: BigButtonProps) {
  return (
    <button
      type={type}
      aria-label={ariaLabel ?? label}
      className={`inline-flex min-h-16 min-w-16 cursor-pointer items-center justify-center gap-3 rounded-2xl border-4 border-ink/80 px-6 py-3 text-3xl font-extrabold transition-[transform,box-shadow] duration-100 select-none active:translate-y-[5px] disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      <span aria-hidden="true" className="flex size-10 items-center justify-center">
        {icon}
      </span>
      {label ? <span>{label}</span> : null}
    </button>
  );
}
