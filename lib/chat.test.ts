import { describe, expect, it } from "vitest";
import { allowAskFirst, removeSource } from "./capabilities";
import { applyEffect, respond } from "./chat";
import { ITEMS, seedState } from "./seed";
import type { AgentState, Permission } from "./types";

const setPerm = (s: AgentState, id: string, p: Permission): AgentState => ({
  ...s,
  actions: s.actions.map((a) => (a.id === id ? { ...a, permission: p } : a)),
});

describe("respond", () => {
  it("blocks logging a run while Add is off, with an enable option", () => {
    const r = respond("Log today’s run: 5 km in 28 min", seedState(), ITEMS);
    expect(r).toMatchObject({ kind: "blocked", enable: { actionId: "create", projectId: "log" } });
    expect(r.kind === "blocked" && r.text).toBe("I can’t do that yet. **Add a task or entry** is off.");
  });

  it("asks for approval with a 10 → 11 preview once Add is Ask first", () => {
    const s = allowAskFirst(seedState(), "create", "log");
    const r = respond("Log today’s run", s, ITEMS);
    expect(r.kind).toBe("approval");
    if (r.kind !== "approval") return;
    expect(r.title).toBe("FitCoach wants to add a task or entry");
    expect(r.preview.map((l) => l.text)).toContain("Workout Log · 10 → 11 entries");
    expect(applyEffect(ITEMS, r.effect).log).toBe(11);
  });

  it("does it straight away when Allowed", () => {
    const r = respond("I ran 5k", setPerm(seedState(), "create", "allowed"), ITEMS);
    expect(r).toMatchObject({ kind: "done", effect: { projectId: "log", delta: 1 } });
  });

  it("says the project is out of scope", () => {
    let s = setPerm(seedState(), "create", "allowed");
    s = { ...s, actions: s.actions.map((a) => (a.id === "create" ? { ...a, scope: ["goals"] } : a)) };
    const r = respond("log a run", s, ITEMS);
    expect(r.kind === "blocked" && r.text).toBe("I can’t do that yet. **Add a task or entry** is not allowed in Workout Log.");
  });

  it("tells you when Workout Log is not a source", () => {
    const r = respond("log a run", removeSource(seedState(), "log"), ITEMS);
    expect(r).toMatchObject({ kind: "reply" });
  });

  it("answers goals and notes that updating is off", () => {
    const r = respond("How am I doing on my goals?", seedState(), ITEMS);
    expect(r.kind === "reply" && r.note).toMatch(/Updating tasks is off/);
  });

  it("explains that posting to X needs the Pro plan", () => {
    const r = respond("Post my weekly summary to X", seedState(), ITEMS);
    expect(r.kind === "reply" && r.text).toMatch(/needs the Pro plan, and because it’s public/);
  });

  it("routes delete before log and removes 4 entries", () => {
    const s = setPerm(seedState(), "del", "ask");
    const r = respond("Delete last week’s entries", s, ITEMS);
    expect(r.kind).toBe("approval");
    if (r.kind === "approval") expect(applyEffect(ITEMS, r.effect).log).toBe(6);
  });

  it("falls back for anything else", () => {
    expect(respond("hello", seedState(), ITEMS)).toMatchObject({ kind: "reply" });
  });
});
