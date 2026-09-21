// Deterministic recommendation + itinerary engine for the Vibe Planner.
// No generative AI required for MVP scoring — see spec. An optional AI
// explanation layer can later wrap `explainPlan()` to turn this structured
// output into conversational copy without changing the scoring itself.

import { DiscoverItem, Place, SeoulEvent, VibePlan, VibePlanInput, VibePlanStop } from "../types";
import { discoverFeed, isEventLive, getCrowdSnapshot } from "../store";

const MOOD_TO_TAGS: Record<VibePlanInput["mood"], string[]> = {
  chill: ["chill"],
  food: ["food"],
  art: ["art"],
  explore: ["explore", "hidden"],
  active: ["explore"],
  romantic: ["date"],
  nightlife: ["nightlife"],
  surprise: ["chill", "food", "art", "explore", "nightlife", "hidden"],
};

const BUDGET_STEP_TARGET: Record<VibePlanInput["mood"], number> = {
  chill: 10000,
  food: 20000,
  art: 12000,
  explore: 8000,
  active: 8000,
  romantic: 20000,
  nightlife: 25000,
  surprise: 15000,
};

function itemPrice(item: DiscoverItem): number {
  if (item.kind === "place") return item.priceBand === "free" ? 0 : item.priceBand === "$" ? 8000 : item.priceBand === "$$" ? 20000 : 40000;
  return item.priceMax;
}

function itemLat(item: DiscoverItem) { return item.kind === "place" ? item.latitude : item.latitude; }
function itemLng(item: DiscoverItem) { return item.kind === "place" ? item.longitude : item.longitude; }
function itemMoodTags(item: DiscoverItem) { return item.moodTags; }

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const R = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((aLat * Math.PI) / 180) *
      Math.cos((bLat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function radiusToKm(radius: VibePlanInput["travelRadius"]) {
  return { walking: 1.2, "15min": 1.2, "30min": 3, anywhere: 100 }[radius];
}

function isAvailableNow(item: DiscoverItem, now: Date): boolean {
  if (item.kind === "event") {
    const start = new Date(item.startAt);
    const end = new Date(item.endAt);
    return end > now; // not fully expired
  }
  return true; // places treated as generally open (openingHours checked separately in UI)
}

function scoreCandidate(
  item: DiscoverItem,
  input: VibePlanInput,
  originLat: number,
  originLng: number,
  now: Date,
  usedCategories: Set<string>
): number {
  let score = 0;
  const tags = itemMoodTags(item);
  const wanted = MOOD_TO_TAGS[input.mood];
  const moodMatch = tags.filter((t) => wanted.includes(t)).length;
  score += moodMatch * 30;

  const dist = haversineKm(originLat, originLng, itemLat(item), itemLng(item));
  const maxKm = radiusToKm(input.travelRadius);
  if (dist > maxKm) return -Infinity; // out of radius -> excluded
  score += Math.max(0, 20 - dist * 10); // closer is better

  const price = itemPrice(item);
  if (input.budgetMax !== null && price > input.budgetMax) return -Infinity;
  score += price === 0 ? 8 : 0;

  const crowd = getCrowdSnapshot(item.neighborhoodId, now);
  if (input.crowdPreference === "avoid_crowds") {
    if (crowd.level === "busy" || crowd.level === "very_busy") score -= 25;
    if (crowd.level === "relaxed") score += 10;
  } else if (input.crowdPreference === "prefer_quieter") {
    if (crowd.level === "relaxed" || crowd.level === "moderate") score += 8;
  }

  // diversity bonus: penalize repeating a category already used in this plan
  const category = item.kind === "place" ? item.category : item.category;
  if (usedCategories.has(category)) score -= 15;

  if (!isAvailableNow(item, now)) return -Infinity;

  return score;
}

export function buildVibePlan(input: VibePlanInput, now = new Date()): VibePlan {
  const origin = { lat: 37.5445, lng: 127.0559 }; // fallback: Seongsu center; real app uses geolocation
  const feed = discoverFeed();
  const usedCategories = new Set<string>();
  const stops: VibePlanStop[] = [];

  let remainingMinutes = input.durationMinutes;
  let cursorLat = origin.lat;
  let cursorLng = origin.lng;
  let cursorTime = new Date(now);
  let totalCost = 0;
  let totalWalkKm = 0;
  const usedIds = new Set<string>();

  const stepMinutesTarget = Math.max(30, Math.round(input.durationMinutes / 4));

  while (remainingMinutes > 20 && stops.length < 5) {
    const candidates = feed
      .filter((i) => !usedIds.has(i.id))
      .map((i) => ({
        item: i,
        score: scoreCandidate(i, input, cursorLat, cursorLng, cursorTime, usedCategories),
      }))
      .filter((c) => Number.isFinite(c.score) && c.score > -1000)
      .sort((a, b) => b.score - a.score);

    if (candidates.length === 0) break;
    const chosen = candidates[0].item;
    usedIds.add(chosen.id);
    usedCategories.add(chosen.kind === "place" ? chosen.category : chosen.category);

    const dist = haversineKm(cursorLat, cursorLng, itemLat(chosen), itemLng(chosen));
    const travelMinutes = Math.max(4, Math.round((dist / 4.5) * 60)); // ~4.5km/h walking
    const stopDuration = Math.min(stepMinutesTarget, remainingMinutes - travelMinutes);
    if (stopDuration < 20) break;

    cursorTime = new Date(cursorTime.getTime() + travelMinutes * 60000);
    const cost = itemPrice(chosen);
    totalCost += cost;
    totalWalkKm += dist;

    stops.push({
      item: chosen,
      arriveAt: cursorTime.toISOString(),
      estimatedCost: cost,
      travelMinutesFromPrev: travelMinutes,
    });

    cursorTime = new Date(cursorTime.getTime() + stopDuration * 60000);
    remainingMinutes -= travelMinutes + stopDuration;
    cursorLat = itemLat(chosen);
    cursorLng = itemLng(chosen);
  }

  const totalMinutes =
    stops.length > 0
      ? Math.round(
          (new Date(stops[stops.length - 1].arriveAt).getTime() - now.getTime()) / 60000
        ) + stepMinutesTarget
      : 0;

  return { stops, totalCost, totalWalkKm: Math.round(totalWalkKm * 10) / 10, totalMinutes };
}
