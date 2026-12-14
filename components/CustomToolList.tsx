"use client";

import { scopeLabel } from "@/lib/capabilities";
import { focusAfterRemoval } from "@/lib/focus";
import { useStore } from "@/lib/store";
import { Icon } from "./Icon";
import { NewToolSheet } from "./NewToolSheet";
import { Card, IconButton, SectionHeader } from "./ui";

export function CustomToolList() {
  const agent = useStore((s) => s.agent);
  const change = useStore((s) => s.change);
  const notify = useStore((s) => s.notify);

  return (
    <section id="tools" aria-labelledby="tools-title" className="pt-11">
      <SectionHeader
        id="tools"
        title="Custom tools"
        description="Your own actions, described the way FitCoach needs to understand them: when to use it, what it takes, what it returns."
        action={<NewToolSheet />}
      />
      <Card>
        <ul aria-label="Custom tools">
          {agent.tools.length === 0 && (
            <li className="grid grid-cols-[36px_minmax(0,1fr)] items-center gap-3 px-4 py-3">
              <span className="grid size-9 place-items-center rounded-md bg-s2 text-muted">
                <Icon name="tool" />
              </span>
              <div>
                <div className="font-medium">No custom tools yet</div>
                <div className="text-[13px] text-muted">
                  Create one in plain words. FitCoach gets a name, a reason to use it and the inputs it needs.
                </div>
              </div>
            </li>
          )}
          {agent.tools.map((t, i) => (
            <li
              key={t.id}
              className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
            >
              <span className="grid size-9 place-items-center rounded-md bg-s2 text-muted">
                <Icon name="tool" />
              </span>
              <div>
                <div className="font-medium">{t.name}</div>
                <div className="text-[13px] text-muted">
                  Used when {t.when} · {t.inputs.length} input{t.inputs.length === 1 ? "" : "s"} · {scopeLabel(agent, t)}
                </div>
              </div>
              <IconButton
                aria-label={`Delete ${t.name}`}
                data-delete-tool
                onClick={() => {
                  change((s) => ({ ...s, tools: s.tools.filter((x) => x.id !== t.id) }));
                  notify("Tool deleted · Undo available");
                  focusAfterRemoval("[data-delete-tool]", i, "new-tool-button");
                }}
              >
                <Icon name="x" />
              </IconButton>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
