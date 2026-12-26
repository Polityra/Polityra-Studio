"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search } from "lucide-react";

export type DocsSection = {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  href: string | null;
};

export type DocsExplorerStrings = {
  searchPlaceholder: string;
  searchAria: string;
  noResults: string;
  onThisPage: string;
  learnMore: string;
};

export function DocsExplorer({
  sections,
  strings,
}: {
  sections: DocsSection[];
  strings: DocsExplorerStrings;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return sections;
    }
    return sections.filter((section) => {
      const haystack = [section.title, section.description, ...section.bullets]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, sections]);

  return (
    <div className="grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14">
      {/* Sidebar */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <label className="relative block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={strings.searchPlaceholder}
            aria-label={strings.searchAria}
            className="w-full rounded-full border border-line bg-surface py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-cobalt"
          />
        </label>
        <nav aria-label={strings.onThisPage} className="mt-6 hidden lg:block">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-grape">
            {strings.onThisPage}
          </p>
          <ul className="mt-3 space-y-1">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={"#" + section.id}
                  className="block rounded-lg px-3 py-1.5 text-sm text-muted transition-colors hover:bg-canvas hover:text-ink"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      {/* Main content */}
      <div className="min-w-0">
        {filtered.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-line bg-canvas p-10 text-center text-sm text-muted">
            {strings.noResults}
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filtered.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
              >
                <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
                <p className="mt-2 text-[15px] leading-6 text-muted">{section.description}</p>
                <ul className="mt-5 space-y-2.5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet} className="flex gap-3 text-[15px] leading-6">
                      <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-cobalt" aria-hidden="true" />
                      {bullet}
                    </li>
                  ))}
                </ul>
                {section.href && (
                  <Link
                    href={section.href}
                    className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-cobalt hover:underline"
                  >
                    {strings.learnMore}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
