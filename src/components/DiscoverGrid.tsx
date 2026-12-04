import Link from "next/link";
import { DiscoverItem } from "@/lib/types";
import { getCrowdSnapshot, allNeighborhoods, temporalBadge } from "@/lib/store";
import { CrowdBadge } from "./CrowdBadge";
import { formatWon } from "@/lib/format";

export default function DiscoverGrid({ items, now = new Date(), empty }: { items: DiscoverItem[]; now?: Date; empty?: React.ReactNode }) {
  if (items.length === 0) {
    return (
      empty ?? (
        <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
          <p className="text-sm text-[var(--color-ink-faint)]">Nothing here yet in the demo catalogue.</p>
          <Link href="/explore" className="rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm text-[var(--color-paper)]">See everything on today</Link>
        </div>
      )
    );
  }
  return (
    <div className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-2">
      {items.map((item) => {
        const isPlace = item.kind === "place";
        const href = isPlace ? `/place/${item.slug}` : `/event/${item.slug}`;
        const title = isPlace ? item.nameEn : item.titleEn;
        const neighborhood = allNeighborhoods().find((n) => n.id === item.neighborhoodId);
        const crowd = getCrowdSnapshot(item.neighborhoodId, now);
        const priceLabel = isPlace
          ? item.priceBand === "free"
            ? "FREE"
            : item.priceBand
          : item.isFree
          ? "FREE"
          : formatWon(item.priceMin);
        const badge = !isPlace ? temporalBadge(item, now) : null;

        return (
          <Link
            key={item.id}
            href={href}
            className="flex gap-3 rounded-2xl border border-[var(--color-line)] bg-white/60 p-3 transition-transform active:scale-[0.99]"
          >
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[var(--color-paper-dim)] text-[9px] uppercase tracking-wide text-[var(--color-ink-faint)]">
              {item.category}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-[var(--font-display)] text-[15px] leading-snug [overflow-wrap:anywhere]">{title}</p>
              <p className="text-xs text-[var(--color-ink-faint)]">
                {neighborhood?.nameEn}
                {badge ? ` · ${badge}` : ""}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-xs font-semibold text-[var(--color-vibe-deep)]">{priceLabel}</span>
                <CrowdBadge level={crowd.level} size="sm" />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
