"use client";

import * as RadioGroup from "@radix-ui/react-radio-group";
import clsx from "clsx";
import { PERMISSIONS } from "@/lib/seed";
import type { Permission } from "@/lib/types";

/**
 * Off / Ask first / Allowed as a radiogroup with a sliding thumb.
 * Arrow keys move between options (Radix roving focus).
 */
export function PermissionControl({
  value,
  onChange,
  label,
  disabled,
}: {
  value: Permission;
  onChange: (p: Permission) => void;
  label: string;
  disabled?: boolean;
}) {
  const index = PERMISSIONS.findIndex((p) => p.value === value);
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(v) => onChange(v as Permission)}
      onKeyDown={(e) => {
        // Radix selects on arrow focus only while the key is still held, so a
        // quick tap moves focus without selecting. Select here instead.
        if (disabled || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
        const step = e.key === "ArrowRight" ? 1 : -1;
        const next = PERMISSIONS[(index + step + PERMISSIONS.length) % PERMISSIONS.length];
        onChange(next.value);
      }}
      disabled={disabled}
      aria-label={label}
      orientation="horizontal"
      data-value={value}
      className={clsx(
        "relative inline-grid auto-cols-fr grid-flow-col rounded-full border border-line bg-s2 p-[3px]",
        disabled && "opacity-40",
      )}
    >
      <span
        aria-hidden="true"
        className={clsx(
          "absolute top-[3px] bottom-[3px] left-[3px] w-[calc((100%-6px)/3)] rounded-full transition-[transform,background-color,box-shadow] duration-200 ease-out",
          value === "allowed" && "bg-ink",
          value === "ask" && "bg-accent-soft shadow-[inset_0_0_0_1px_var(--color-accent-edge)]",
          value === "off" && "bg-s3",
        )}
        style={{ transform: `translateX(${index * 100}%)` }}
      />
      {PERMISSIONS.map((p) => (
        <RadioGroup.Item
          key={p.value}
          value={p.value}
          className={clsx(
            "relative z-[1] h-8 rounded-full px-3 text-[13px] whitespace-nowrap transition-colors duration-150 disabled:cursor-default",
            p.value !== value ? "text-muted hover:text-ink disabled:hover:text-muted" : value === "allowed" ? "text-black" : "text-ink",
          )}
        >
          {p.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
