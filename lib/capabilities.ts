import { CLAIMS, INSTRUCTIONS_MAX, MODELS } from "./seed";
import type { Action, AgentState, Claim, CustomTool, Scope, Source } from "./types";

/* ------------------------------------------------------------------ lookups */

export const allActions = (s: AgentState): Action[] => [...s.actions, ...s.tools];

export const findAction = (s: AgentState, id: string): Action | CustomTool | undefined =>
  s.actions.find((a) => a.id === id) ?? s.tools.find((t) => t.id === id);

export const projects = (s: AgentState): Source[] => s.sources.filter((x) => x.kind === "project");

export const projectName = (s: AgentState, id: string): string =>
  s.sources.find((x) => x.id === id)?.name ?? id;

/** "FitCoach AI" → "FitCoach"; empty → "This agent". */
export const shortName = (name: string): string => name.trim().replace(/ AI$/, "") || "This agent";

export function inScope(action: Pick<Action, "scope">, projectId: string): boolean {
  return action.scope === "all" || action.scope.includes(projectId);
}

export function scopeLabel(s: AgentState, action: Pick<Action, "scope">): string {
  const sc = action.scope;
  if (sc === "all") return "All projects";
  if (sc.length === 0) return "No projects";
  if (sc.length === 1) return projectName(s, sc[0]);
  return `${sc.length} projects`;
}

/* --------------------------------------------------------------- mismatches */

/**
 * Claims the instructions make that no enabled, in-scope action can keep.
 * A claim counts when its phrase appears in the instructions (any case) and
 * it has not been dismissed.
 */
export function findMismatches(s: AgentState, claims: Claim[] = CLAIMS): Claim[] {
  const text = s.instructions.toLowerCase();
  return claims.filter((c) => {
    if (!text.includes(c.phrase.toLowerCase()) || s.dismissed.includes(c.key)) return false;
    const a = findAction(s, c.actionId);
    if (!a) return false;
    return a.permission === "off" || !inScope(a, c.projectId);
  });
}

/** Turn an action on as Ask first and make sure it covers the project. */
export function allowAskFirst(s: AgentState, actionId: string, projectId: string): AgentState {
  const next = structuredClone(s);
  const a = findAction(next, actionId);
  if (!a || a.locked) return s;
  a.permission = "ask";
  if (a.scope !== "all" && !a.scope.includes(projectId)) {
    a.scope = withProject(next, a.scope, projectId, true);
  }
  return next;
}

/* ------------------------------------------------------------------- scope */

/** Tick or untick one project. Ticking every project collapses to "all". */
export function withProject(s: AgentState, scope: Scope, projectId: string, checked: boolean): Scope {
  const ids = projects(s).map((p) => p.id);
  const current = scope === "all" ? ids : scope;
  const next = checked
    ? [...new Set([...current, projectId])]
    : current.filter((id) => id !== projectId);
  return ids.length > 0 && ids.every((id) => next.includes(id)) ? "all" : next;
}

/** Removing a source also drops it from every action scope. */
export function removeSource(s: AgentState, id: string): AgentState {
  const next = structuredClone(s);
  next.sources = next.sources.filter((x) => x.id !== id);
  for (const a of allActions(next)) {
    if (a.scope !== "all") a.scope = a.scope.filter((p) => p !== id);
  }
  return next;
}

/** "Set all edits to Ask first": skips locked actions and Delete. */
export function setAllEditsAsk(s: AgentState): AgentState {
  const next = structuredClone(s);
  for (const a of next.actions) {
    if (a.risk === "edit" && !a.locked && a.id !== "del") a.permission = "ask";
  }
  return next;
}

/* ----------------------------------------------------------------- summary */

export interface Summary {
  sources: number;
  /** Allowed actions that change something (not read-only). */
  allowedChanges: number;
  /** Actions of any risk set to Ask first. */
  askFirst: number;
  customTools: number;
  model: string;
}

export function summary(s: AgentState): Summary {
  const all = allActions(s);
  return {
    sources: s.sources.length,
    allowedChanges: all.filter((a) => a.permission === "allowed" && a.risk !== "read").length,
    askFirst: all.filter((a) => a.permission === "ask").length,
    customTools: s.tools.length,
    model: MODELS.find((m) => m.value === s.model)?.label ?? "Auto",
  };
}

/** Two-tone headline: `lead` in ink, `rest` in muted. */
export function headline(s: AgentState): { lead: string; rest: string } {
  const n = s.sources.length;
  const noun = s.sources.every((x) => x.kind === "project") ? "project" : "source";
  const lead = `${shortName(s.name)} can read ${n} ${noun}${n === 1 ? "" : "s"}.`;

  const { allowedChanges, askFirst } = summary(s);
  const total = allowedChanges + askFirst;
  if (total === 0) return { lead, rest: "It can't change anything yet." };

  const base = `It can take ${total} action${total > 1 ? "s" : ""}`;
  if (askFirst === total) {
    return { lead, rest: `${base}, ${total > 1 ? "all " : ""}after asking you.` };
  }
  if (askFirst > 0) return { lead, rest: `${base}, ${askFirst} after asking you.` };
  return { lead, rest: `${base} without asking.` };
}

/* -------------------------------------------------------------- validation */

export interface RoleErrors {
  name?: string;
  instructions?: string;
}

export function roleErrors(s: AgentState): RoleErrors {
  const e: RoleErrors = {};
  if (!s.name.trim()) e.name = "Give the agent a name so people know who they’re talking to.";
  if (s.instructions.length > INSTRUCTIONS_MAX) {
    e.instructions = `Instructions are ${(s.instructions.length - INSTRUCTIONS_MAX).toLocaleString("en-US")} characters over the limit. Shorten them to save.`;
  }
  return e;
}

export const canSave = (s: AgentState): boolean => Object.keys(roleErrors(s)).length === 0;
