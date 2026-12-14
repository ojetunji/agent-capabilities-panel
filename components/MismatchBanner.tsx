"use client";

import { AnimatePresence, motion } from "motion/react";
import { useShallow } from "zustand/react/shallow";
import { allowAskFirst, findAction, findMismatches, shortName } from "@/lib/capabilities";
import { focusById } from "@/lib/focus";
import { useStore } from "@/lib/store";
import { Pill } from "./ui";

/** Warns when the instructions promise something no enabled action allows. */
export function MismatchBanner() {
  const claims = useStore(useShallow((s) => findMismatches(s.agent)));
  const agentName = useStore((s) => shortName(s.agent.name));
  const change = useStore((s) => s.change);
  const notify = useStore((s) => s.notify);

  return (
    <div className="flex flex-col gap-2.5 empty:hidden">
      <AnimatePresence initial={false}>
        {claims.map((c) => (
          <motion.div
            key={c.key}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, marginBottom: -10 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="flex items-start gap-3.5 rounded-xl border border-accent-line bg-accent-soft px-[18px] py-4">
              <span aria-hidden="true" className="mt-2 size-2 flex-none rounded-full bg-accent" />
              <div>
                <p className="mb-2.5">
                  Your instructions say <q className="text-ink">{c.phrase.toLowerCase()}</q>, but {agentName} can’t{" "}
                  {c.label}. It will say it can and then fail.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Pill
                    variant="primary"
                    onClick={() => {
                      change((s) => allowAskFirst(s, c.actionId, c.projectId));
                      const a = findAction(useStore.getState().agent, c.actionId);
                      notify(`${a?.name ?? "Action"}: Ask first`);
                      focusById("headline");
                    }}
                  >
                    Allow, ask first
                  </Pill>
                  <Pill
                    onClick={() => {
                      change((s) => ({ ...s, dismissed: [...s.dismissed, c.key] }));
                      focusById("headline");
                    }}
                  >
                    Dismiss
                  </Pill>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
