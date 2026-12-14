# Agent capabilities panel

A design concept for one screen that shows what an AI agent can read and what it can do. Every action is **Off**, **Ask first** or **Allowed**, and can be limited to certain projects. The agent used is FitCoach AI from Taskade's Fitness Tracker app kit.

**Live demo:** [agent-capabilities-panel.vercel.app](https://agent-capabilities-panel.vercel.app/)

Unofficial concept by Dami Ojetunji, not affiliated with Taskade. Sample data from the Fitness Tracker app kit.

![Overview: the headline says what FitCoach can read and change, with warnings where the instructions promise more than the actions allow](docs/screens/after/01-overview-mismatch-warning.png)

## The problem

I cloned the Fitness Tracker app kit on a free account on 14 December 2026 and set up its agent, FitCoach AI. These are the notes from that walkthrough. The product may have changed since.

| # | Where | What I saw |
|---|---|---|
| 1 | First screen | A Templates grid with a floating 4-step video card. "0 credits" and "Upgrade" appear several times. |
| 2 | First prompt | With 0 credits, the first prompt opens "Get more credits". The free credit options sit behind Refer, Share, Follow and Download tabs. |
| 3 | Cloning the kit | A clear loading state. The Workspace DNA card (Projects 4, Agents 1, Automations 1) is the first place the object model is explained. |
| 4 | Agent page | A builder chat and an agent chat side by side. Setup is split across icon-only tabs. The kit says "1 Flow" in one place and "Automations" in another. |
| 5 | Edit agent | One long form: prompt, intro, starters, tone, language, then the model at the bottom. Knowledge and Tools are badged PRO. |
| 6 | Knowledge | The 4 projects are listed as Trained Sources and work on the free plan. |
| 7 | Tools | 37 tools, 0 active. Each app and each action has an on/off switch. There is no "ask first" level and no way to limit an action to some projects. |
| 8 | New tool | Opens the flow editor with an auto-generated name ("Agent Tool: FitCoach AI") and the error `trigger.nextAction.unset`. |

The agent's own instructions say it will "track progress toward fitness goals" and "create personalized workout plans". Out of the box it can't change anything, so it promises things it can't do. Nothing on screen says so.

## The fix

One panel that answers two questions: *what can this agent see?* and *what can it change?*

- **Headline in plain words.** "FitCoach can read 4 projects. It can't change anything yet." It updates as you change permissions. (Findings 4, 7)
- **Mismatch warning.** When the instructions promise something no enabled action allows, a warning names the gap and offers one fix: *Allow, ask first*. (Finding 7 and the instructions)
- **Can do, grouped by risk.** Read, Edit, and Send or post. Each action has Off / Ask first / Allowed and a project scope. Actions that need a higher plan stay visible but locked, so you can see what exists. (Finding 7)
- **Role in one card.** Name, instructions, tone, language and model, with the model's relative cost next to it instead of at the end of a long form. (Finding 5)
- **Can read.** The trained sources, kept as they are, with item counts and sync state. (Finding 6)
- **New tool as a sentence.** "FitCoach should use *Log a workout* when *the user tells it about a session* and add it to *Workout Log*, *after asking me*." Then the inputs and what it returns. The flow editor stays available for branching. (Finding 8)
- **Docked test chat.** One chat, next to the settings. Before an Ask first action it shows an approval card with a before → after preview. (Finding 4)

## Screenshots

### After (concept)

| | |
|---|---|
| ![Can do: actions grouped by risk with Off, Ask first and Allowed, and a test chat asking for approval](docs/screens/after/02-can-do-permissions-and-approval.png) | ![After approval, Workout Log goes from 10 to 11 items](docs/screens/after/03-approved-workout-log-updated.png) |
| Actions grouped by risk, each with a level and a scope. The test chat asks before it adds an entry. | After approval, Workout Log goes from 10 to 11 items. |
| ![New tool described in one sentence, plus inputs and what it returns](docs/screens/after/04-new-tool-sentence-form.png) | <img src="docs/screens/after/05-mobile-overview.png" alt="The same panel at phone width" width="280"> |
| A new tool described in one sentence, plus inputs and what it returns. | The same panel at phone width. |

### Before (Taskade, as tested on 14 December 2026)

| | |
|---|---|
| ![Templates grid with a floating video card and credit prompts](docs/screens/before/01-onboarding-templates-grid.jpg) | ![Get more credits dialog after the first prompt](docs/screens/before/02-first-prompt-credits-paywall.jpg) |
| 1. First screen | 2. First prompt with 0 credits |
| ![Loading state while the Fitness Tracker kit is copied](docs/screens/before/03-clone-loading-workspace-dna.jpg) | ![Builder chat and agent chat side by side](docs/screens/before/04-agent-page-two-chats.jpg) |
| 3. Cloning the kit | 4. Agent page with two chats |
| ![Edit agent form with the prompt first and the model at the bottom](docs/screens/before/05-edit-agent-general-form.jpg) | ![Knowledge tab listing four trained sources](docs/screens/before/06-knowledge-trained-sources.jpg) |
| 5. Edit agent form | 6. Trained sources |
| ![Tools list with on/off switches per app](docs/screens/before/07-tools-list-0-active.jpg) | <img src="docs/screens/before/08-new-tool-opens-flow-editor.jpg" alt="New tool opens the flow editor with a setup error" width="340"> |
| 7. Tools, 0 active | 8. New tool opens the flow editor |

The after screenshots are taken from this app with `npm run screenshots` (see below). The original single-file prototype it ports is in [`reference/index.html`](reference/index.html).

## Decisions and trade-offs

- **Three levels, not a switch.** On/off makes you choose between a useless agent and an unsupervised one. *Ask first* is the middle step, and it is what every "Allow" shortcut in the panel turns on.
- **Risk groups.** Reading, editing and sending to other people are different kinds of trust, so they are grouped that way instead of by app.
- **"Set all edits to Ask first" skips Delete.** Bulk changes should not quietly turn on the one destructive action.
- **Scope per action, with "All projects" as a real value.** "All" also covers projects added later. Ticking every project one by one becomes "All".
- **The mismatch check is deliberately simple.** It matches two known phrases in the instructions against the actions they need. A real version would need the model to pull claims out of free text. The point here is where the warning shows and what it offers, not how it detects the gap.
- **Locked actions stay visible.** Hiding Pro actions would make the free plan look complete. Showing them locked tells people what exists without a paywall on the first click.
- **Model cost is relative.** Bars from 1 to 3 instead of prices, because prices change and the choice is about trade-offs.
- **Chat changes are not settings.** When the test chat logs a run, that changes sample data, not the agent's configuration. It isn't on the undo stack and doesn't mark the page as unsaved.
- **No persistence.** Save works within the page, as in the prototype. Reloading resets the demo.
- **Contrast over the exact token.** The reference's dim grey (`#5f5d57`) is about 3:1 on the background. It is kept for borders and decoration; small text uses a slightly lighter `dim-text` token that passes 4.5:1.

## Out of scope

- Real data and APIs: no back end, no auth, no network calls. Replies in the test chat are scripted.
- The flow editor, beyond pointing to it for branching tools.
- Billing, credits and plans. Pro badges are visual only.
- Onboarding (findings 1–3) and the builder chat.
- Knowledge of Taskade's roadmap. This concept is based on what I could see as a free user.

## Run it

Built and tested on Node 24.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest): mismatches, scope, headline wording, chat routing |
| `npm run test:e2e` | Playwright: fix the mismatch → log a run → approve → Workout Log shows 11 items, with an axe check that fails on serious or critical issues; keyboard use of the permission control, dropdowns and banners; and a 360px overflow check |
| `npm run typecheck` | TypeScript, strict |
| `npm run lint` | ESLint |
| `npm run build` | Production build |
| `npm run screenshots` | Retakes the five after screenshots from a production server on port 3200 (`npm run build && npm run start -- -p 3200` first) |

The first end-to-end run needs Playwright's browser: `npx playwright install chromium`.

**Accessibility gate.** The Playwright tests run axe on the page as it loads, with an approval card open, and with the New tool sheet open. Any serious or critical issue fails the run. A separate test checks keyboard use: arrow keys in the permission control, choosing from a dropdown and closing it with Escape, where focus goes after a banner is fixed, and undo.

## How it's built

Next.js (App Router), TypeScript strict, Tailwind CSS v4, Radix primitives, Motion, Zustand, Vitest, Playwright. Dark only, set in Geist.

```
lib/
  types.ts          Permission, Risk, Source, Action, CustomTool, Claim, AgentState
  seed.ts           The four projects, ten actions and two claims from the reference
  capabilities.ts   Pure functions: findMismatches, inScope, summary, headline, scope editing
  chat.ts           Scripted replies: reply, blocked, needs approval, done
  store.ts          Zustand store with an undo stack (typing is grouped into one step)
components/         One file per part of the panel
app/page.tsx        Puts the panel together
reference/          The original single-file prototype
docs/               Brief and screenshots
```

---

Unofficial concept by Dami Ojetunji, not affiliated with Taskade. Sample data from the Fitness Tracker app kit.
