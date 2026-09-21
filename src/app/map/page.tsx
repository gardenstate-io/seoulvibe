"use client";

import { useMemo, useState } from "react";
import { allNeighborhoods, allPlaces, allEvents, getCrowdSnapshot, placesInNeighborhood, eventsInNeighborhood } from "@/lib/store";
import { CrowdBadge } from "@/components/CrowdBadge";
import Link from "next/link";
import { X } from "lucide-react";

const LAYERS = ["Things to do", "Live crowd", "Free", "Events", "Pop-ups", "Food"] as const;
type Layer = (typeof LAYERS)[number];

// Dev fallback map: since no NEXT_PUBLIC_KAKAO_MAP_KEY is configured, we
// render neighborhoods on a simplified lat/lng-projected canvas instead of
// breaking the screen. Swap for the Kakao Map SDK once a key is present —
// see lib/providers/kakao.ts.
function project(lat: number, lng: number) {
  const latMin = 37.49, latMax = 37.6, lngMin = 126.89, lngMax = 127.11;
  const x = ((lng - lngMin) / (lngMax - lngMin)) * 100;
  const y = 100 - ((lat - latMin) / (latMax - latMin)) * 100;
  return { x, y };
}

export default function MapPage() {
  const [activeLayers, setActiveLayers] = useState<Set<Layer>>(new Set(["Things to do"]));
  const [selected, setSelected] = useState<string | null>(null);
  const neighborhoods = allNeighborhoods();
  const selectedN = neighborhoods.find((n) => n.id === selected);

  const toggleLayer = (layer: Layer) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      next.has(layer) ? next.delete(layer) : next.add(layer);
      return next;
    });
  };

  const eventsFor = selectedN ? eventsInNeighborhood(selectedN.id) : [];
  const placesFor = selectedN ? placesInNeighborhood(selectedN.id) : [];
  const crowd = selectedN ? getCrowdSnapshot(selectedN.id) : null;

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#eae4d6]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(#000_1px,transparent_1px),linear-gradient(90deg,#000_1px,transparent_1px)] [background-size:24px_24px]" />

      <div className="absolute left-0 right-0 top-0 z-10 p-5">
        <p className="font-[var(--font-display)] text-2xl italic">Seoul, mapped</p>
        <p className="text-xs text-[var(--color-ink-faint)]">
          Development map fallback — connect NEXT_PUBLIC_KAKAO_MAP_KEY for the live Kakao map.
        </p>
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto">
          {LAYERS.map((layer) => (
            <button
              key={layer}
              onClick={() => toggleLayer(layer)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
                activeLayers.has(layer)
                  ? "border-[var(--color-ink)] bg-[var(--color-ink)] text-[var(--color-paper)]"
                  : "border-[var(--color-line)] bg-white/60 text-[var(--color-ink-soft)]"
              }`}
            >
              {layer}
            </button>
          ))}
        </div>
      </div>

      <div className="absolute inset-0">
        {neighborhoods.map((n) => {
          const { x, y } = project(n.latitude, n.longitude);
          const c = getCrowdSnapshot(n.id);
          const showCrowd = activeLayers.has("Live crowd");
          const colorVar = {
            relaxed: "var(--color-crowd-relaxed)",
            moderate: "var(--color-crowd-moderate)",
            busy: "var(--color-crowd-busy)",
            very_busy: "var(--color-crowd-veryBusy)",
            unknown: "var(--color-ink-faint)",
          }[c.level];
          return (
            <button
              key={n.id}
              onClick={() => setSelected(n.id)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2"
            >
              <div className="flex flex-col items-center">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-md"
                  style={{ backgroundColor: showCrowd ? colorVar : "var(--color-ink)" }}
                >
                  {n.nameEn.slice(0, 1)}
                </div>
                <span className="mt-1 rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-medium">
                  {n.nameEn}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {selectedN && crowd && (
        <div className="absolute inset-x-0 bottom-0 z-20 rounded-t-3xl border-t border-[var(--color-line)] bg-[var(--color-paper)] p-5 pb-8 shadow-2xl animate-rise">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-[var(--font-display)] text-2xl">{selectedN.nameEn.toUpperCase()}</p>
              <div className="mt-2"><CrowdBadge level={crowd.level} trend={crowd.trend} /></div>
            </div>
            <button onClick={() => setSelected(null)} className="p-1"><X size={18} /></button>
          </div>
          <div className="mt-3 flex gap-6 text-sm">
            <div>
              <p className="text-[var(--color-ink-faint)]">Population trend</p>
              <p className="font-medium">{crowd.trend === "up" ? "↑" : crowd.trend === "down" ? "↓" : "→"}</p>
            </div>
            <div>
              <p className="text-[var(--color-ink-faint)]">Peak expected</p>
              <p className="font-medium">{crowd.peakWindow}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-sm">
            <div className="rounded-xl bg-white/60 p-2"><p className="font-semibold">{eventsFor.length}</p><p className="text-[10px] text-[var(--color-ink-faint)]">events nearby</p></div>
            <div className="rounded-xl bg-white/60 p-2"><p className="font-semibold">{eventsFor.filter(e=>e.isFree).length}</p><p className="text-[10px] text-[var(--color-ink-faint)]">free activities</p></div>
            <div className="rounded-xl bg-white/60 p-2"><p className="font-semibold">{placesFor.length}</p><p className="text-[10px] text-[var(--color-ink-faint)]">recommended places</p></div>
          </div>
          <Link
            href={`/neighborhood/${selectedN.slug}`}
            className="mt-5 block rounded-xl bg-[var(--color-ink)] py-3 text-center font-medium text-[var(--color-paper)]"
          >
            Explore {selectedN.nameEn}
          </Link>
        </div>
      )}
    </main>
  );
}
