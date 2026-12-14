"use client";

import { AnimatePresence, motion } from "motion/react";
import { useStore } from "@/lib/store";

/** One short confirmation at a time, announced politely. The store hides it after 1.8 s. */
export function Toast() {
  const toast = useStore((s) => s.toast);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-black"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
