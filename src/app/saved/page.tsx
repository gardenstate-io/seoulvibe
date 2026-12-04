"use client";

import { useSaved } from "@/lib/hooks/useSaved";
import { getPlaceBySlug, allPlaces, allEvents, allNeighborhoods } from "@/lib/store";
import DiscoverGrid from "@/components/DiscoverGrid";
import Link from "next/link";

export default function SavedPage() {
  const { records } = useSaved();

  const places = allPlaces().filter((p) => records.some((r) => r.id === p.id));
  const events = allEvents().filter((e) => records.some((r) => r.id === e.id));
  const neighborhoods = allNeighborhoods().filter((n) => records.some((r) => r.id === n.id));

  const items = [
    ...places.map((p) => ({ kind: "place" as const, ...p })),
    ...events.map((e) => ({ kind: "event" as const, ...e })),
  ];

  return (
    <main className="pt-8 animate-fade">
      <header className="px-5">
        <h1 className="font-[var(--font-display)] text-3xl italic">Saved</h1>
        <p className="mt-1 text-sm text-[var(--color-ink-faint)]">
          Saved on this device only. Sign in later to sync across devices.
        </p>
      </header>

      {neighborhoods.length > 0 && (
        <section className="mt-6 px-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">
            Neighborhoods
          </p>
          <div className="flex flex-wrap gap-2">
            {neighborhoods.map((n) => (
              <Link key={n.id} href={`/neighborhood/${n.slug}`} className="rounded-full border border-[var(--color-line)] bg-white/60 px-4 py-2 text-sm">
                {n.nameEn}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-6">
        <p className="px-5 text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">
          Places &amp; events
        </p>
        <DiscoverGrid
          items={items}
          empty={
            <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
              <p className="text-sm text-[var(--color-ink-soft)]">Nothing saved yet. Tap Save on any place or event and it will wait for you here.</p>
              <Link href="/explore" className="rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm text-[var(--color-paper)]">Explore places and events</Link>
            </div>
          }
        />
      </section>
    </main>
  );
}
