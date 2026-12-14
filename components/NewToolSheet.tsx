"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { projects } from "@/lib/capabilities";
import { INPUT_TYPES, RETURN_KINDS, TOOL_PERMISSIONS } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { CustomTool, InputType, Permission, ReturnKind, ToolInput } from "@/lib/types";
import { Dropdown } from "./Dropdown";
import { Icon } from "./Icon";
import { Chip, IconButton, Pill } from "./ui";

const DEFAULT_INPUTS: ToolInput[] = [
  { name: "exercise", type: "Text", required: true },
  { name: "duration", type: "Number", required: true },
  { name: "date", type: "Date", required: false },
];

const blank = "field-sizing-content inline-block min-w-[3ch] max-w-full rounded-none border-0 border-b border-dashed border-line-strong bg-transparent px-0.5 text-xl text-ink outline-none focus:border-accent focus-visible:outline-none";
const field = "border-b border-line px-[18px] py-4 last:border-b-0";

let seq = 0;

/** "+ New tool" button and the sheet it opens: a sentence builder plus an inputs table. */
export function NewToolSheet() {
  const list = useStore(useShallow((s) => projects(s.agent)));
  const change = useStore((s) => s.change);
  const notify = useStore((s) => s.notify);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [when, setWhen] = useState("");
  const [project, setProject] = useState("");
  const [permission, setPermission] = useState<Permission>("ask");
  const [inputs, setInputs] = useState<ToolInput[]>([]);
  const [returns, setReturns] = useState<ReturnKind>("The new entry");
  const [error, setError] = useState("");
  const nameRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setName("Log a workout");
    setWhen("the user tells it about a session");
    setProject(list[0]?.id ?? "");
    setPermission("ask");
    setInputs(DEFAULT_INPUTS.map((i) => ({ ...i })));
    setReturns("The new entry");
    setError("");
  };

  const patchInput = (i: number, patch: Partial<ToolInput>) =>
    setInputs((rows) => rows.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  const create = () => {
    const n = name.trim();
    const w = when.trim();
    if (!n || !w) {
      setError("Add a name and when to use it.");
      return;
    }
    if (!project) {
      setError("Add a project to Can read first, so the tool has somewhere to write.");
      return;
    }
    const tool: CustomTool = {
      id: `tool-${Date.now()}-${++seq}`,
      app: "Custom tool",
      name: n,
      when: w,
      description: `Use when ${w}`,
      risk: "edit",
      permission,
      scope: [project],
      inputs: inputs.filter((r) => r.name.trim()),
      returns,
      custom: true,
    };
    change((s) => ({ ...s, tools: [...s.tools, tool] }));
    setOpen(false);
    notify("Tool created");
    requestAnimationFrame(() => document.getElementById("tools")?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(o) => {
        if (o) reset();
        setOpen(o);
      }}
    >
      <Dialog.Trigger asChild>
        <Pill variant="primary" id="new-tool-button">
          + New tool
        </Pill>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="veil fixed inset-0 z-40 bg-veil" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            nameRef.current?.focus();
          }}
          className="sheet fixed inset-y-0 right-0 z-[41] flex w-[min(520px,100%)] flex-col border-l border-line bg-s1"
        >
          <div className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-4">
            <Dialog.Title className="text-[17px] font-medium tracking-[-0.015em]">New tool</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton aria-label="Close">
                <Icon name="x" />
              </IconButton>
            </Dialog.Close>
          </div>

          <form
            id="new-tool"
            className="flex-1 overflow-y-auto py-1"
            onSubmit={(e) => {
              e.preventDefault();
              create();
            }}
          >
            <div className={field}>
              <p className="text-xl leading-[1.5] tracking-[-0.01em]">
                FitCoach should use{" "}
                <input
                  ref={nameRef}
                  aria-label="Tool name"
                  size={Math.max(name.length, 6)}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={blank}
                />{" "}
                when{" "}
                <input
                  aria-label="Use this when"
                  size={Math.max(when.length, 8)}
                  value={when}
                  onChange={(e) => setWhen(e.target.value)}
                  className={blank}
                />{" "}
                and add it to{" "}
                {list.length > 0 ? (
                  <Dropdown
                    variant="inline"
                    label="Project"
                    value={project}
                    onChange={setProject}
                    options={list.map((p) => ({ value: p.id, label: p.name }))}
                  />
                ) : (
                  <span className="text-muted">a project</span>
                )}
                ,{" "}
                <Dropdown
                  variant="inline"
                  label="Permission"
                  value={permission}
                  onChange={setPermission}
                  options={TOOL_PERMISSIONS}
                />
                .
              </p>
            </div>

            <fieldset className={field}>
              <legend className="float-left mb-2 w-full text-[13px] text-muted">Inputs it needs</legend>
              <div className="clear-both">
                {inputs.map((r, i) => (
                  <div key={i} className="mb-3 grid grid-cols-[128px_minmax(0,1fr)_36px] items-center gap-2 sm:mb-2 sm:grid-cols-[minmax(0,1fr)_128px_auto_36px]">
                    <input
                      aria-label={`Input ${i + 1} name`}
                      value={r.name}
                      onChange={(e) => patchInput(i, { name: e.target.value })}
                      className="col-span-full w-full rounded-md border border-line bg-s2 px-3.5 py-[9px] text-base outline-none focus:border-line-focus sm:col-span-1"
                    />
                    <Dropdown
                      variant="compact"
                      label={`Input ${i + 1} type`}
                      value={r.type}
                      onChange={(v: InputType) => patchInput(i, { type: v })}
                      options={INPUT_TYPES.map((t) => ({ value: t, label: t }))}
                    />
                    <label className="flex items-center gap-1.5 text-[13px] whitespace-nowrap">
                      <input
                        type="checkbox"
                        className="size-4 accent-accent"
                        checked={r.required}
                        onChange={(e) => patchInput(i, { required: e.target.checked })}
                      />
                      Required
                    </label>
                    <IconButton
                      aria-label={`Remove input ${r.name || i + 1}`}
                      onClick={() => setInputs((rows) => rows.filter((_, k) => k !== i))}
                    >
                      <Icon name="x" />
                    </IconButton>
                  </div>
                ))}
                {inputs.length === 0 && <p className="mb-2 text-[13px] text-muted">No inputs. FitCoach will call it with nothing.</p>}
                <Chip onClick={() => setInputs((rows) => [...rows, { name: "notes", type: "Text", required: false }])}>
                  + Add input
                </Chip>
              </div>
            </fieldset>

            <div className={field}>
              <label htmlFor="tool-returns" className="mb-2 block text-[13px] text-muted">
                What it returns to FitCoach
              </label>
              <Dropdown
                id="tool-returns"
                value={returns}
                onChange={setReturns}
                options={RETURN_KINDS.map((r) => ({ value: r, label: r }))}
              />
            </div>
            <p className={`${field} text-[13px] text-muted`}>
              Need branching or more steps? You can extend this tool in the flow editor after creating it.
            </p>
          </form>

          <div className="flex items-center justify-between gap-2 border-t border-line px-[18px] py-3.5">
            <span role="alert" className="text-[13px] text-accent">
              {error}
            </span>
            <div className="flex gap-2">
              <Dialog.Close asChild>
                <Pill>Cancel</Pill>
              </Dialog.Close>
              <Pill variant="primary" type="submit" form="new-tool">
                Create tool
              </Pill>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
