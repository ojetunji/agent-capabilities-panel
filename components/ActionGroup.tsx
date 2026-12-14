"use client";

import * as Collapsible from "@radix-ui/react-collapsible";
import { useState } from "react";
import { useShallow } from "zustand/react/shallow";
import { allActions, setAllEditsAsk } from "@/lib/capabilities";
import { GROUPS } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { Action, Risk } from "@/lib/types";
import { ActionRow } from "./ActionRow";
import { Icon } from "./Icon";
import { Pill, SectionHeader } from "./ui";

export function ActionGroup({ title, hint, actions }: { risk: Risk; title: string; hint: string; actions: Action[] }) {
  const [open, setOpen] = useState(true);
  const on = actions.filter((a) => a.permission !== "off").length;

  return (
    <Collapsible.Root open={open} onOpenChange={setOpen} className="mb-3.5 rounded-2xl border border-line bg-s1">
        <h3>
          <Collapsible.Trigger
            className="group flex w-full items-center gap-2.5 rounded-2xl px-4 py-3.5 text-left data-[state=open]:rounded-b-none data-[state=open]:border-b data-[state=open]:border-line"
          >
            <span className="flex-1 font-medium">
              {title}
              <span className="ml-1.5 hidden text-[13px] font-normal text-muted sm:inline">{hint}</span>
            </span>
            <span className="text-[13px] whitespace-nowrap text-muted">
              {on} of {actions.length} on
            </span>
            <Icon name="chevron" className="transition-transform duration-200 ease-out group-data-[state=closed]:-rotate-90" />
          </Collapsible.Trigger>
        </h3>
        <Collapsible.Content>
          <ul aria-label={`${title} actions`}>
            {actions.length === 0 ? (
              <li className="px-4 py-3.5 text-[13px] text-muted">No {title.toLowerCase()} actions yet.</li>
            ) : (
              actions.map((a) => <ActionRow key={a.id} action={a} />)
            )}
          </ul>
        </Collapsible.Content>
    </Collapsible.Root>
  );
}

/** The "Can do" section: every action, grouped by risk. */
export function CanDo() {
  const all = useStore(useShallow((s) => allActions(s.agent)));
  const change = useStore((s) => s.change);
  const byRisk = (r: Risk) => all.filter((a) => a.risk === r);

  return (
    <section id="do" aria-labelledby="do-title" className="pt-11">
      <SectionHeader
        id="do"
        title="Can do"
        description="Every action FitCoach can take, grouped by risk. Each one is Off, Ask first or Allowed, and can be limited to certain projects."
        action={<Pill onClick={() => change(setAllEditsAsk)}>Set all edits to Ask first</Pill>}
      />
      {GROUPS.map((g) => (
        <ActionGroup key={g.risk} {...g} actions={byRisk(g.risk)} />
      ))}
    </section>
  );
}
