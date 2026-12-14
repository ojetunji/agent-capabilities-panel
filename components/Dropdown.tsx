"use client";

import * as Select from "@radix-ui/react-select";
import clsx from "clsx";
import { Icon } from "./Icon";

export interface Option<V extends string> {
  value: V;
  label: string;
}

/**
 * Custom dropdown (no native popup): rounded dark menu with an orange check
 * on the selected option. Radix gives it combobox + listbox roles and full
 * keyboard support. `inline` is the underlined style used inside sentences.
 */
export function Dropdown<V extends string>({
  value,
  onChange,
  options,
  label,
  id,
  variant = "field",
  className,
}: {
  value: V;
  onChange: (v: V) => void;
  options: readonly Option<V>[];
  /** Accessible name when there is no <label htmlFor>. */
  label?: string;
  id?: string;
  variant?: "field" | "inline" | "compact";
  className?: string;
}) {
  return (
    <Select.Root value={value} onValueChange={(v) => onChange(v as V)}>
      <Select.Trigger
        id={id}
        aria-label={label}
        className={clsx(
          "group flex items-center justify-between text-left transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          variant === "inline"
            ? "inline-flex gap-1.5 rounded-none border-b border-dashed border-line-strong px-0.5 align-baseline leading-[1.3] hover:border-accent data-[state=open]:border-accent"
            : "w-full gap-3 rounded-lg border border-line bg-s2 pr-3.5 pl-4 hover:border-line-hover data-[state=open]:border-line-strong data-[state=open]:bg-s3",
          variant === "field" && "h-[46px] text-[15px]",
          variant === "compact" && "h-[42px] pr-3 pl-3.5 text-[15px]",
          className,
        )}
      >
        <span className="truncate">
          <Select.Value />
        </span>
        <Select.Icon asChild>
          <Icon
            name="chevron"
            className={clsx(
              "text-muted transition-transform duration-200 ease-out group-data-[state=open]:rotate-180",
              variant === "inline" && "size-3.5",
            )}
          />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={6}
          align="start"
          className="pop-in z-50 max-h-[min(280px,var(--radix-select-content-available-height))] min-w-[max(var(--radix-select-trigger-width),200px)] overflow-hidden rounded-xl border border-line-pop bg-s2 p-1.5 text-sm leading-[1.4] text-ink shadow-pop"
        >
          <Select.Viewport>
            {options.map((o) => (
              <Select.Item
                key={o.value}
                value={o.value}
                className="flex min-h-10 items-center gap-2.5 rounded-[9px] px-3 py-2.5 whitespace-nowrap text-ink outline-none select-none data-[highlighted]:bg-s3 data-[state=checked]:bg-s3"
              >
                <Select.ItemText>{o.label}</Select.ItemText>
                <Select.ItemIndicator className="ml-auto text-accent">
                  <Icon name="check" />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
