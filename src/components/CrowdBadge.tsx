import { CrowdLevel, Trend } from "@/lib/types";
import { cn } from "@/lib/cn";

const CONFIG: Record<CrowdLevel, { colorVar: string; ko: string; en: string }> = {
  relaxed: { colorVar: "var(--color-crowd-relaxed)", ko: "여유", en: "Relaxed" },
  moderate: { colorVar: "var(--color-crowd-moderate)", ko: "보통", en: "Moderate" },
  busy: { colorVar: "var(--color-crowd-busy)", ko: "붐빔", en: "Busy" },
  very_busy: { colorVar: "var(--color-crowd-veryBusy)", ko: "매우 붐빔", en: "Very Busy" },
  unknown: { colorVar: "var(--color-ink-faint)", ko: "정보없음", en: "Unknown" },
};

export function CrowdBadge({
  level,
  trend,
  size = "md",
  lang = "en",
}: {
  level: CrowdLevel;
  trend?: Trend;
  size?: "sm" | "md";
  lang?: "ko" | "en";
}) {
  const cfg = CONFIG[level];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-line)] bg-white/60 font-medium",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      )}
    >
      <span
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: cfg.colorVar }}
      />
      {lang === "ko" ? cfg.ko : cfg.en}
      {trend === "up" && <span className="text-[var(--color-crowd-busy)]">↑</span>}
      {trend === "down" && <span className="text-[var(--color-crowd-relaxed)]">↓</span>}
    </span>
  );
}
