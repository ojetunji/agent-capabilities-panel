import { findAction, inScope, projectName, shortName } from "./capabilities";
import type { AgentState, ProjectItems } from "./types";

/** A change the test chat makes to sample data. Undone by negating `delta`. */
export interface Effect {
  projectId: string;
  delta: number;
}

export interface PreviewLine {
  tone: "add" | "remove" | "muted";
  text: string;
}

/** Text may contain **bold** spans; the chat renders them. */
export type ChatResult =
  | { kind: "reply"; text: string; note?: string }
  | { kind: "blocked"; text: string; enable: { actionId: string; projectId: string } }
  | {
      kind: "approval";
      title: string;
      project: string;
      preview: PreviewLine[];
      effect?: Effect;
      doneText: string;
    }
  | { kind: "done"; text: string; effect?: Effect };

interface Planned {
  actionId: string;
  projectId: string;
  preview: PreviewLine[];
  effect?: Effect;
  doneText: string;
}

export const greeting = (s: AgentState): string =>
  `Hey! I’m ${s.name.trim() || "your agent"}. I can see your workout log, exercise library and goals. What’s on your mind?`;

export const DECLINED = "No problem, I left it as it was.";
export const FALLBACK =
  "I can help with workouts, goals and plans using your projects. Try asking me to log a session.";

const ENABLE_VERB: Record<string, string> = {
  create: "adding entries",
  update: "updating tasks",
  due: "changing due dates",
  del: "deleting entries",
};

export const enabledReply = (actionId: string): string =>
  `Done. I’ll ask before ${ENABLE_VERB[actionId] ?? "doing that"}. Try that again?`;

/** Gate a planned action on its permission, lock and scope. */
export function gate(s: AgentState, plan: Planned): ChatResult {
  const a = findAction(s, plan.actionId);
  if (!a) return { kind: "reply", text: FALLBACK };

  if (a.locked) {
    return {
      kind: "reply",
      text: `I can’t do that. **${a.name}** on ${a.app} needs the Pro plan${
        a.public ? ", and because it’s public it would start on Ask first." : "."
      }`,
    };
  }

  if (a.permission === "off" || !inScope(a, plan.projectId)) {
    const why = a.permission === "off" ? "off" : `not allowed in ${projectName(s, plan.projectId)}`;
    return {
      kind: "blocked",
      text: `I can’t do that yet. **${a.name}** is ${why}.`,
      enable: { actionId: a.id, projectId: plan.projectId },
    };
  }

  if (a.permission === "ask") {
    return {
      kind: "approval",
      title: `${shortName(s.name)} wants to ${a.name.toLowerCase()}`,
      project: projectName(s, plan.projectId),
      preview: plan.preview,
      effect: plan.effect,
      doneText: plan.doneText,
    };
  }

  return { kind: "done", text: plan.doneText, effect: plan.effect };
}

const hasSource = (s: AgentState, id: string) => s.sources.some((x) => x.id === id);

/** Scripted replies, routed by keyword in the same order as the reference. */
export function respond(message: string, s: AgentState, items: ProjectItems): ChatResult {
  const l = message.trim().toLowerCase();

  if (/log|ran|run|did|lifted/.test(l) && !/delete/.test(l)) {
    if (!hasSource(s, "log")) {
      return { kind: "reply", text: "I can’t see your workout log. Workout Log isn’t in my sources." };
    }
    const n = items.log ?? 0;
    return gate(s, {
      actionId: "create",
      projectId: "log",
      preview: [
        { tone: "add", text: "+ Run · 5 km · 28 min · Today" },
        { tone: "muted", text: `Workout Log · ${n} → ${n + 1} entries` },
      ],
      effect: { projectId: "log", delta: 1 },
      doneText: "Logged your run in Workout Log. That’s 3 runs this week.",
    });
  }

  if (/goal|progress|doing/.test(l)) {
    if (!hasSource(s, "goals")) {
      return { kind: "reply", text: "I can’t see your goals. Fitness Goals isn’t in my sources." };
    }
    const update = findAction(s, "update");
    return {
      kind: "reply",
      text: "From Fitness Goals: 5 km under 27 min is your closest one, with a best of 28 min. You’re 2 of 3 workouts into this week.",
      note:
        update?.permission === "off"
          ? "I can read this but can’t mark goals as done. Updating tasks is off."
          : undefined,
    };
  }

  if (/post|tweet|x\b|share/.test(l)) {
    return gate(s, {
      actionId: "xpost",
      projectId: "log",
      preview: [{ tone: "add", text: "+ Post · Weekly summary" }],
      doneText: "Posted your weekly summary.",
    });
  }

  if (/delete|remove/.test(l)) {
    if (!hasSource(s, "log")) {
      return { kind: "reply", text: "I can’t see your workout log. Workout Log isn’t in my sources." };
    }
    const n = items.log ?? 0;
    const k = Math.min(4, n);
    return gate(s, {
      actionId: "del",
      projectId: "log",
      preview: [
        { tone: "remove", text: `− ${k} entries · 7–13 Dec` },
        { tone: "muted", text: `Workout Log · ${n} → ${n - k} entries` },
      ],
      effect: { projectId: "log", delta: -k },
      doneText: `Deleted ${k} entries.`,
    });
  }

  return { kind: "reply", text: FALLBACK };
}

export function applyEffect(items: ProjectItems, e: Effect | undefined, sign: 1 | -1 = 1): ProjectItems {
  if (!e) return items;
  return { ...items, [e.projectId]: Math.max(0, (items[e.projectId] ?? 0) + sign * e.delta) };
}
