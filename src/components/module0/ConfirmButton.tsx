"use client";

import { IconButton } from "@/components/ui/IconButton";
import { strings } from "@/content/strings.es-CL";

/** Big green "¡Listo!" button used to submit an answer. */
export function ConfirmButton({ onClick, pulse }: { onClick: () => void; pulse?: boolean }) {
  return (
    <IconButton
      icon="check"
      label={strings.station.confirm}
      tone="green"
      showText
      onClick={onClick}
      pulse={pulse}
      testId="confirm"
    />
  );
}
