import type {
  Action,
  AgentState,
  Claim,
  InputType,
  Language,
  Model,
  Permission,
  ProjectItems,
  ReturnKind,
  Risk,
  Source,
  Tone,
} from "./types";

export const INSTRUCTIONS = `You are FitCoach AI, an expert personal fitness coach and wellness advisor. You have access to the user's workout history, exercise library, and fitness goals.

Your responsibilities:
- Analyze workout patterns and suggest improvements
- Track progress toward fitness goals and celebrate milestones
- Create personalized workout plans based on available exercises
- Motivate and encourage consistency

Keep responses concise and actionable.`;

export const INSTRUCTIONS_MAX = 10_000;

export const WORKOUT_LOG: Source = { id: "log", name: "Workout Log", kind: "project" };

export const SOURCES: Source[] = [
  WORKOUT_LOG,
  { id: "goals", name: "Fitness Goals", kind: "project" },
  { id: "lib", name: "Exercise Library", kind: "project" },
  { id: "tips", name: "Wellness Tips & Guides", kind: "project" },
];

export const ITEMS: ProjectItems = { log: 10, goals: 5, lib: 8, tips: 4 };

export const ACTIONS: Action[] = [
  { id: "search", app: "Taskade", name: "Search projects", description: "Find tasks and notes by keyword", risk: "read", permission: "allowed", scope: "all" },
  { id: "readt", app: "Taskade", name: "Read tasks", description: "Open a task with its fields and comments", risk: "read", permission: "allowed", scope: "all" },
  { id: "cal", app: "Google Calendar", name: "Read events", description: "See upcoming sessions on your calendar", risk: "read", permission: "off", scope: "all", locked: true },
  { id: "create", app: "Taskade", name: "Add a task or entry", description: "Create a new task, e.g. a workout entry", risk: "edit", permission: "off", scope: "all" },
  { id: "update", app: "Taskade", name: "Update or complete a task", description: "Change fields, tick off goals, add progress", risk: "edit", permission: "off", scope: "all" },
  { id: "due", app: "Taskade", name: "Change due dates", description: "Move deadlines and reminders", risk: "edit", permission: "off", scope: "all" },
  { id: "del", app: "Taskade", name: "Delete tasks", description: "Remove tasks permanently", risk: "edit", permission: "off", scope: "all" },
  { id: "xpost", app: "X (Twitter)", name: "Create post", description: "Publish a post from your account", risk: "send", permission: "off", scope: "all", locked: true, public: true },
  { id: "gmail", app: "Gmail", name: "Send email", description: "Send an email as you", risk: "send", permission: "off", scope: "all", locked: true, public: true },
  { id: "slack", app: "Slack", name: "Send message", description: "Post in a channel or DM", risk: "send", permission: "off", scope: "all", locked: true, public: true },
];

export const CLAIMS: Claim[] = [
  { key: "track", phrase: "Track progress toward fitness goals", actionId: "update", projectId: "goals", label: "update tasks in Fitness Goals" },
  { key: "plan", phrase: "Create personalized workout plans", actionId: "create", projectId: "log", label: "add entries to Workout Log" },
];

export const GROUPS: { risk: Risk; title: string; hint: string }[] = [
  { risk: "read", title: "Read", hint: "Looks things up. Nothing changes." },
  { risk: "edit", title: "Edit", hint: "Changes your projects." },
  { risk: "send", title: "Send or post", hint: "Reaches other people or the public." },
];

export const PERMISSIONS: { value: Permission; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "ask", label: "Ask first" },
  { value: "allowed", label: "Allowed" },
];

export const TONES: Tone[] = ["Encouraging", "Neutral", "Direct"];
export const LANGUAGES: Language[] = ["Match the user", "English", "French"];
export const MODELS: { value: Model; label: string; cost: 1 | 2 | 3; caption: string }[] = [
  { value: "fast", label: "Fast", cost: 1, caption: "Lowest cost" },
  { value: "auto", label: "Auto", cost: 2, caption: "Picks per message" },
  { value: "advanced", label: "Advanced", cost: 3, caption: "Highest cost" },
];

export const INPUT_TYPES: InputType[] = ["Text", "Number", "Date", "Yes or no"];
export const RETURN_KINDS: ReturnKind[] = ["The new entry", "A short confirmation", "Nothing"];
export const TOOL_PERMISSIONS: { value: Permission; label: string }[] = [
  { value: "ask", label: "after asking me" },
  { value: "allowed", label: "without asking" },
  { value: "off", label: "only when I turn it on" },
];

export const QUICK_PROMPTS = [
  "Log today’s run: 5 km in 28 min",
  "How am I doing on my goals?",
  "Post my weekly summary to X",
  "Delete last week’s entries",
];

export function seedState(): AgentState {
  return structuredClone({
    name: "FitCoach AI",
    instructions: INSTRUCTIONS,
    tone: "Encouraging",
    language: "Match the user",
    model: "auto",
    sources: SOURCES,
    actions: ACTIONS,
    tools: [],
    dismissed: [],
  } satisfies AgentState);
}
