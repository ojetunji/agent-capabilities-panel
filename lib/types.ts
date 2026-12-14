export type Permission = "off" | "ask" | "allowed";
export type Risk = "read" | "edit" | "send";
export type SourceKind = "project" | "text" | "file";
/** "all" follows every project source, including ones added later. */
export type Scope = "all" | string[];

export type Tone = "Encouraging" | "Neutral" | "Direct";
export type Language = "Match the user" | "English" | "French";
export type Model = "fast" | "auto" | "advanced";
export type InputType = "Text" | "Number" | "Date" | "Yes or no";
export type ReturnKind = "The new entry" | "A short confirmation" | "Nothing";

export interface Source {
  id: string;
  name: string;
  kind: SourceKind;
}

export interface Action {
  id: string;
  app: string;
  name: string;
  description: string;
  risk: Risk;
  permission: Permission;
  scope: Scope;
  /** Needs a higher plan; the permission cannot be changed. */
  locked?: boolean;
  /** Reaches other people or the public. */
  public?: boolean;
}

export interface ToolInput {
  name: string;
  type: InputType;
  required: boolean;
}

export interface CustomTool extends Action {
  custom: true;
  when: string;
  inputs: ToolInput[];
  returns: ReturnKind;
}

/** A promise in the instructions that needs a specific action to keep. */
export interface Claim {
  key: string;
  phrase: string;
  actionId: string;
  projectId: string;
  /** Completes "FitCoach can't …". */
  label: string;
}

/** Everything the Save button saves. Sample project data lives outside it. */
export interface AgentState {
  name: string;
  instructions: string;
  tone: Tone;
  language: Language;
  model: Model;
  sources: Source[];
  actions: Action[];
  tools: CustomTool[];
  dismissed: string[];
}

/** Item counts per project: the sample data the test chat reads and writes. */
export type ProjectItems = Record<string, number>;
