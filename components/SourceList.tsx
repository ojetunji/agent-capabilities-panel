"use client";

import { removeSource } from "@/lib/capabilities";
import { focusAfterRemoval } from "@/lib/focus";
import { useStore } from "@/lib/store";
import type { Source } from "@/lib/types";
import { AddSourceMenu } from "./AddSourceMenu";
import { Icon } from "./Icon";
import { Card, IconButton, SectionHeader } from "./ui";

const kindLabel: Record<Source["kind"], string> = { project: "project", text: "Text note", file: "Uploaded file" };

export function SourceList() {
  const sources = useStore((s) => s.agent.sources);
  const items = useStore((s) => s.items);
  const change = useStore((s) => s.change);
  const notify = useStore((s) => s.notify);

  return (
    <section id="read" aria-labelledby="read-title" className="pt-11">
      <SectionHeader
        id="read"
        title="Can read"
        description="Projects and files FitCoach uses as knowledge. They sync when content changes."
        action={<AddSourceMenu />}
      />
      <Card>
        <ul aria-label="Sources">
          {sources.length === 0 && (
            <li className="px-4 py-4 text-[13px] text-muted">
              No sources. FitCoach can only use what’s in the chat.
            </li>
          )}
          {sources.map((s, i) => (
            <li
              key={s.id}
              data-testid={`source-${s.id}`}
              className="grid grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 border-b border-line px-4 py-3 last:border-b-0"
            >
              <span className="grid size-9 place-items-center rounded-md bg-s2 text-muted">
                <Icon name={s.kind === "project" ? "project" : s.kind === "text" ? "text" : "file"} />
              </span>
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="text-[13px] text-muted">
                  {s.kind === "project" ? `${items[s.id] ?? 0} items · project` : kindLabel[s.kind]}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden items-center gap-1.5 text-[13px] whitespace-nowrap text-muted min-[400px]:flex">
                  <i aria-hidden="true" className="size-1.5 rounded-full bg-synced" />
                  Synced
                </span>
                <IconButton
                  aria-label={`Remove ${s.name}`}
                  data-remove-source
                  onClick={() => {
                    change((st) => removeSource(st, s.id));
                    notify("Source removed · Undo available");
                    focusAfterRemoval("[data-remove-source]", i, "add-source");
                  }}
                >
                  <Icon name="x" />
                </IconButton>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  );
}
