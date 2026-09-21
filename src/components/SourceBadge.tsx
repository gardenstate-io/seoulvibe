import { SourceKind } from "@/lib/types";

const LABELS: Record<SourceKind, string> = {
  seoul_city: "Seoul City",
  kto: "Korea Tourism Org.",
  kakao: "Kakao",
  weather: "Weather",
  community: "SeoulVibe Community",
  editorial: "SeoulVibe Editorial",
};

export function SourceBadge({ source, isDemo }: { source: SourceKind; isDemo?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--color-ink-faint)]">
      Source: {LABELS[source]}
      {isDemo && (
        <span className="rounded-sm bg-[var(--color-vibe-tint)] px-1 py-0.5 font-semibold text-[var(--color-vibe-deep)]">
          DEMO
        </span>
      )}
    </span>
  );
}
