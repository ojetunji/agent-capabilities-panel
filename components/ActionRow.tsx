"use client";

import clsx from "clsx";
import { findAction } from "@/lib/capabilities";
import { useStore } from "@/lib/store";
import type { Action, Permission } from "@/lib/types";
import { LockBadge } from "./LockBadge";
import { PermissionControl } from "./PermissionControl";
import { ScopePopover } from "./ScopePopover";

export function ActionRow({ action }: { action: Action }) {
  const change = useStore((s) => s.change);

  const setPermission = (p: Permission) =>
    change((s) => {
      if (findAction(s, action.id)?.permission === p) return s;
      const next = structuredClone(s);
      findAction(next, action.id)!.permission = p;
      return next;
    });

  return (
    <li
      data-testid={`action-${action.id}`}
      className="grid grid-cols-1 items-center gap-x-3.5 gap-y-3 border-b border-line px-4 py-3.5 last:border-b-0 min-[701px]:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      <div>
        <div className={clsx("font-medium", action.locked && "text-muted")}>
          {action.name}
          <span className="ml-1.5 text-xs font-normal text-dim-text">{action.app}</span>
        </div>
        <div className="text-[13px] text-muted">{action.description}</div>
        {action.public && action.permission === "allowed" && (
          <div className="mt-0.5 text-xs text-accent">Public action. Consider Ask first.</div>
        )}
      </div>
      {/* Narrow: permission first, scope after (wraps under it if needed). Wide: scope, then permission. */}
      <div className="flex flex-wrap items-center gap-2 min-[701px]:contents">
        <div className="order-last min-[701px]:order-none min-[701px]:justify-self-end">
          {action.locked ? <LockBadge /> : <ScopePopover action={action} disabled={action.risk === "send"} />}
        </div>
        <PermissionControl
          value={action.permission}
          onChange={setPermission}
          label={`Permission for ${action.name}`}
          disabled={action.locked}
        />
      </div>
    </li>
  );
}
