import Link from "next/link";
import { DiscoverItem } from "@/lib/types";
import { getNeighborhoodBySlug, allNeighborhoods, temporalBadge, getCrowdSnapshot } from "@/lib/store";
import { CrowdBadge } from "./CrowdBadge";

function neighborhoodName(id: string) {
  return allNeighborhoods().find((n) => n.id === id)?.nameEn ?? "Seoul";
}

export default function DiscoverCard({ item, now = new Date() }: { item: DiscoverItem; now?: Date }) {
  const isPlace = item.kind === "place";
  const href = isPlace ? `/place/${item.slug}` : `/event/${item.slug}`;
  const title = isPlace ? item.nameEn : item.titleEn;
  const priceLabel = isPlace
    ? item.priceBand === "free"
      ? "FREE"
      : item.priceBand
    : item.isFree
    ? "FREE"
    : `₩${item.priceMin.toLocaleString()}`;
  const crowd = getCrowdSnapshot(item.neighborhoodId, now);
  const badge = !isPlace ? temporalBadge(item, now) : null;

  return (
    <Link
      href={href}
      className="group block w-[220px] shrink-0 overflow-hidden rounded-2xl border border-[var(--color-line)] bg-white/60 transition-transform active:scale-[0.98]"
    >
      <div className="relative aspect-[4/3] w-full bg-[var(--color-paper-dim)]">
        <div className="absolute inset-0 flex items-center justify-center text-[10px] uppercase tracking-widest text-[var(--color-ink-faint)]">
          {item.category}
        </div>
        {badge && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--color-ink)] px-2 py-0.5 text-[10px] font-medium text-[var(--color-paper)]">
            {badge}
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-3">
        <p className="font-[var(--font-display)] text-[15px] leading-tight text-[var(--color-ink)]">
          {title}
        </p>
        <p className="text-xs text-[var(--color-ink-faint)]">
          {neighborhoodName(item.neighborhoodId)}
        </p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold text-[var(--color-vibe-deep)]">
            {priceLabel}
          </span>
          <CrowdBadge level={crowd.level} size="sm" />
        </div>
      </div>
    </Link>
  );
}
