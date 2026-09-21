// /lib/providers/seoulCity.ts
// Adapter for Seoul Metropolitan Government's Real-Time City Data API.
// UI code never calls the Seoul API directly — it only ever asks this module
// for a normalized CrowdSnapshot/WeatherSnapshot, which falls back to
// DEMO_DATA when SEOUL_OPEN_DATA_KEY is unset.

import { CrowdSnapshot, WeatherSnapshot } from "../types";
import { getCrowdSnapshot, getWeatherSnapshot } from "../seed/live";

const SEOUL_OPEN_DATA_KEY = process.env.SEOUL_OPEN_DATA_KEY;

export function isSeoulCityConfigured() {
  return Boolean(SEOUL_OPEN_DATA_KEY);
}

// Simple in-memory cache — swap for Redis by implementing the same
// get/set shape against a real cache client.
const cache = new Map<string, { value: unknown; expiresAt: number }>();
function cached<T>(key: string, ttlMs: number, compute: () => T): T {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > Date.now()) return hit.value as T;
  const value = compute();
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
}

const CROWD_TTL_MS = 5 * 60 * 1000; // ~5 min freshness target
const WEATHER_TTL_MS = 10 * 60 * 1000; // ~10 min freshness target

/**
 * fetchSeoulHotspot(area) — raw fetch against Seoul's citydata API.
 * Not called unless a key is configured; DEMO_DATA is used otherwise.
 */
async function fetchSeoulHotspot(areaCode: string) {
  if (!SEOUL_OPEN_DATA_KEY) return null;
  const url = `http://openapi.seoul.go.kr:8088/${SEOUL_OPEN_DATA_KEY}/json/citydata/1/5/${areaCode}`;
  try {
    const res = await fetch(url, { next: { revalidate: 300 } });
    if (!res.ok) throw new Error(`Seoul city API ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("[seoulCity] fetchSeoulHotspot failed, falling back", err);
    return null;
  }
}

/** normalizeSeoulCityData() — maps raw Seoul citydata payload to our schema. */
function normalizeSeoulCityData(raw: unknown, neighborhoodId: string): CrowdSnapshot | null {
  // Real mapping intentionally left thin: Seoul's payload shape
  // (AREA_CONGEST_LVL, AREA_PPLTN_MIN/MAX, etc.) would be mapped here once
  // a key + live account is available. Until then this function is not
  // reachable in DEMO mode.
  if (!raw || typeof raw !== "object") return null;
  return null;
}

export async function getNeighborhoodCrowd(neighborhoodId: string): Promise<CrowdSnapshot> {
  return cached(`crowd:${neighborhoodId}`, CROWD_TTL_MS, () => {
    if (isSeoulCityConfigured()) {
      // fetchSeoulHotspot + normalizeSeoulCityData would populate this path;
      // until real credentials + area-code mapping exist we still surface
      // DEMO_DATA rather than guessing, and label it as such.
    }
    return getCrowdSnapshot(neighborhoodId);
  });
}

export async function getNeighborhoodWeather(neighborhoodId: string): Promise<WeatherSnapshot> {
  return cached(`weather:${neighborhoodId}`, WEATHER_TTL_MS, () => {
    return getWeatherSnapshot(neighborhoodId);
  });
}

export const seoulCityProvider = {
  isConfigured: isSeoulCityConfigured,
  fetchSeoulHotspot,
  normalizeSeoulCityData,
  getNeighborhoodCrowd,
  getNeighborhoodWeather,
};
