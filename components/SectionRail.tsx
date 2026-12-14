"use client";

import clsx from "clsx";
import { useEffect, useState } from "react";
import { summary } from "@/lib/capabilities";
import { useStore } from "@/lib/store";

const OBSERVED = ["overview", "role", "read", "do", "tools", "test"];

export function SectionRail() {
  const counts = useStore((s) => {
    const sm = summary(s.agent);
    return `${sm.sources}|${sm.allowedChanges + sm.askFirst}|${sm.customTools || ""}`;
  });
  const [nRead, nDo, nTools] = counts.split("|");
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const id of OBSERVED) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const links: [string, string, string?][] = [
    ["overview", "Overview"],
    ["role", "Role"],
    ["read", "Can read", nRead],
    ["do", "Can do", nDo],
    ["tools", "Custom tools", nTools],
    ["test", "Test"],
  ];

  return (
    <nav
      aria-label="Sections"
      className={clsx(
        "sticky top-[59px] z-10 flex gap-0.5 self-start",
        // below 860px: horizontal strip under the top bar
        "flex-row overflow-x-auto border-b border-line bg-bg px-4 py-2",
        // 860px and up: vertical rail
        "mid:flex-col mid:overflow-visible mid:border-b-0 mid:bg-transparent mid:py-7 mid:pr-3 mid:pl-[max(16px,1.5vw)]",
      )}
    >
      {links.map(([id, label, n]) => (
        <a
          key={id}
          href={`#${id}`}
          onClick={() => setActive(id)}
          aria-current={active === id ? "true" : undefined}
          className={clsx(
            "flex min-h-10 flex-none items-center justify-between gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors duration-150",
            active === id ? "bg-s2 text-ink" : "text-muted hover:bg-s1 hover:text-ink",
          )}
        >
          {label}
          {n ? <span className="hidden text-xs text-dim-text mid:inline">{n}</span> : null}
        </a>
      ))}
    </nav>
  );
}
