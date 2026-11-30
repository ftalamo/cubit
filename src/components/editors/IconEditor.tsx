"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, rectSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type ReactNode } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { commands, type AvailableCommandId } from "@/content/commands";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import { IconChip } from "./IconChip";

export interface Chip {
  uid: string;
  command: AvailableCommandId;
}

let chipCounter = 0;
export const newChip = (command: AvailableCommandId): Chip => ({
  uid: `c${++chipCounter}`,
  command,
});

type DragData = { from: "toolbox"; command: AvailableCommandId } | { from: "program"; uid: string };

function ToolboxChip({
  command,
  disabled,
  hint,
  onTap,
  overlay,
}: {
  command: AvailableCommandId;
  disabled: boolean;
  hint: boolean;
  onTap: () => void;
  overlay?: ReactNode;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: `tool:${command}`,
    data: { from: "toolbox", command } satisfies DragData,
    disabled,
  });
  return (
    <div className="relative">
      <IconChip
        command={command}
        size={80}
        innerRef={setNodeRef}
        dragProps={{ ...attributes, ...listeners }}
        dragging={isDragging}
        hint={hint}
        disabled={disabled}
        onTap={onTap}
        testId={`tool-${command}`}
      />
      {overlay}
    </div>
  );
}

function ProgramChip({
  chip,
  index,
  active,
  disabled,
}: {
  chip: Chip;
  index: number;
  active: boolean;
  disabled: boolean;
}) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: chip.uid,
    data: { from: "program", uid: chip.uid } satisfies DragData,
    disabled,
  });
  return (
    <IconChip
      command={chip.command}
      size={64}
      innerRef={setNodeRef}
      dragProps={{ ...attributes, ...listeners }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      dragging={isDragging}
      active={active}
      testId={`chip-${index}`}
      onTap={() => speak(commands[chip.command].narration)}
    />
  );
}

function ProgramArea({ children, empty }: { children: ReactNode; empty: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: "program" });
  return (
    <div
      ref={setNodeRef}
      data-testid="program"
      className={`flex min-h-44 flex-wrap content-start gap-3 rounded-3xl border-4 p-4 ${
        isOver ? "border-glow bg-glow/20" : "border-ink/30 bg-white/70"
      }`}
    >
      {children}
      {empty ? (
        <button
          type="button"
          onClick={() => speak(strings.game.emptyProgram)}
          className="flex h-16 items-center px-2 text-lg font-bold text-ink/50"
        >
          {strings.game.emptyProgram.text}
        </button>
      ) : null}
    </div>
  );
}

function Trash() {
  const { setNodeRef, isOver } = useDroppable({ id: "trash" });
  return (
    <button
      ref={setNodeRef}
      type="button"
      aria-label={strings.game.trash.text}
      data-testid="trash"
      onClick={() => speak(strings.game.trash)}
      className={`flex size-20 items-center justify-center rounded-2xl border-4 border-dashed ${
        isOver
          ? "scale-110 border-[#e5484d] bg-[#ffe1e1] text-[#e5484d]"
          : "border-ink/40 bg-white/50 text-ink/60"
      }`}
    >
      <PixelIcon name="trash" size={40} />
    </button>
  );
}

export interface IconEditorProps {
  chips: Chip[];
  onChange: (chips: Chip[]) => void;
  toolbox: AvailableCommandId[];
  /** Editing is locked while Cubi runs. */
  locked: boolean;
  activeUid?: string;
  hintCommand?: AvailableCommandId;
  maxChips: number;
  /** Extra element placed over a toolbox chip (tutorial hand). */
  toolboxOverlay?: { command: AvailableCommandId; node: ReactNode };
  controls: ReactNode;
}

/** Icon-mode editor: toolbox (drag or tap to add), sortable program, trash to delete. */
export function IconEditor({
  chips,
  onChange,
  toolbox,
  locked,
  activeUid,
  hintCommand,
  maxChips,
  toolboxOverlay,
  controls,
}: IconEditorProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);

  const add = (command: AvailableCommandId, index = chips.length) => {
    if (chips.length >= maxChips) {
      speak(strings.game.full);
      playSfx("boing");
      return;
    }
    playSfx("pop");
    const next = [...chips];
    next.splice(index, 0, newChip(command));
    onChange(next);
  };

  const onDragStart = (e: DragStartEvent) =>
    setDragging((e.active.data.current as DragData) ?? null);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    const data = active.data.current as DragData | undefined;
    if (!data || !over) return;
    if (data.from === "toolbox") {
      if (over.id === "trash") return;
      const overIndex = chips.findIndex((c) => c.uid === over.id);
      add(data.command, overIndex >= 0 ? overIndex : chips.length);
      return;
    }
    if (over.id === "trash") {
      playSfx("boing");
      onChange(chips.filter((c) => c.uid !== data.uid));
      return;
    }
    const from = chips.findIndex((c) => c.uid === data.uid);
    const to = chips.findIndex((c) => c.uid === over.id);
    if (from >= 0 && to >= 0 && from !== to) {
      playSfx("pop");
      onChange(arrayMove(chips, from, to));
    }
  };

  const overlayCommand =
    dragging?.from === "toolbox"
      ? dragging.command
      : dragging?.from === "program"
        ? chips.find((c) => c.uid === dragging.uid)?.command
        : undefined;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      <div className="flex w-full flex-col gap-4">
        <SortableContext items={chips.map((c) => c.uid)} strategy={rectSortingStrategy}>
          <ProgramArea empty={chips.length === 0}>
            {chips.map((chip, i) => (
              <ProgramChip
                key={chip.uid}
                chip={chip}
                index={i}
                active={chip.uid === activeUid}
                disabled={locked}
              />
            ))}
          </ProgramArea>
        </SortableContext>
        {controls}
        <div
          className="flex items-center gap-4 rounded-3xl bg-white/40 p-3"
          aria-label={strings.game.toolboxLabel}
        >
          <div className="flex flex-1 flex-wrap gap-4">
            {toolbox.map((command) => (
              <ToolboxChip
                key={command}
                command={command}
                disabled={locked}
                hint={hintCommand === command}
                onTap={() => {
                  speak(commands[command].narration);
                  add(command);
                }}
                overlay={toolboxOverlay?.command === command ? toolboxOverlay.node : undefined}
              />
            ))}
          </div>
          <Trash />
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {overlayCommand ? <IconChip command={overlayCommand} size={72} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
