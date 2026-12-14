import { describe, expect, it } from "vitest";
import {
  allowAskFirst,
  findMismatches,
  headline,
  inScope,
  removeSource,
  roleErrors,
  scopeLabel,
  setAllEditsAsk,
  summary,
  withProject,
} from "./capabilities";
import { seedState } from "./seed";
import type { AgentState, Permission } from "./types";

function setPerm(s: AgentState, id: string, p: Permission): AgentState {
  return { ...s, actions: s.actions.map((a) => (a.id === id ? { ...a, permission: p } : a)) };
}

describe("findMismatches", () => {
  it("finds both claims in the seed, where every edit is off", () => {
    expect(findMismatches(seedState()).map((c) => c.key)).toEqual(["track", "plan"]);
  });

  it("finds none once both actions are on", () => {
    let s = setPerm(seedState(), "update", "ask");
    s = setPerm(s, "create", "allowed");
    expect(findMismatches(s)).toEqual([]);
  });

  it("finds one when only one action is on", () => {
    const s = setPerm(seedState(), "update", "ask");
    expect(findMismatches(s).map((c) => c.key)).toEqual(["plan"]);
  });

  it("finds none when the instructions no longer make the claim", () => {
    const s = { ...seedState(), instructions: "Be kind." };
    expect(findMismatches(s)).toEqual([]);
  });

  it("matches the phrase in any case", () => {
    const s = { ...seedState(), instructions: "TRACK PROGRESS TOWARD FITNESS GOALS" };
    expect(findMismatches(s).map((c) => c.key)).toEqual(["track"]);
  });

  it("flags an action that is on but scoped away from the claim's project", () => {
    let s = setPerm(seedState(), "update", "allowed");
    s = setPerm(s, "create", "allowed");
    s = { ...s, actions: s.actions.map((a) => (a.id === "update" ? { ...a, scope: ["log"] } : a)) };
    expect(findMismatches(s).map((c) => c.key)).toEqual(["track"]);
  });

  it("skips dismissed claims", () => {
    const s = { ...seedState(), dismissed: ["track"] };
    expect(findMismatches(s).map((c) => c.key)).toEqual(["plan"]);
  });
});

describe("allowAskFirst", () => {
  it("turns the action on as Ask first and adds the project to its scope", () => {
    let s = { ...seedState() };
    s = { ...s, actions: s.actions.map((a) => (a.id === "update" ? { ...a, scope: ["log"] } : a)) };
    const next = allowAskFirst(s, "update", "goals");
    const a = next.actions.find((x) => x.id === "update")!;
    expect(a.permission).toBe("ask");
    expect(a.scope).toEqual(["log", "goals"]);
    expect(findMismatches(next).map((c) => c.key)).toEqual(["plan"]);
  });

  it("leaves locked actions alone", () => {
    const s = seedState();
    expect(allowAskFirst(s, "xpost", "log")).toBe(s);
  });
});

describe("inScope", () => {
  it("is true for every project when scope is all", () => {
    expect(inScope({ scope: "all" }, "anything")).toBe(true);
  });
  it("checks the list otherwise", () => {
    expect(inScope({ scope: ["log", "goals"] }, "goals")).toBe(true);
    expect(inScope({ scope: ["log"] }, "goals")).toBe(false);
    expect(inScope({ scope: [] }, "log")).toBe(false);
  });
});

describe("scope editing", () => {
  const s = seedState();
  it("unticking one project from all leaves the other three", () => {
    expect(withProject(s, "all", "log", false)).toEqual(["goals", "lib", "tips"]);
  });
  it("ticking the last missing project collapses to all", () => {
    expect(withProject(s, ["goals", "lib", "tips"], "log", true)).toBe("all");
  });
  it("labels scopes in words", () => {
    expect(scopeLabel(s, { scope: "all" })).toBe("All projects");
    expect(scopeLabel(s, { scope: [] })).toBe("No projects");
    expect(scopeLabel(s, { scope: ["goals"] })).toBe("Fitness Goals");
    expect(scopeLabel(s, { scope: ["goals", "lib"] })).toBe("2 projects");
  });
  it("removing a source drops it from scopes", () => {
    const scoped = { ...s, actions: s.actions.map((a) => (a.id === "create" ? { ...a, scope: ["log", "goals"] } : a)) };
    const next = removeSource(scoped, "log");
    expect(next.sources.map((x) => x.id)).toEqual(["goals", "lib", "tips"]);
    expect(next.actions.find((a) => a.id === "create")!.scope).toEqual(["goals"]);
  });
});

describe("setAllEditsAsk", () => {
  it("sets unlocked edits to Ask first, except Delete", () => {
    const next = setAllEditsAsk(seedState());
    const p = Object.fromEntries(next.actions.map((a) => [a.id, a.permission]));
    expect(p).toMatchObject({ create: "ask", update: "ask", due: "ask", del: "off", search: "allowed", xpost: "off" });
  });
});

describe("summary", () => {
  it("counts the seed", () => {
    expect(summary(seedState())).toEqual({ sources: 4, allowedChanges: 0, askFirst: 0, customTools: 0, model: "Auto" });
  });
});

describe("headline", () => {
  it("reads the seed: 4 projects, nothing it can change", () => {
    expect(headline(seedState())).toEqual({
      lead: "FitCoach can read 4 projects.",
      rest: "It can't change anything yet.",
    });
  });

  it("ignores allowed read actions when counting actions", () => {
    expect(headline(seedState()).rest).toBe("It can't change anything yet.");
  });

  it("says all after asking you when every action is Ask first", () => {
    expect(headline(setAllEditsAsk(seedState())).rest).toBe("It can take 3 actions, all after asking you.");
  });

  it("drops 'all' for a single Ask first action", () => {
    expect(headline(setPerm(seedState(), "create", "ask")).rest).toBe("It can take 1 action, after asking you.");
  });

  it("splits a mixed set", () => {
    let s = setPerm(seedState(), "create", "allowed");
    s = setPerm(s, "update", "ask");
    expect(headline(s).rest).toBe("It can take 2 actions, 1 after asking you.");
  });

  it("says without asking when nothing is Ask first", () => {
    expect(headline(setPerm(seedState(), "create", "allowed")).rest).toBe("It can take 1 action without asking.");
  });

  it("uses 'source' once a non-project source is added and handles one source", () => {
    const s = { ...seedState(), sources: [{ id: "n", name: "Training notes", kind: "text" as const }] };
    expect(headline(s).lead).toBe("FitCoach can read 1 source.");
  });

  it("falls back to This agent for an empty name", () => {
    expect(headline({ ...seedState(), name: "  " }).lead).toBe("This agent can read 4 projects.");
  });
});

describe("roleErrors", () => {
  it("is empty for the seed", () => {
    expect(roleErrors(seedState())).toEqual({});
  });
  it("explains an empty name and over-long instructions", () => {
    const e = roleErrors({ ...seedState(), name: "", instructions: "x".repeat(10_012) });
    expect(e.name).toMatch(/name/);
    expect(e.instructions).toBe("Instructions are 12 characters over the limit. Shorten them to save.");
  });
});
