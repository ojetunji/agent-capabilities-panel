"use client";

import { headline } from "@/lib/capabilities";
import { useStore } from "@/lib/store";

/** Two-tone headline: what the agent can read (ink), what it can do (muted). */
export function Headline() {
  const lead = useStore((s) => headline(s.agent).lead);
  const rest = useStore((s) => headline(s.agent).rest);
  return (
    <h1 id="headline" tabIndex={-1} className="mt-1.5 focus:outline-none mb-5 max-w-[22ch] text-[clamp(28px,3.4vw,44px)] leading-[1.08] font-medium tracking-[-0.025em]">
      {lead} <span className="text-muted transition-colors duration-200">{rest}</span>
    </h1>
  );
}
