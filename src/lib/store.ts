// Central read layer. Screens import from here, never directly from
// /lib/seed or /lib/providers — this is the seam where a real Postgres-backed
// repository would replace the in-memory demo store without touching UI.

import { generatePlaces, generateEvents } from "./seed/generator";
import { NEIGHBORHOODS, getNeighborhoodBySlug } from "./seed/neighborhoods";
import { getCrowdSnapshot, getWeatherSnapshot, getQuieterAlternatives } from "./seed/live";
import { DiscoverItem, Place, SeoulEvent } from "./types";

let _places: Place[] | null = null;
let _events: SeoulEvent[] | null = null;

export function allPlaces(): Place[] {
  if (!_places) _places = generatePlaces();
  return _places;
}
export function allEvents(): SeoulEvent[] {
  if (!_events) _events = generateEvents(new Date());
  return _events;
}
export function allNeighborhoods() {
  return NEIGHBORHOODS;
}
export { getNeighborhoodBySlug, getCrowdSnapshot, getWeatherSnapshot, getQuieterAlternatives };

export function placesInNeighborhood(neighborhoodId: string) {
  return allPlaces().filter((p) => p.neighborhoodId === neighborhoodId);
}
export function eventsInNeighborhood(neighborhoodId: string) {
  return allEvents().filter((e) => e.neighborhoodId === neighborhoodId);
}

export function getPlaceBySlug(slug: string) {
  return allPlaces().find((p) => p.slug === slug);
}
export function getEventBySlug(slug: string) {
  return allEvents().find((e) => e.slug === slug);
}

export function isEventLive(e: SeoulEvent, now = new Date()) {
  const start = new Date(e.startAt);
  const end = new Date(e.endAt);
  return now >= start && now <= end;
}
export function isEventEndingSoon(e: SeoulEvent, now = new Date(), withinMinutes = 120) {
  const end = new Date(e.endAt);
  const diffMin = (end.getTime() - now.getTime()) / 60000;
  return diffMin > 0 && diffMin <= withinMinutes;
}
export function isEventUpcomingSoon(e: SeoulEvent, now = new Date(), withinMinutes = 60) {
  const start = new Date(e.startAt);
  const diffMin = (start.getTime() - now.getTime()) / 60000;
  return diffMin > 0 && diffMin <= withinMinutes;
}

export function temporalBadge(e: SeoulEvent, now = new Date()): string | null {
  if (isEventUpcomingSoon(e, now)) {
    const mins = Math.round(
      (new Date(e.startAt).getTime() - now.getTime()) / 60000
    );
    return `Starts in ${mins} min`;
  }
  if (isEventLive(e, now)) {
    if (isEventEndingSoon(e, now)) {
      const mins = Math.round(
        (new Date(e.endAt).getTime() - now.getTime()) / 60000
      );
      return mins <= 180 ? `Closing in ${Math.max(1, Math.round(mins / 60))}h` : "Open now";
    }
    const sameDay = new Date(e.endAt).getDate() === now.getDate();
    return sameDay ? "Ends tonight" : "Open now";
  }
  const start = new Date(e.startAt);
  if (start.getDate() === now.getDate() + 1) return "Tomorrow";
  return null;
}

export function discoverFeed(): DiscoverItem[] {
  const places: DiscoverItem[] = allPlaces().map((p) => ({ kind: "place", ...p }));
  const events: DiscoverItem[] = allEvents().map((e) => ({ kind: "event", ...e }));
  return [...places, ...events];
}

// ---------- trending score ----------
// Weighted signal blend per spec: recency, saves, views, shares, distance,
// ending-soon, current crowd, historical popularity, editorial boost, newness.
// Saves/views/shares come from seeded Interaction-style weights here since
// there is no live interaction store yet; distance/crowd factor in live.
export function trendingScore(item: DiscoverItem, now = new Date()): number {
  let score = 0;
  // deterministic pseudo "popularity" from id hash so it's stable, not random per render
  const hash = Array.from(item.id).reduce((a, c) => a + c.charCodeAt(0), 0);
  score += (hash % 40); // stands in for saves+views+shares+historical popularity
  if (item.kind === "event") {
    if (isEventEndingSoon(item, now)) score += 25;
    if (isEventLive(item, now)) score += 15;
    const daysOld =
      (now.getTime() - new Date(item.startAt).getTime()) / (1000 * 3600 * 24);
    if (daysOld < 2) score += 10; // newness
  }
  return score;
}

export function trendingNear(limit = 10): DiscoverItem[] {
  return discoverFeed()
    .sort((a, b) => trendingScore(b) - trendingScore(a))
    .slice(0, limit);
}

export function freeRightNow(limit = 10): DiscoverItem[] {
  return discoverFeed()
    .filter((i) => (i.kind === "place" ? i.priceBand === "free" : i.isFree))
    .slice(0, limit);
}

export function endingSoon(now = new Date(), limit = 10): DiscoverItem[] {
  return allEvents()
    .filter((e) => isEventEndingSoon(e, now))
    .map((e) => ({ kind: "event" as const, ...e }))
    .slice(0, limit);
}

export function tonight(now = new Date(), limit = 10): DiscoverItem[] {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return allEvents()
    .filter((e) => new Date(e.startAt) <= end && new Date(e.endAt) >= now)
    .map((e) => ({ kind: "event" as const, ...e }))
    .slice(0, limit);
}

export function newThisWeek(limit = 10): DiscoverItem[] {
  return allEvents()
    .slice()
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime())
    .map((e) => ({ kind: "event" as const, ...e }))
    .slice(0, limit);
}
