import Link from "next/link";
import {
  getNeighborhoodBySlug,
  getCrowdSnapshot,
  getWeatherSnapshot,
  allEvents,
  allPlaces,
  trendingNear,
  freeRightNow,
  endingSoon,
  tonight,
  newThisWeek,
  getQuieterAlternatives,
  allNeighborhoods,
} from "@/lib/store";
import { formatNowHeader } from "@/lib/format";
import { CrowdBadge } from "@/components/CrowdBadge";
import HorizontalSection from "@/components/HorizontalSection";
import DiscoverCard from "@/components/DiscoverCard";
import NowMoodChips from "@/components/NowMoodChips";
import { Flame, Sparkles, Gift, CalendarClock, Image as ImageIcon, Moon } from "lucide-react";

export const dynamic = "force-dynamic";

export default function NowPage() {
  const now = new Date();
  const neighborhood = getNeighborhoodBySlug("seongsu")!;
  const crowd = getCrowdSnapshot(neighborhood.id, now);
  const weather = getWeatherSnapshot(neighborhood.id, now);
  const events = allEvents().filter((e) => e.neighborhoodId === neighborhood.id);
  const places = allPlaces().filter((p) => p.neighborhoodId === neighborhood.id);
  const alternatives = getQuieterAlternatives(neighborhood.id).map((a) => ({
    ...a,
    neighborhood: allNeighborhoods().find((n) => n.id === a.neighborhoodId)!,
  }));

  const metrics = [
    { icon: Flame, labelEn: "Trending", value: trendingNear(50).length },
    { icon: Sparkles, labelEn: "Pop-ups", value: events.filter((e) => e.category === "popup").length + 7 },
    { icon: Gift, labelEn: "Free", value: freeRightNow(200).length },
    { icon: CalendarClock, labelEn: "Events tonight", value: tonight(now, 200).length },
    { icon: ImageIcon, labelEn: "Exhibitions", value: events.filter((e) => e.category === "exhibition").length + 23 },
    { icon: Moon, labelEn: "Open late", value: places.filter((p) => p.isOpenLate).length + 31 },
  ];

  return (
    <main className="animate-fade">
      {/* Header */}
      <header className="px-5 pt-8">
        <div className="flex items-baseline justify-between">
          <p className="font-[var(--font-display)] text-2xl italic tracking-tight">
            SeoulVibe
          </p>
          <Link href="/me" className="text-xs text-[var(--color-ink-faint)]">
            KO / EN
          </Link>
        </div>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-ink-faint)]">
              {formatNowHeader(now)}
            </p>
            <p className="mt-1 font-[var(--font-display)] text-3xl">
              <span className="kr">{neighborhood.nameKo}동</span>{" "}
              <span className="text-[var(--color-ink-faint)]">· {neighborhood.nameEn}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-semibold">{weather.tempC}°C</p>
            <p className="text-xs capitalize text-[var(--color-ink-faint)]">{weather.condition}</p>
          </div>
        </div>
      </header>

      {/* SEOUL RIGHT NOW */}
      <section className="mt-8 px-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-faint)]">
          Seoul right now
        </p>
        <div className="animate-rise rounded-3xl border border-[var(--color-line)] bg-white/70 p-5">
          <div className="flex items-center justify-between">
            <p className="font-[var(--font-display)] text-xl">{neighborhood.nameEn}</p>
            <CrowdBadge level={crowd.level} trend={crowd.trend} />
          </div>
          <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{crowd.message}</p>
          {weather.precipitationNoteEn && (
            <p className="mt-1 text-sm text-[var(--color-vibe-deep)]">
              ☔ {weather.precipitationNoteEn}
            </p>
          )}

          {(crowd.level === "busy" || crowd.level === "very_busy") && (
            <div className="mt-4 border-t border-[var(--color-line)] pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">
                Try instead
              </p>
              <div className="flex gap-2">
                {alternatives.map((a) => (
                  <Link
                    key={a.neighborhoodId}
                    href={`/neighborhood/${a.neighborhood.slug}`}
                    className="flex-1 rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] px-3 py-2 text-center text-sm"
                  >
                    <p className="font-medium">{a.neighborhood.nameEn}</p>
                    <p className="text-xs text-[var(--color-ink-faint)]">{a.minutes} min</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Live metrics scroller */}
      <div className="no-scrollbar mt-5 flex gap-3 overflow-x-auto px-5 pb-1">
        {metrics.map(({ icon: Icon, labelEn, value }) => (
          <div
            key={labelEn}
            className="flex min-w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-2xl border border-[var(--color-line)] bg-white/50 px-4 py-3"
          >
            <Icon size={16} className="text-[var(--color-vibe)]" />
            <p className="text-lg font-semibold leading-none">{value}</p>
            <p className="text-[10px] uppercase tracking-wide text-[var(--color-ink-faint)]">
              {labelEn}
            </p>
          </div>
        ))}
      </div>

      {/* Vibe */}
      <section className="mt-8">
        <p className="px-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-faint)]">
          What&rsquo;s your vibe?
        </p>
        <div className="mt-3">
          <NowMoodChips />
        </div>
        <div className="mt-4 px-5">
          <Link
            href="/planner"
            className="block rounded-2xl bg-[var(--color-ink)] px-6 py-4 text-center font-[var(--font-display)] text-lg text-[var(--color-paper)] transition-transform active:scale-[0.98]"
          >
            Build my next few hours
          </Link>
        </div>
      </section>

      {([
        ["Trending near you", trendingNear(8)],
        ["Free right now", freeRightNow(8)],
        ["Ending soon", endingSoon(now, 8)],
        ["Tonight", tonight(now, 8)],
        ["New this week", newThisWeek(8)],
      ] as const).map(([title, items]) =>
        items.length > 0 ? (
          <HorizontalSection key={title} title={title}>
            {items.map((item) => (
              <DiscoverCard key={item.id} item={item} now={now} />
            ))}
          </HorizontalSection>
        ) : null
      )}

      <div className="h-4" />
    </main>
  );
}
