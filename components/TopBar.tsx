import { SaveBar } from "./SaveBar";

export function TopBar() {
  return (
    <header className="sticky top-0 z-20 flex h-[59px] items-center gap-3 border-b border-line bg-topbar px-[max(16px,2vw)] backdrop-blur-md">
      <nav aria-label="Breadcrumb" className="flex flex-1 items-center gap-2 overflow-hidden text-sm whitespace-nowrap">
        <span aria-hidden="true" className="grid size-7 flex-none place-items-center rounded-sm bg-s3 text-[13px] font-semibold">
          F
        </span>
        <ol className="flex items-center gap-2">
          <li className="hidden text-muted sm:block">Fitness Tracker</li>
          <li aria-hidden="true" className="hidden text-dim sm:block">/</li>
          <li className="hidden text-muted sm:block">Agents</li>
          <li aria-hidden="true" className="hidden text-dim sm:block">/</li>
          <li aria-current="page" className="font-medium">FitCoach AI</li>
        </ol>
      </nav>
      <span className="hidden items-center rounded-full border border-line px-2.5 py-1 text-[13px] whitespace-nowrap text-muted sm:inline-flex">
        <span aria-hidden="true" className="mr-1.5 size-1.5 rounded-full bg-accent" />
        Concept by Dami Ojetunji for Taskade · unofficial
      </span>
      <SaveBar />
    </header>
  );
}
