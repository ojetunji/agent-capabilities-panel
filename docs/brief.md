Build a public Next.js project that ports my prototype in ./reference/index.html into a production-quality concept app. The reference file is the source of truth for behaviour, copy and look. Match it closely, then improve the structure.

## What it is
"Agent capabilities panel": a design concept by Dami Ojetunji for Taskade, unofficial. One screen shows what an AI agent (FitCoach AI, from Taskade's Fitness Tracker app kit) can read and what it can do, with Off / Ask first / Allowed on every action, project scope per action, a mismatch warning when the instructions promise something no enabled action allows, a plain-language "New tool" form, and a docked test chat that asks for approval before Ask first actions.

## Stack
- Next.js (App Router), TypeScript strict, Tailwind CSS v4
- Radix primitives (or shadcn/ui) for Popover, Select, Dialog/Sheet, RadioGroup, Collapsible
- Framer Motion for state changes only (150–200 ms ease-out, no bounce), off under prefers-reduced-motion
- Zustand (or useReducer + context) for state, with an undo stack
- Vitest for unit tests, Playwright for one end-to-end flow
- Geist font via next/font
- Deploy target: Vercel. No back end, no API calls, no auth.

## Structure
- `lib/types.ts`: Permission ("off" | "ask" | "allowed"), Risk ("read" | "edit" | "send"), Source, Action, CustomTool, Claim, AgentState
- `lib/seed.ts`: the four projects (Workout Log 10, Fitness Goals 5, Exercise Library 8, Wellness Tips & Guides 4), the ten actions and the two claims, copied from the reference
- `lib/capabilities.ts`: pure functions: `findMismatches(state)`, `inScope(action, projectId)`, `summary(state)` (sources, allowed changes, ask first, custom tools), `headline(state)`
- `lib/chat.ts`: the scripted replies from the reference (log a run, goals, post to X, delete), returning one of: reply, blocked (with an enable option), needs approval (with a before → after preview), done
- `components/`: TopBar, SectionRail, Headline, StatPills, MismatchBanner, SourceList, AddSourceMenu, ActionGroup, ActionRow, PermissionControl, ScopePopover, LockBadge, RoleForm, ModelSelect (with relative cost bars), CustomToolList, NewToolSheet (sentence builder + inputs table), TestChat, ApprovalCard, SaveBar, Toast
- `app/page.tsx` composes them; `app/layout.tsx` sets metadata, font and the dark theme

## Design rules
- Dark only. Tokens from the reference: bg #0d0d0c, surfaces #151513 / #1c1c19 / #252521, line #2a2925, ink #f3f2ee, muted #8f8c84, dim #5f5d57, accent #ff6b3d (accent soft rgba(255,107,61,.12)). Put them in Tailwind theme variables, not inline.
- Two-tone headline (ink, then muted), pill buttons, white primary pill, 12–16px radii, generous spacing. Calm and dense, in the Linear / Vercel range.
- Custom dropdowns everywhere (no native select popups), matching the reference: rounded dark menu, orange check on the selected option.
- Layout: rail | main | chat at ≥1200px; chat below main at 860–1199px; single column with a horizontal rail below 860px. No horizontal scroll at 360px.
- Top bar tag must read: "Concept by Dami Ojetunji for Taskade". The note under the headline and the README credit carry the "not affiliated" wording. Keep the note under the headline. No Taskade logo or brand assets.

## Quality bar
- Every control works by keyboard, with visible focus, correct roles (radiogroup for PermissionControl, listbox for dropdowns, dialog for the sheet) and labels.
- States for every section: empty, plan-locked, error in plain words, unsaved changes (Save bar with Undo).
- Unit tests: findMismatches (none, one, scoped out, dismissed), inScope, headline wording (0 actions, all ask first, mixed).
- One Playwright test: fix the mismatch → log a run → approve → Workout Log shows 11 items.
- Accessibility gate: the axe check in the Playwright tests fails on any serious or critical issue.

## README
Problem (the walkthrough findings as a short table), the fix, screenshots, decisions and trade-offs, what's out of scope (real data and APIs, flow editor, billing, roadmap knowledge), how to run, and "Unofficial concept by Dami Ojetunji, not affiliated with Taskade. Sample data from the Fitness Tracker app kit." Don't invent metrics or claim impact.

## How to work
- Start by reading ./reference/index.html fully and listing the behaviours you'll port. Show me the plan before writing code.
- Small, dated commits with clear messages (this repo is public evidence of my work).
- After each major step, run the tests and the dev server, and tell me what to check in the browser.
- Ask before adding any dependency not listed above.
