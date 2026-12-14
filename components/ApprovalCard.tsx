"use client";

import clsx from "clsx";
import type { PreviewLine } from "@/lib/chat";
import { Pill } from "./ui";

export type ApprovalStatus = "pending" | "approved" | "declined";

/** Before → after preview with Approve / Decline for an Ask first action. */
export function ApprovalCard({
  title,
  project,
  preview,
  status,
  onDecide,
}: {
  title: string;
  project: string;
  preview: PreviewLine[];
  status: ApprovalStatus;
  onDecide: (approved: boolean) => void;
}) {
  const done = status !== "pending";
  return (
    <div
      role="group"
      aria-label={title}
      className={clsx(
        "self-stretch rounded-2xl border bg-s1 px-4 py-3.5 text-sm transition-[border-color,opacity] duration-200",
        done ? "border-line opacity-75" : "border-accent/35",
      )}
    >
      <div className="mb-2 flex items-center gap-2 text-[13px] text-accent">
        <i aria-hidden="true" className="size-1.5 rounded-full bg-accent" />
        {title}
      </div>
      <div>{project}</div>
      <div className="my-2.5 rounded-md bg-s2 px-3 py-2.5 text-[13px] leading-[1.7]">
        {preview.map((l) => (
          <div key={l.text} className={l.tone === "add" ? "text-add" : l.tone === "remove" ? "text-remove" : "text-muted"}>
            {l.text}
          </div>
        ))}
      </div>
      {done ? (
        <span className="text-[13px] text-muted">{status === "approved" ? "Approved" : "Declined"}</span>
      ) : (
        <div className="flex gap-2">
          <Pill size="sm" variant="primary" onClick={() => onDecide(true)}>
            Approve
          </Pill>
          <Pill size="sm" onClick={() => onDecide(false)}>
            Decline
          </Pill>
        </div>
      )}
    </div>
  );
}
