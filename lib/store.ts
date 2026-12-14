"use client";

import { create } from "zustand";
import { applyEffect, type Effect } from "./chat";
import { ITEMS, seedState } from "./seed";
import type { AgentState, ProjectItems } from "./types";

const HISTORY_MAX = 60;
const COALESCE_MS = 800;

export interface Toast {
  id: number;
  text: string;
}

interface Store {
  /** Saved settings live here; every change goes through `change`. */
  agent: AgentState;
  /** JSON of the last saved agent, for the unsaved-changes check. */
  saved: string;
  history: AgentState[];
  /** Sample data the chat writes to. Not part of undo or Save. */
  items: ProjectItems;
  toast: Toast | null;

  /**
   * Apply a pure update and push an undo step. Pass `coalesce` for typing:
   * changes with the same key within 800 ms share one undo step.
   */
  change: (update: (s: AgentState) => AgentState, coalesce?: string) => void;
  undo: () => void;
  save: () => void;
  applyEffect: (e: Effect | undefined, sign?: 1 | -1) => void;
  notify: (text: string) => void;
  reset: () => void;
}

let lastKey: string | undefined;
let lastAt = 0;
let toastSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const TOAST_MS = 1800;

const initial = () => {
  const agent = seedState();
  return { agent, saved: JSON.stringify(agent), history: [], items: { ...ITEMS }, toast: null };
};

export const useStore = create<Store>()((set, get) => ({
  ...initial(),

  change: (update, coalesce) => {
    const prev = get().agent;
    const next = update(prev);
    if (next === prev || JSON.stringify(next) === JSON.stringify(prev)) return;
    const now = Date.now();
    const merge = coalesce !== undefined && coalesce === lastKey && now - lastAt < COALESCE_MS;
    lastKey = coalesce;
    lastAt = now;
    set((st) => ({
      agent: next,
      history: merge ? st.history : [...st.history, prev].slice(-HISTORY_MAX),
    }));
  },

  undo: () => {
    const { history } = get();
    if (!history.length) return;
    lastKey = undefined;
    set({ agent: history[history.length - 1], history: history.slice(0, -1) });
    get().notify("Undone");
  },

  save: () => {
    lastKey = undefined;
    set((st) => ({ saved: JSON.stringify(st.agent), history: [] }));
    get().notify("Saved in this prototype");
  },

  applyEffect: (e, sign = 1) => set((st) => ({ items: applyEffect(st.items, e, sign) })),

  notify: (text) => {
    const id = ++toastSeq;
    set({ toast: { id, text } });
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) set({ toast: null });
    }, TOAST_MS);
  },

  reset: () => {
    lastKey = undefined;
    set(initial());
  },
}));

export const useDirty = () => useStore((s) => JSON.stringify(s.agent) !== s.saved);
