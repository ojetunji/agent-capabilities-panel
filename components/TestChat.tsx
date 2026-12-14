"use client";

import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useReducer, useRef, useState } from "react";
import { allowAskFirst } from "@/lib/capabilities";
import { DECLINED, enabledReply, greeting, respond, type ChatResult, type Effect } from "@/lib/chat";
import { QUICK_PROMPTS } from "@/lib/seed";
import { focusById } from "@/lib/focus";
import { useStore } from "@/lib/store";
import { ApprovalCard, type ApprovalStatus } from "./ApprovalCard";
import { Chip, Pill } from "./ui";

type Msg =
  | { id: number; kind: "user"; text: string }
  | {
      id: number;
      kind: "agent";
      text: string;
      note?: string;
      enable?: { actionId: string; projectId: string };
      undo?: { effect: Effect; done: boolean };
    }
  | { id: number; kind: "approval"; result: Extract<ChatResult, { kind: "approval" }>; status: ApprovalStatus };

type NewMsg = Msg extends infer M ? (M extends Msg ? Omit<M, "id"> : never) : never;

type Event =
  | { type: "add"; msg: NewMsg }
  | { type: "patch"; id: number; patch: Partial<Msg> }
  | { type: "reset"; text: string };

let seq = 0;
function reducer(msgs: Msg[], e: Event): Msg[] {
  switch (e.type) {
    case "add":
      return [...msgs, { ...e.msg, id: ++seq } as Msg];
    case "patch":
      return msgs.map((m) => (m.id === e.id ? ({ ...m, ...e.patch } as Msg) : m));
    case "reset":
      return [{ id: ++seq, kind: "agent", text: e.text }];
  }
}

/** Renders **bold** spans from chat replies. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 ? <b key={i} className="font-semibold">{part}</b> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}

const REPLY_DELAY = 380;

export function TestChat() {
  const [msgs, dispatch] = useReducer(reducer, null, () => [
    { id: ++seq, kind: "agent", text: greeting(useStore.getState().agent) } as Msg,
  ]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [msgs, typing]);

  const say = (msg: NewMsg) => dispatch({ type: "add", msg });

  const ask = (raw: string) => {
    const q = raw.trim();
    if (!q) return;
    say({ kind: "user", text: q });
    setDraft("");
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      const { agent, items } = useStore.getState();
      const r = respond(q, agent, items);
      if (r.kind === "reply") say({ kind: "agent", text: r.text, note: r.note });
      else if (r.kind === "blocked") say({ kind: "agent", text: r.text, enable: r.enable });
      else if (r.kind === "approval") say({ kind: "approval", result: r, status: "pending" });
      else {
        useStore.getState().applyEffect(r.effect);
        say({ kind: "agent", text: r.text, undo: r.effect ? { effect: r.effect, done: false } : undefined });
      }
    }, REPLY_DELAY);
  };

  const decide = (m: Extract<Msg, { kind: "approval" }>, ok: boolean) => {
    dispatch({ type: "patch", id: m.id, patch: { status: ok ? "approved" : "declined" } });
    if (ok) {
      useStore.getState().applyEffect(m.result.effect);
      say({ kind: "agent", text: m.result.doneText });
    } else say({ kind: "agent", text: DECLINED });
    focusById("chat-input");
  };

  return (
    <aside
      id="test"
      aria-labelledby="test-title"
      className="col-start-1 flex h-[640px] flex-col border-t border-line mid:col-start-2 mid:border-l wide:sticky wide:top-[59px] wide:col-start-3 wide:row-start-1 wide:h-[calc(100dvh-59px)] wide:self-start wide:border-t-0 wide:border-l-0"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-[18px] py-4">
        <div>
          <h2 id="test-title" className="text-[17px] font-medium tracking-[-0.015em]">
            Test FitCoach
          </h2>
          <p className="text-[13px] text-muted">Replies use sample data. Only you see this.</p>
        </div>
        <Chip onClick={() => dispatch({ type: "reset", text: greeting(useStore.getState().agent) })}>Clear</Chip>
      </div>

      <div
        ref={list}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-[18px]"
      >
        <AnimatePresence initial={false}>
          {msgs.map((m) => (
            <motion.div
              key={m.id}
              layout="position"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={
                m.kind === "user"
                  ? "max-w-[88%] self-end rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-sm text-black"
                  : m.kind === "agent"
                    ? "max-w-[88%] self-start rounded-2xl rounded-bl-md bg-s2 px-3.5 py-2.5 text-sm"
                    : "self-stretch"
              }
            >
              {m.kind === "user" && m.text}
              {m.kind === "agent" && (
                <>
                  <Rich text={m.text} />
                  {m.undo &&
                    (m.undo.done ? (
                      <span className="ml-1 text-[13px] text-muted">Undone.</span>
                    ) : (
                      <Chip
                        className="ml-1 h-[26px]"
                        onClick={() => {
                          useStore.getState().applyEffect(m.undo!.effect, -1);
                          dispatch({ type: "patch", id: m.id, patch: { undo: { ...m.undo!, done: true } } });
                          focusById("chat-input");
                        }}
                      >
                        Undo
                      </Chip>
                    ))}
                  {m.note && <div className="mt-2 text-[13px] text-muted">{m.note}</div>}
                  {m.enable && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      <Pill
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          const { actionId, projectId } = m.enable!;
                          useStore.getState().change((s) => allowAskFirst(s, actionId, projectId));
                          dispatch({ type: "patch", id: m.id, patch: { enable: undefined } });
                          say({ kind: "agent", text: enabledReply(actionId) });
                          focusById("chat-input");
                        }}
                      >
                        Allow, ask first
                      </Pill>
                    </div>
                  )}
                </>
              )}
              {m.kind === "approval" && (
                <ApprovalCard
                  title={m.result.title}
                  project={m.result.project}
                  preview={m.result.preview}
                  status={m.status}
                  onDecide={(ok) => decide(m, ok)}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {typing && (
          <span className="self-start px-1 text-[13px] text-muted" aria-hidden="true">
            FitCoach is typing…
          </span>
        )}
      </div>

      <div className="flex gap-1.5 overflow-x-auto px-[18px] pb-2.5" role="group" aria-label="Suggested messages">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            className="flex-none rounded-full border border-line px-3 py-[7px] text-[13px] text-muted transition-colors duration-150 hover:border-line-hover hover:text-ink"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        className="flex gap-2 border-t border-line px-[18px] pt-3 pb-[18px]"
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <input
          id="chat-input"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Ask FitCoach something…"
          autoComplete="off"
          aria-label="Message"
          className="h-11 flex-1 rounded-full border border-line bg-s2 px-4 text-base outline-none placeholder:text-dim-text focus:border-line-focus"
        />
        <Pill variant="primary" type="submit" className="h-11">
          Send
        </Pill>
      </form>
    </aside>
  );
}
