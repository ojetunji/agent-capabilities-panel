"use client";

import * as Popover from "@radix-ui/react-popover";
import { useRef, useState, type KeyboardEvent } from "react";
import { WORKOUT_LOG } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Source } from "@/lib/types";
import { Icon, type IconName } from "./Icon";
import { LockBadge } from "./LockBadge";
import { Pill } from "./ui";

export const menuItem =
  "flex min-h-10 w-full items-center gap-2.5 rounded-[9px] p-2.5 text-left text-sm outline-none hover:bg-s3 focus-visible:bg-s3 focus-visible:outline-none disabled:cursor-default disabled:hover:bg-transparent";
export const menuPanel = "pop-in z-50 min-w-60 rounded-xl border border-line-pop bg-s2 p-1.5 shadow-pop";

/** Up/Down move between enabled buttons in a popover list. */
export function arrowNav(e: KeyboardEvent<HTMLElement>) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const els = [...e.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled)")];
  const i = els.indexOf(document.activeElement as HTMLElement);
  const next = e.key === "ArrowDown" ? Math.min(i + 1, els.length - 1) : Math.max(i - 1, 0);
  els[next]?.focus();
  e.preventDefault();
}

let seq = 0;

export function AddSourceMenu() {
  const [open, setOpen] = useState(false);
  const hasLog = useStore((s) => s.agent.sources.some((x) => x.id === WORKOUT_LOG.id));
  const change = useStore((s) => s.change);
  const notify = useStore((s) => s.notify);
  const trigger = useRef<HTMLButtonElement>(null);

  const add = (source: Source, first = false) => {
    change((s) => ({ ...s, sources: first ? [source, ...s.sources] : [...s.sources, source] }));
    setOpen(false);
    notify("Source added");
  };

  const options: { icon: IconName; label: string; onSelect?: () => void; locked?: boolean }[] = [
    { icon: "file", label: "Upload a file", onSelect: () => add({ id: `file-${++seq}`, name: "Race plan.pdf", kind: "file" }) },
    { icon: "text", label: "Paste text", onSelect: () => add({ id: `text-${++seq}`, name: "Training notes", kind: "text" }) },
    ...(hasLog ? [] : [{ icon: "project" as const, label: "Workout Log", onSelect: () => add({ ...WORKOUT_LOG }, true) }]),
    { icon: "globe", label: "Website", locked: true },
    { icon: "file", label: "Google Drive", locked: true },
  ];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Pill ref={trigger} id="add-source">
          + Add source
        </Pill>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} className={menuPanel} aria-label="Add a source" onKeyDown={arrowNav}>
          {options.map((o) => (
            <button
              key={o.label}
              type="button"
              disabled={o.locked}
              onClick={o.onSelect}
              className={menuItem}
            >
              <Icon name={o.icon} className={o.locked ? "text-dim" : undefined} />
              <span className={o.locked ? "flex-1 text-muted" : "flex-1"}>{o.label}</span>
              {o.locked && <LockBadge label="Pro" />}
            </button>
          ))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
