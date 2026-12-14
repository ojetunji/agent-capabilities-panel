"use client";

import clsx from "clsx";
import { MODELS } from "@/lib/seed";
import type { Model } from "@/lib/types";
import { Dropdown } from "./Dropdown";

/** Model dropdown with relative cost bars (1–3) and a caption. */
export function ModelSelect({ value, onChange, id }: { value: Model; onChange: (m: Model) => void; id: string }) {
  const m = MODELS.find((x) => x.value === value) ?? MODELS[1];
  return (
    <>
      <Dropdown id={id} value={value} onChange={onChange} options={MODELS} />
      <div className="mt-2 flex items-center gap-[3px] text-[13px] text-muted">
        <span className="sr-only">Relative cost: {m.cost} of 3.</span>
        {[1, 2, 3].map((i) => (
          <i key={i} aria-hidden="true" className={clsx("h-1 w-3.5 rounded-[2px]", i <= m.cost ? "bg-ink" : "bg-s3")} />
        ))}
        <span className="ml-1.5">{m.caption}</span>
      </div>
    </>
  );
}
