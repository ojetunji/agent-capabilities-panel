import { Icon } from "./Icon";

/** Marks a feature that needs a higher plan. */
export function LockBadge({ label = "Pro plan" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-0.5 text-xs whitespace-nowrap text-muted">
      <Icon name="lock" className="size-3" />
      {label}
    </span>
  );
}
