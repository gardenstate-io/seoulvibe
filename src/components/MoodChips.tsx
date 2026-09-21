"use client";

import { cn } from "@/lib/cn";

export const MOODS = [
  { slug: "chill", ko: "여유", en: "Chill" },
  { slug: "date", ko: "데이트", en: "Date" },
  { slug: "solo", ko: "혼자", en: "Solo" },
  { slug: "food", ko: "맛집", en: "Food" },
  { slug: "art", ko: "예술", en: "Art" },
  { slug: "explore", ko: "탐험", en: "Explore" },
  { slug: "music", ko: "음악", en: "Music" },
  { slug: "nightlife", ko: "밤", en: "Night" },
  { slug: "free", ko: "무료", en: "Free" },
  { slug: "hidden", ko: "숨은", en: "Hidden" },
];

export default function MoodChips({
  selected,
  onSelect,
}: {
  selected?: string | null;
  onSelect?: (slug: string) => void;
}) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-1">
      {MOODS.map((m) => {
        const active = selected === m.slug;
        return (
          <button
            key={m.slug}
            onClick={() => onSelect?.(m.slug)}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
              active
                ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                : "border-[var(--color-line)] bg-white/50 text-[var(--color-ink-soft)] hover:border-[var(--color-ink-faint)]"
            )}
          >
            {m.en}
          </button>
        );
      })}
    </div>
  );
}
