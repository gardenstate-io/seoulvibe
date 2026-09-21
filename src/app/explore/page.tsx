import { Search } from "lucide-react";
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
  searchParams: Promise<{ tab?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const now = new Date();
  const activeTab = resolvedSearchParams?.tab ?? "Today";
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

  return (
    <main className="pt-8 animate-fade">
      <header className="px-5">
        <h1 className="font-[var(--font-display)] text-3xl italic">Explore Seoul</h1>
        <div className="mt-4 flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-white/60 px-4 py-3">
          <Search size={16} className="text-[var(--color-ink-faint)]" />
          <input
            className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--color-ink-faint)]"
            placeholder="What are you in the mood for?"
          />
        </div>
      </header>

      <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-5 pb-2">
        {TABS.map((tab) => (
          <a
            key={tab}
            href={`/explore?tab=${encodeURIComponent(tab)}`}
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

      <DiscoverGrid items={items.slice(0, 40)} now={now} />
    </main>
  );
}
