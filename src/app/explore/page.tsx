import Link from "next/link";
import { Search, X } from "lucide-react";
import {
  discoverFeed,
  isEventLive,
  tonight as tonightFn,
} from "@/lib/store";
import DiscoverGrid from "@/components/DiscoverGrid";

export const dynamic = "force-dynamic";

const TABS = ["Today", "Tonight", "Weekend", "Free", "Pop-ups", "Exhibitions", "Food", "Music", "Markets", "Outdoor", "Late night"];

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const now = new Date();
  const activeTab = resolvedSearchParams?.tab ?? "Today";
  const q = (resolvedSearchParams?.q ?? "").trim();
  const filtered = activeTab !== "Today" || q !== "";
  let items = discoverFeed();

  if (activeTab === "Free") {
    items = items.filter((i) => (i.kind === "place" ? i.priceBand === "free" : i.isFree));
  } else if (activeTab === "Tonight") {
    items = tonightFn(now, 200);
  } else if (activeTab === "Pop-ups") {
    items = items.filter((i) => i.category === "popup");
  } else if (activeTab === "Exhibitions") {
    items = items.filter((i) => i.category === "exhibition");
  } else if (activeTab === "Food") {
    items = items.filter((i) => i.category === "restaurant" || i.category === "food");
  } else if (activeTab === "Music") {
    items = items.filter((i) => i.category === "music");
  } else if (activeTab === "Markets") {
    items = items.filter((i) => i.category === "market");
  } else if (activeTab === "Outdoor") {
    items = items.filter((i) => i.indoorOutdoor === "outdoor");
  } else if (activeTab === "Late night") {
    items = items.filter((i) => (i.kind === "place" ? i.isOpenLate : false));
  }

  if (q) {
    const needle = q.toLowerCase();
    items = items.filter((i) =>
      [i.kind === "place" ? i.nameEn : i.titleEn, i.descriptionEn, i.category]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(needle))
    );
  }
  const tabHref = (tab: string) => `/explore?tab=${encodeURIComponent(tab)}${q ? `&q=${encodeURIComponent(q)}` : ""}`;

  return (
    <main className="pt-8 animate-fade">
      <header className="px-5">
        <h1 className="font-[var(--font-display)] text-3xl italic">Explore Seoul</h1>
        <form action="/explore" method="get" role="search" className="mt-4 flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-white/60 px-4 py-3">
          <Search size={16} className="shrink-0 text-[var(--color-ink-faint)]" aria-hidden="true" />
          <input type="hidden" name="tab" value={activeTab} />
          <label htmlFor="explore-q" className="sr-only">Search places and events</label>
          <input
            id="explore-q"
            name="q"
            type="search"
            defaultValue={q}
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--color-ink-faint)]"
            placeholder="Try jazz, rooftop or market"
          />
        </form>
        {filtered && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-[var(--color-ink-faint)]">
              Showing {items.length} for {activeTab}{q ? ` matching "${q}"` : ""}
            </span>
            <Link href="/explore" className="inline-flex items-center gap-1 rounded-full border border-[var(--color-line)] px-3 py-1 font-medium">
              <X size={14} aria-hidden="true" /> Clear all
            </Link>
          </div>
        )}
      </header>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5 pb-2">
        {TABS.map((tab) => (
          <a
            key={tab}
            href={tabHref(tab)}
            aria-current={tab === activeTab ? "page" : undefined}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${
              tab === activeTab
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                : "border-[var(--color-line)] bg-white/50 text-[var(--color-ink-soft)]"
            }`}
          >
            {tab}
          </a>
        ))}
      </div>

      <DiscoverGrid
        items={items.slice(0, 40)}
        now={now}
        empty={
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <p className="text-sm text-[var(--color-ink-soft)]">
              Nothing in {activeTab}{q ? ` matches "${q}"` : ""} yet. The demo catalogue is small.
            </p>
            <Link href="/explore" className="rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm text-[var(--color-paper)]">Clear all and see everything</Link>
          </div>
        }
      />
    </main>
  );
}
