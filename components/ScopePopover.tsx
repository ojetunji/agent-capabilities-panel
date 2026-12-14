"use client";

import * as Popover from "@radix-ui/react-popover";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { findAction, projects, scopeLabel, withProject } from "@/lib/capabilities";
import { useStore } from "@/lib/store";
import type { Action } from "@/lib/types";
import { arrowNav, menuItem, menuPanel } from "./AddSourceMenu";
import { Icon } from "./Icon";
import { Chip } from "./ui";

const checkbox = "size-4 flex-none accent-accent";

/** Limit an action to some projects. Ticking every project means All. */
export function ScopePopover({ action, disabled }: { action: Action; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const label = useStore((s) => scopeLabel(s.agent, action));
  const list = useStore(useShallow((s) => projects(s.agent)));
  const change = useStore((s) => s.change);

  const update = (fn: (a: Action) => Action["scope"]) =>
    change((s) => {
      const next = structuredClone(s);
      const a = findAction(next, action.id);
      if (a) a.scope = fn(a);
      return next;
    });

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild disabled={disabled}>
        <Chip aria-label={`Projects for ${action.name}: ${label}`} disabled={disabled}>
          {label}
          <Icon name="chevron" className="size-3.5" />
        </Chip>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content align="end" sideOffset={6} className={menuPanel} onKeyDown={arrowNav}>
          <fieldset>
            <legend className="sr-only">Projects {action.name} can use</legend>
            <label className={menuItem}>
              <input
                type="checkbox"
                className={checkbox}
                checked={action.scope === "all"}
                onChange={(e) => {
                  const all = e.target.checked;
                  update(() => (all ? "all" : []));
                  setOpen(false);
                }}
              />
              <span className="flex-1">All projects</span>
            </label>
            {list.map((p) => (
              <label key={p.id} className={menuItem}>
                <input
                  type="checkbox"
                  className={checkbox}
                  checked={action.scope === "all" || action.scope.includes(p.id)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    update((a) => withProject(useStore.getState().agent, a.scope, p.id, checked));
                  }}
                />
                <span className="flex-1">{p.name}</span>
              </label>
            ))}
          </fieldset>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
