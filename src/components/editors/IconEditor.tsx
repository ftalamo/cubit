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
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useState, type MouseEvent, type ReactNode } from "react";
import { PixelIcon } from "@/components/ui/PixelIcon";
import { commands, type AvailableCommandId } from "@/content/commands";
import { strings } from "@/content/strings.es-CL";
import { playSfx } from "@/lib/audio/sfx";
import { speak } from "@/lib/audio/speak";
import {
  countChips,
  depthOf,
  findChip,
  insertChip,
  locate,
  MAIN,
  MAX_REPEAT_DEPTH,
  moveChip,
  newChip,
  nextTimes,
  removeChip,
  setTimes,
  type Chip,
} from "@/lib/game/chips";
import { IconChip } from "./IconChip";

export type { Chip };

type DragData = { from: "toolbox"; command: AvailableCommandId } | { from: "program"; uid: string };

const BODY_PREFIX = "body:";

/** Where a drop lands: container id and index inside it. */
function dropTarget(
  chips: Chip[],
  overId: UniqueIdentifier,
): { container: string; index: number } | undefined {
  const id = String(overId);
  if (id === "program") return { container: MAIN, index: chips.length };
  if (id.startsWith(BODY_PREFIX)) {
    const uid = id.slice(BODY_PREFIX.length);
    return { container: uid, index: findChip(chips, uid)?.body?.length ?? 0 };
  }
  return locate(chips, id);
}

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
        size={76}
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

interface TreeContext {
  locked: boolean;
  activeUid?: string;
  iterations: Record<string, string>;
  target: string;
  setTarget: (container: string) => void;
  onTimes: (uid: string) => void;
  /** Leave a repeat block: new chips go to the container that holds it. */
  onClose: (uid: string) => void;
}

function ProgramChip({ chip, path, ctx }: { chip: Chip; path: string; ctx: TreeContext }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: chip.uid,
    data: { from: "program", uid: chip.uid } satisfies DragData,
    disabled: ctx.locked,
  });
  return (
    <IconChip
      command={chip.command}
      size={58}
      innerRef={setNodeRef}
      dragProps={{ ...attributes, ...listeners }}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      dragging={isDragging}
      active={chip.uid === ctx.activeUid}
      testId={`chip-${path}`}
      onTap={() => speak(commands[chip.command].narration)}
    />
  );
}

function RepeatBlock({ chip, path, ctx }: { chip: Chip; path: string; ctx: TreeContext }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: chip.uid,
    data: { from: "program", uid: chip.uid } satisfies DragData,
    disabled: ctx.locked,
  });
  const { setNodeRef: setBodyRef, isOver: bodyOver } = useDroppable({
    id: `${BODY_PREFIX}${chip.uid}`,
  });
  const times = chip.times ?? 2;
  const isTarget = ctx.target === chip.uid;
  const iteration = ctx.iterations[chip.uid];
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={(e: MouseEvent) => e.stopPropagation()}
      className={`flex items-stretch gap-2 rounded-2xl border-4 bg-cmd-repeat/20 p-1.5 ${
        isTarget ? "border-glow ring-4 ring-glow/70" : "border-cmd-repeat"
      } ${isDragging ? "opacity-40" : ""}`}
      data-testid={`repeat-${path}`}
    >
      <div className="flex flex-col items-center gap-1">
        <IconChip
          command="repeat"
          size={58}
          dragProps={{ ...attributes, ...listeners }}
          active={chip.uid === ctx.activeUid}
          testId={`chip-${path}`}
          onTap={() => {
            speak(strings.game.repeatTimes(times));
            ctx.setTarget(chip.uid);
          }}
        />
        <button
          type="button"
          data-testid={`times-${path}`}
          data-times={times}
          aria-label={strings.game.repeatTimes(times).text}
          disabled={ctx.locked}
          onClick={() => ctx.onTimes(chip.uid)}
          className="flex min-h-14 w-[58px] flex-col items-center justify-center rounded-xl border-4 border-ink/70 bg-paper text-2xl leading-none font-black text-cmd-repeat"
        >
          {iteration ?? `×${times}`}
          <span className="mt-0.5 flex gap-0.5" aria-hidden="true">
            {Array.from({ length: times }, (_, i) => (
              <span key={i} className="size-1.5 rounded-full bg-cmd-repeat" />
            ))}
          </span>
        </button>
      </div>
      <div
        ref={setBodyRef}
        data-testid={`body-${path}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) ctx.setTarget(chip.uid);
        }}
        className={`flex min-h-[124px] min-w-24 flex-1 flex-wrap content-start items-start gap-2 rounded-xl border-4 border-dashed p-2 ${
          bodyOver ? "border-glow bg-glow/20" : "border-cmd-repeat/40 bg-white/60"
        }`}
      >
        <ChipList chips={chip.body ?? []} prefix={`${path}-`} ctx={ctx} />
      </div>
      {isTarget ? (
        <button
          type="button"
          data-testid={`close-${path}`}
          aria-label={strings.game.closeRepeat.text}
          onClick={() => {
            speak(strings.game.closeRepeat);
            ctx.onClose(chip.uid);
          }}
          className="flex w-12 items-center justify-center self-center rounded-xl border-4 border-ink/60 bg-cmd-move py-3 text-white"
        >
          <PixelIcon name="check" size={24} />
        </button>
      ) : null}
    </div>
  );
}

function ChipList({ chips, prefix, ctx }: { chips: Chip[]; prefix: string; ctx: TreeContext }) {
  return (
    <SortableContext items={chips.map((c) => c.uid)} strategy={rectSortingStrategy}>
      {chips.map((chip, i) =>
        chip.command === "repeat" ? (
          <RepeatBlock key={chip.uid} chip={chip} path={`${prefix}${i}`} ctx={ctx} />
        ) : (
          <ProgramChip key={chip.uid} chip={chip} path={`${prefix}${i}`} ctx={ctx} />
        ),
      )}
    </SortableContext>
  );
}

function ProgramArea({
  children,
  empty,
  isTarget,
  onTapBackground,
}: {
  children: ReactNode;
  empty: boolean;
  isTarget: boolean;
  onTapBackground: () => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: "program" });
  return (
    <div
      ref={setNodeRef}
      data-testid="program"
      onClick={(e) => {
        if (e.target === e.currentTarget) onTapBackground();
      }}
      className={`flex min-h-44 flex-wrap content-start items-start gap-3 rounded-3xl border-4 p-3 ${
        isOver
          ? "border-glow bg-glow/20"
          : isTarget
            ? "border-cmd-turn/60 bg-white/80"
            : "border-ink/30 bg-white/70"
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
      className={`flex size-20 shrink-0 items-center justify-center rounded-2xl border-4 border-dashed ${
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
  /** Current iteration label per repeat uid while running ("2/3"). */
  iterations?: Record<string, string>;
  hintCommand?: AvailableCommandId;
  maxChips: number;
  /** Extra element placed over a toolbox chip (tutorial hand). */
  toolboxOverlay?: { command: AvailableCommandId; node: ReactNode };
  controls: ReactNode;
}

/**
 * Icon-mode editor: toolbox (drag or tap to add), sortable program with nestable
 * "repeat" blocks, trash to delete. Tapped chips go into the highlighted container.
 */
export function IconEditor({
  chips,
  onChange,
  toolbox,
  locked,
  activeUid,
  iterations = {},
  hintCommand,
  maxChips,
  toolboxOverlay,
  controls,
}: IconEditorProps) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const [dragging, setDragging] = useState<DragData | null>(null);
  const [rawTarget, setTarget] = useState<string>(MAIN);
  // The highlighted container may have been deleted: fall back to the main program.
  const target = rawTarget === MAIN || findChip(chips, rawTarget) ? rawTarget : MAIN;

  const add = (command: AvailableCommandId, container: string, index?: number) => {
    if (countChips(chips) >= maxChips) {
      speak(strings.game.full);
      playSfx("boing");
      return;
    }
    // Repeats nest at most MAX_REPEAT_DEPTH deep; deeper ones go to the main program.
    const where =
      command === "repeat" && depthOf(chips, container) >= MAX_REPEAT_DEPTH ? MAIN : container;
    const chip = newChip({ command });
    const at =
      index ?? (where === MAIN ? chips.length : (findChip(chips, where)?.body?.length ?? 0));
    playSfx("pop");
    onChange(insertChip(chips, where, at, chip));
    if (command === "repeat") setTarget(chip.uid);
  };

  const ctx: TreeContext = {
    locked,
    activeUid,
    iterations,
    target,
    setTarget,
    onClose: (uid) => setTarget(locate(chips, uid)?.container ?? MAIN),
    onTimes: (uid) => {
      const chip = findChip(chips, uid);
      if (!chip) return;
      const times = nextTimes(chip.times ?? 2);
      playSfx("tap");
      speak(strings.game.repeatTimes(times));
      onChange(setTimes(chips, uid, times));
    },
  };

  const onDragStart = (e: DragStartEvent) =>
    setDragging((e.active.data.current as DragData) ?? null);

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    const data = active.data.current as DragData | undefined;
    if (!data || !over) return;
    if (over.id === "trash") {
      if (data.from === "program") {
        playSfx("boing");
        onChange(removeChip(chips, data.uid));
      }
      return;
    }
    const where = dropTarget(chips, over.id);
    if (!where) return;
    if (data.from === "toolbox") {
      add(data.command, where.container, where.index);
      return;
    }
    if (data.uid === over.id) return;
    playSfx("pop");
    onChange(moveChip(chips, data.uid, where.container, where.index));
  };

  const overlayCommand =
    dragging?.from === "toolbox"
      ? dragging.command
      : dragging?.from === "program"
        ? findChip(chips, dragging.uid)?.command
        : undefined;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      <div className="flex w-full flex-col gap-3">
        <ProgramArea
          empty={chips.length === 0}
          isTarget={target === MAIN}
          onTapBackground={() => setTarget(MAIN)}
        >
          <ChipList chips={chips} prefix="" ctx={ctx} />
        </ProgramArea>
        {controls}
        <div
          className="flex items-center gap-3 rounded-3xl bg-white/40 p-3"
          aria-label={strings.game.toolboxLabel}
        >
          <div className="flex flex-1 flex-wrap gap-3">
            {toolbox.map((command) => (
              <ToolboxChip
                key={command}
                command={command}
                disabled={locked}
                hint={hintCommand === command}
                onTap={() => {
                  speak(commands[command].narration);
                  add(command, target);
                }}
                overlay={toolboxOverlay?.command === command ? toolboxOverlay.node : undefined}
              />
            ))}
          </div>
          <Trash />
        </div>
      </div>
      <DragOverlay dropAnimation={null}>
        {overlayCommand ? <IconChip command={overlayCommand} size={64} /> : null}
      </DragOverlay>
    </DndContext>
  );
}
