"use client";

import clsx from "clsx";
import { useShallow } from "zustand/react/shallow";
import { roleErrors } from "@/lib/capabilities";
import { INSTRUCTIONS_MAX, LANGUAGES, TONES } from "@/lib/seed";
import { useStore } from "@/lib/store";
import { Dropdown } from "./Dropdown";
import { ModelSelect } from "./ModelSelect";
import { Card, SectionHeader } from "./ui";

const field = "border-b border-line px-[18px] py-4 last:border-b-0";
const labelCls = "mb-2 block text-[13px] text-muted";
const input =
  "w-full rounded-md border bg-s2 px-3.5 py-[11px] text-base outline-none transition-colors duration-150 focus:border-line-focus";

export function RoleForm() {
  const { name, instructions, tone, language, model } = useStore(
    useShallow((s) => ({
      name: s.agent.name,
      instructions: s.agent.instructions,
      tone: s.agent.tone,
      language: s.agent.language,
      model: s.agent.model,
    })),
  );
  const errors = useStore(useShallow((s) => roleErrors(s.agent)));
  const change = useStore((s) => s.change);
  const over = instructions.length > INSTRUCTIONS_MAX;

  return (
    <section id="role" aria-labelledby="role-title" className="pt-11">
      <SectionHeader
        id="role"
        title="Role"
        description="Who FitCoach is and how it talks. Model choice sits here, with its relative cost, not at the bottom of a long form."
      />
      <Card>
        <div className={field}>
          <label htmlFor="agent-name" className={labelCls}>
            Name
          </label>
          <input
            id="agent-name"
            value={name}
            autoComplete="off"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "agent-name-error" : undefined}
            onChange={(e) => {
              const v = e.target.value;
              change((s) => ({ ...s, name: v }), "name");
            }}
            className={clsx(input, errors.name ? "border-accent" : "border-line")}
          />
          {errors.name && (
            <p id="agent-name-error" className="mt-2 text-[13px] text-accent">
              {errors.name}
            </p>
          )}
        </div>

        <div className={field}>
          <label htmlFor="agent-instructions" className={clsx(labelCls, "flex justify-between")}>
            Instructions
            <span className={clsx("text-xs tabular-nums", over ? "text-accent" : "text-dim-text")}>
              {instructions.length.toLocaleString("en-US")} / {INSTRUCTIONS_MAX.toLocaleString("en-US")}
            </span>
          </label>
          <textarea
            id="agent-instructions"
            value={instructions}
            aria-invalid={over}
            aria-describedby={errors.instructions ? "agent-instructions-error" : undefined}
            onChange={(e) => {
              const v = e.target.value;
              change((s) => ({ ...s, instructions: v }), "instructions");
            }}
            className={clsx(input, "min-h-[150px] resize-y leading-[1.55]", over ? "border-accent" : "border-line")}
          />
          {errors.instructions && (
            <p id="agent-instructions-error" className="mt-2 text-[13px] text-accent">
              {errors.instructions}
            </p>
          )}
        </div>

        <div className={clsx(field, "grid grid-cols-1 gap-3 sm:grid-cols-3")}>
          <div>
            <label htmlFor="agent-tone" className={labelCls}>
              Tone
            </label>
            <Dropdown
              id="agent-tone"
              value={tone}
              options={TONES.map((t) => ({ value: t, label: t }))}
              onChange={(v) => change((s) => ({ ...s, tone: v }))}
            />
          </div>
          <div>
            <label htmlFor="agent-language" className={labelCls}>
              Language
            </label>
            <Dropdown
              id="agent-language"
              value={language}
              options={LANGUAGES.map((l) => ({ value: l, label: l }))}
              onChange={(v) => change((s) => ({ ...s, language: v }))}
            />
          </div>
          <div>
            <label htmlFor="agent-model" className={labelCls}>
              Model
            </label>
            <ModelSelect id="agent-model" value={model} onChange={(v) => change((s) => ({ ...s, model: v }))} />
          </div>
        </div>
      </Card>
    </section>
  );
}
