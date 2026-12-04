"use client";

import { Bookmark } from "lucide-react";
import { useSaved } from "@/lib/hooks/useSaved";
import { cn } from "@/lib/cn";

export default function SaveButton({ id, type }: { id: string; type: "place" | "event" }) {
  const { isSaved, toggle } = useSaved();
  const saved = isSaved(id);
  return (
    <button
      type="button"
      onClick={() => toggle(id, type)}
      aria-pressed={saved}
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl border py-3",
        saved
          ? "border-[var(--color-vibe)] bg-[var(--color-vibe-tint)] text-[var(--color-vibe-deep)]"
          : "border-[var(--color-line)]"
      )}
    >
      <Bookmark size={16} fill={saved ? "currentColor" : "none"} />
      <span className="text-[11px]" aria-live="polite">{saved ? "Saved to your list" : "Save"}</span>
    </button>
  );
}
