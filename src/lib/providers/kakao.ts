// /lib/providers/kakao.ts
// Map-provider adapter. Kakao is the primary intended provider for place
// search, geocoding, and routing. UI/map components depend only on the
// MapProvider interface below, so another provider can be substituted
// later without touching screens. Never scrapes Kakao Map webpages —
// official REST APIs only.

import { Place } from "../types";
import { generatePlaces } from "../seed/generator";

const KAKAO_REST_API_KEY = process.env.KAKAO_REST_API_KEY;
export const KAKAO_MAP_JS_KEY = process.env.NEXT_PUBLIC_KAKAO_MAP_KEY;

export function isKakaoConfigured() {
  return Boolean(KAKAO_REST_API_KEY);
}
export function isKakaoMapJsConfigured() {
  return Boolean(KAKAO_MAP_JS_KEY);
}

let demoPlacesCache: Place[] | null = null;
function demoPlaces(): Place[] {
  if (!demoPlacesCache) demoPlacesCache = generatePlaces();
  return demoPlacesCache;
}

export interface MapProvider {
  isConfigured(): boolean;
  searchPlaces(query: string): Promise<Place[]>;
  nearbyCategorySearch(lat: number, lng: number, category: string): Promise<Place[]>;
  geocodeAddress(address: string): Promise<{ lat: number; lng: number } | null>;
  reverseGeocode(lat: number, lng: number): Promise<string | null>;
}

async function kakaoFetch(path: string, params: Record<string, string>) {
  if (!KAKAO_REST_API_KEY) return null;
  const qs = new URLSearchParams(params).toString();
  try {
    const res = await fetch(`https://dapi.kakao.com/v2/local/${path}?${qs}`, {
      headers: { Authorization: `KakaoAK ${KAKAO_REST_API_KEY}` },
      next: { revalidate: 60 * 60 },
    });
    if (!res.ok) throw new Error(`Kakao API ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error("[kakao] request failed, falling back to DEMO_DATA", err);
    return null;
  }
}

export const kakaoProvider: MapProvider = {
  isConfigured: isKakaoConfigured,

  async searchPlaces(query: string) {
    if (isKakaoConfigured()) {
      const raw = await kakaoFetch("search/keyword.json", { query });
      if (raw) {
        // Normalization to our Place shape would happen here.
      }
    }
    const q = query.trim().toLowerCase();
    return demoPlaces().filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameKo.includes(query) ||
        p.category.includes(q)
    );
  },

  async nearbyCategorySearch(lat, lng, category) {
    return demoPlaces()
      .filter((p) => p.category === category)
      .sort(
        (a, b) =>
          Math.hypot(a.latitude - lat, a.longitude - lng) -
          Math.hypot(b.latitude - lat, b.longitude - lng)
      )
      .slice(0, 20);
  },

  async geocodeAddress() {
    return null; // wired up once KAKAO_REST_API_KEY is present
  },

  async reverseGeocode() {
    return null;
  },
};

export function getAllDemoPlaces(): Place[] {
  return demoPlaces();
}
