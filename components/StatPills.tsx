"use client";

import { useShallow } from "zustand/react/shallow";
import { summary } from "@/lib/capabilities";
import { useStore } from "@/lib/store";

export function StatPills() {
  const sm = useStore(useShallow((s) => summary(s.agent)));
  const stats: [string, string | number, string][] = [
    ["#read", sm.sources, "sources"],
    ["#do", sm.allowedChanges, "changes allowed"],
    ["#do", sm.askFirst, "ask first"],
    ["#tools", sm.customTools, "custom tools"],
    ["#role", sm.model, "model"],
  ];
  return (
    <ul className="mb-[22px] flex flex-wrap gap-2" aria-label="Summary">
      {stats.map(([href, value, label]) => (
        <li key={label}>
          <a
            href={href}
            className="inline-flex items-baseline gap-1.5 rounded-full border border-line bg-s1 px-3.5 py-2 text-sm text-muted transition-colors duration-150 hover:border-line-hover"
          >
            <strong className="font-semibold text-ink tabular-nums">{value}</strong>
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
