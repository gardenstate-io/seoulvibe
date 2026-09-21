import { notFound } from "next/navigation";
import Link from "next/link";
import {
  getNeighborhoodBySlug,
  getCrowdSnapshot,
  getWeatherSnapshot,
  placesInNeighborhood,
  eventsInNeighborhood,
  getQuieterAlternatives,
  allNeighborhoods,
  freeRightNow,
} from "@/lib/store";
import { CrowdBadge } from "@/components/CrowdBadge";
import HorizontalSection from "@/components/HorizontalSection";
import DiscoverCard from "@/components/DiscoverCard";
import type { Metadata } from "next";

export function generateStaticParams() {
  return allNeighborhoods().map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const n = getNeighborhoodBySlug(slug);
  if (!n) return {};
  return {
    title: `${n.nameEn} right now — SeoulVibe`,
    description: n.descriptionEn,
  };
}

export default async function NeighborhoodPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const neighborhood = getNeighborhoodBySlug(slug);
  if (!neighborhood) notFound();

  const now = new Date();
  const crowd = getCrowdSnapshot(neighborhood.id, now);
  const weather = getWeatherSnapshot(neighborhood.id, now);
  const places = placesInNeighborhood(neighborhood.id).map((p) => ({ kind: "place" as const, ...p }));
  const events = eventsInNeighborhood(neighborhood.id).map((e) => ({ kind: "event" as const, ...e }));
  const free = [...places, ...events].filter((i) =>
    i.kind === "place" ? i.priceBand === "free" : i.isFree
  );
  const alternatives = getQuieterAlternatives(neighborhood.id).map((a) => ({
    ...a,
    n: allNeighborhoods().find((x) => x.id === a.neighborhoodId)!,
  }));

  return (
    <main className="pt-8 animate-fade">
      <header className="px-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-ink-faint)]">Neighborhood</p>
        <h1 className="mt-1 font-[var(--font-display)] text-4xl">{neighborhood.nameEn.toUpperCase()}</h1>
        <p className="mt-1 text-sm text-[var(--color-ink-soft)]">{neighborhood.personalityEn}</p>

        <div className="mt-5 rounded-3xl border border-[var(--color-line)] bg-white/70 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">Right now</p>
            <CrowdBadge level={crowd.level} trend={crowd.trend} />
          </div>
          <div className="mt-3 flex justify-between text-sm">
            <div>
              <p className="text-[var(--color-ink-faint)]">Peak</p>
              <p className="font-medium">{crowd.peakWindow}</p>
            </div>
            <div className="text-right">
              <p className="text-[var(--color-ink-faint)]">Best quieter window</p>
              <p className="font-medium">{crowd.quietWindow}</p>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-[var(--color-line)] pt-3 text-sm">
            <span>{weather.tempC}°C · {weather.condition}</span>
            {weather.precipitationNoteEn && <span className="text-[var(--color-vibe-deep)]">☔ {weather.precipitationNoteEn}</span>}
          </div>
        </div>

        <p className="mt-4 text-sm text-[var(--color-ink-soft)]">{neighborhood.descriptionEn}</p>
      </header>

      {(crowd.level === "busy" || crowd.level === "very_busy") && (
        <section className="mt-6 px-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">Try instead</p>
          <div className="flex gap-2">
            {alternatives.map((a) => (
              <Link key={a.n.id} href={`/neighborhood/${a.n.slug}`} className="flex-1 rounded-xl border border-[var(--color-line)] bg-white/50 px-3 py-2 text-center text-sm">
                <p className="font-medium">{a.n.nameEn}</p>
                <p className="text-xs text-[var(--color-ink-faint)]">{a.minutes} min</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {places.length > 0 && (
        <HorizontalSection title="Trending places">
          {places.slice(0, 8).map((p) => (
            <DiscoverCard key={p.id} item={p} now={now} />
          ))}
        </HorizontalSection>
      )}
      {free.length > 0 && (
        <HorizontalSection title="Free things">
          {free.slice(0, 8).map((i) => (
            <DiscoverCard key={i.id} item={i} now={now} />
          ))}
        </HorizontalSection>
      )}
      {events.length > 0 && (
        <HorizontalSection title="Events">
          {events.slice(0, 8).map((e) => (
            <DiscoverCard key={e.id} item={e} now={now} />
          ))}
        </HorizontalSection>
      )}

      <div className="h-6" />
    </main>
  );
}
