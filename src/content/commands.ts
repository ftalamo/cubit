import type { CommandId } from "@/core/toolbox";
import type { Narratable } from "./strings.es-CL";

/** Chip color token (Tailwind theme `--color-cmd-*`), see docs/04-UX-DESIGN.md. */
export type CommandColor = "move" | "turn" | "collect" | "mine" | "place" | "repeat" | "if";

export interface CommandDef {
  id: CommandId;
  /** Icon id drawn by the UI (original SVG icons, Phase 2B). */
  icon: string;
  color: CommandColor;
  narration: Narratable;
  /** How the command reads in Java (Bridge/Java modes). */
  java: { es: string; en: string };
}

/** Commands available in icon mode, in toolbox order. Later worlds add more. */
export const commands = {
  move: {
    id: "move",
    icon: "arrow-up",
    color: "move",
    narration: { id: "cmd.move", text: "Avanzar" },
    java: { es: "cubi.avanzar();", en: "cubi.moveForward();" },
  },
  turnLeft: {
    id: "turnLeft",
    icon: "turn-left",
    color: "turn",
    narration: { id: "cmd.turnLeft", text: "Girar a la izquierda" },
    java: { es: "cubi.girarIzquierda();", en: "cubi.turnLeft();" },
  },
  turnRight: {
    id: "turnRight",
    icon: "turn-right",
    color: "turn",
    narration: { id: "cmd.turnRight", text: "Girar a la derecha" },
    java: { es: "cubi.girarDerecha();", en: "cubi.turnRight();" },
  },
  collect: {
    id: "collect",
    icon: "hand",
    color: "collect",
    narration: { id: "cmd.collect", text: "Recoger" },
    java: { es: "cubi.recoger();", en: "cubi.collect();" },
  },
  mine: {
    id: "mine",
    icon: "pickaxe",
    color: "mine",
    narration: { id: "cmd.mine", text: "Picar" },
    java: { es: "cubi.picar();", en: "cubi.mine();" },
  },
  place: {
    id: "place",
    icon: "block-plus",
    color: "place",
    narration: { id: "cmd.place", text: "Poner un tablón" },
    java: { es: "cubi.poner(Bloque.TABLON);", en: "cubi.place(Block.PLANK);" },
  },
  repeat: {
    id: "repeat",
    icon: "repeat",
    color: "repeat",
    narration: { id: "cmd.repeat", text: "Repetir" },
    java: { es: "for (int i = 0; i < N; i++) { … }", en: "for (int i = 0; i < N; i++) { … }" },
  },
} as const satisfies Partial<Record<CommandId, CommandDef>>;

export type AvailableCommandId = keyof typeof commands;

export function isAvailableCommand(id: string): id is AvailableCommandId {
  return Object.prototype.hasOwnProperty.call(commands, id);
}
