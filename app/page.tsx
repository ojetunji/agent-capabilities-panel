import { CanDo } from "@/components/ActionGroup";
import { CustomToolList } from "@/components/CustomToolList";
import { Headline } from "@/components/Headline";
import { MismatchBanner } from "@/components/MismatchBanner";
import { Providers } from "@/components/Providers";
import { RoleForm } from "@/components/RoleForm";
import { SectionRail } from "@/components/SectionRail";
import { SourceList } from "@/components/SourceList";
import { StatPills } from "@/components/StatPills";
import { TestChat } from "@/components/TestChat";
import { Toast } from "@/components/Toast";
import { TopBar } from "@/components/TopBar";

export default function Page() {
  return (
    <Providers>
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-ink px-4 py-2 text-sm font-medium text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <TopBar />
      {/* rail | main | chat at ≥1200px; chat under main at 860–1199px; one column below 860px */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] mid:grid-cols-[176px_minmax(0,1fr)] wide:grid-cols-[188px_minmax(0,1fr)_380px]">
        <SectionRail />
        <main id="main" tabIndex={-1} className="outline-none px-[max(16px,2.4vw)] pt-7 pb-24 mid:border-l mid:border-line wide:border-r">
          <div id="overview" data-section>
            <Headline />
            <StatPills />
            <MismatchBanner />
            <p className="mt-2.5 mb-7 text-[13px] text-dim-text">
              Sample data from Taskade’s Fitness Tracker app kit. A design concept by Dami Ojetunji, not affiliated
              with Taskade.
            </p>
          </div>
          <RoleForm />
          <SourceList />
          <CanDo />
          <CustomToolList />
        </main>
        <TestChat />
      </div>
      <Toast />
    </Providers>
  );
}
