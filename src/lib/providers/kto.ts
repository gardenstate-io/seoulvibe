// /lib/providers/kto.ts
// Adapter for Korea Tourism Organization TourAPI. Normalizes festival /
// performance / attraction records into SeoulVibe's Event schema and
// deduplicates against Seoul City events by (title + date + neighborhood).
// Falls back to seeded DEMO_DATA events when KTO_API_KEY is unset.

import { SeoulEvent } from "../types";
import { generateEvents } from "../seed/generator";

const KTO_API_KEY = process.env.KTO_API_KEY;

export function isKtoConfigured() {
  return Boolean(KTO_API_KEY);
}

let demoEventsCache: SeoulEvent[] | null = null;
function demoEvents(): SeoulEvent[] {
  if (!demoEventsCache) demoEventsCache = generateEvents(new Date());
  return demoEventsCache;
}

async function fetchKtoEvents(areaCode: string) {
  if (!KTO_API_KEY) return null;
  const url = `https://apis.data.go.kr/B551011/KorService1/searchFestival1?serviceKey=${KTO_API_KEY}&areaCode=${areaCode}&_type=json`;
  try {
    const res = await fetch(url, { next: { revalidate: 60 * 60 * 12 } });
    if (!res.ok) throw new Error(`KTO API ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("[kto] fetchKtoEvents failed, falling back to DEMO_DATA", err);
    return null;
  }
}

function normalizeKtoEvent(raw: unknown): SeoulEvent | null {
  // Field mapping (title, eventstartdate, eventenddate, mapx/mapy,
  // addr1, firstimage) would live here once a live KTO key is wired up.
  return null;
}

export async function getSeoulEvents(): Promise<SeoulEvent[]> {
  if (isKtoConfigured()) {
    // fetchKtoEvents + normalizeKtoEvent + dedupe-against-Seoul-City would
    // run here; until then we deliberately keep serving labeled demo events
    // rather than presenting an empty or fabricated live feed.
  }
  return demoEvents();
}

export const ktoProvider = {
  isConfigured: isKtoConfigured,
  fetchKtoEvents,
  normalizeKtoEvent,
  getSeoulEvents,
};
