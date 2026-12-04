import { notFound } from "next/navigation";
import Link from "next/link";
import { getPlaceBySlug, getCrowdSnapshot, allNeighborhoods, allPlaces } from "@/lib/store";
import { CrowdBadge } from "@/components/CrowdBadge";
import { SourceBadge } from "@/components/SourceBadge";
import { ChevronLeft, MapPin, Share2, Plus } from "lucide-react";
import SaveButton from "@/components/SaveButton";
import type { Metadata } from "next";

export function generateStaticParams() {
  return allPlaces().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getPlaceBySlug(slug);
  if (!p) return {};
  return { title: `${p.nameEn} · SeoulVibe`, description: p.descriptionEn };
}

export default async function PlacePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const place = getPlaceBySlug(slug);
  if (!place) notFound();
  const neighborhood = allNeighborhoods().find((n) => n.id === place.neighborhoodId)!;
  const crowd = getCrowdSnapshot(place.neighborhoodId);

  return (
    <main className="animate-fade pb-28">
      <div className="relative aspect-[4/3] w-full bg-[var(--color-paper-dim)]">
        <Link href="/explore" className="absolute left-4 top-4 rounded-full bg-white/80 p-2">
          <ChevronLeft size={20} />
        </Link>
        <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-widest text-[var(--color-ink-faint)]">
          {place.category}
        </div>
      </div>

      <div className="px-5 pt-5">
        <p className="text-xs uppercase tracking-wider text-[var(--color-ink-faint)]">{place.category}</p>
        <h1 className="mt-1 font-[var(--font-display)] text-3xl">{place.nameEn}</h1>
        <p className="kr text-[var(--color-ink-soft)]">{place.nameKo}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1 text-[var(--color-ink-soft)]">
            <MapPin size={14} /> {neighborhood.nameEn}
          </span>
          <CrowdBadge level={crowd.level} trend={crowd.trend} />
          <span className="font-semibold text-[var(--color-vibe-deep)]">
            {place.priceBand === "free" ? "FREE" : place.priceBand}
          </span>
          {place.openingHours && (
            <span className="text-[var(--color-ink-faint)]">
              {place.openingHours.open} to {place.openingHours.close}
            </span>
          )}
        </div>

        <p className="mt-5 text-[15px] leading-relaxed text-[var(--color-ink-soft)]">{place.descriptionEn}</p>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-faint)]">Good for</p>
          <div className="mt-2 flex gap-2">
            {place.goodFor.map((g) => (
              <span key={g} className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs capitalize">
                {g}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-[var(--color-line)] bg-white/50 p-4 text-sm text-[var(--color-ink-soft)]">
          {place.address}
        </div>

        <div className="mt-5">
          <SourceBadge source={place.source} isDemo={place.isDemo} />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-[76px] mx-auto max-w-[560px] border-t border-[var(--color-line)] bg-[var(--color-paper)]/95 p-4 backdrop-blur md:bottom-0">
        <div className="grid grid-cols-3 gap-2">
          <SaveButton id={place.id} type="place" />
          <button className="flex flex-col items-center gap-1 rounded-xl bg-[var(--color-ink)] py-3 text-[var(--color-paper)]">
            <Plus size={16} /> <span className="text-[11px]">Add to Vibe</span>
          </button>
          <button className="flex flex-col items-center gap-1 rounded-xl border border-[var(--color-line)] py-3">
            <Share2 size={16} /> <span className="text-[11px]">Share</span>
          </button>
        </div>
      </div>
    </main>
  );
}
