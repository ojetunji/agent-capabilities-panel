"use client";

import { useEffect } from "react";
import { canSave } from "@/lib/capabilities";
import { useDirty, useStore } from "@/lib/store";
import { Pill } from "./ui";

const isTextField = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** Unsaved-changes state, Undo and Save. ⌘/Ctrl+Z undoes outside text fields. */
export function SaveBar() {
  const dirty = useDirty();
  const canUndo = useStore((s) => s.history.length > 0);
  const valid = useStore((s) => canSave(s.agent));
  const undo = useStore((s) => s.undo);
  const save = useStore((s) => s.save);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !isTextField(e.target)) {
        if (useStore.getState().history.length === 0) return;
        e.preventDefault();
        useStore.getState().undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex items-center gap-3">
      <span aria-live="polite" className="hidden text-[13px] whitespace-nowrap text-muted md:inline">
        {dirty ? (valid ? "Unsaved changes" : "Fix the errors to save") : ""}
      </span>
      <Pill onClick={undo} disabled={!canUndo} aria-keyshortcuts="Meta+Z Control+Z" title="Undo last change">
        Undo
      </Pill>
      <Pill variant="primary" onClick={save} disabled={!dirty || !valid}>
        Save
      </Pill>
    </div>
  );
}
