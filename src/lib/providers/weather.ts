// /lib/providers/weather.ts
// General weather fallback provider — used if Seoul City's own
// weather/environment fields are unavailable for a given neighborhood.
// Free, keyless Open-Meteo is used as the live source since it requires
// no credential; DEMO_DATA is used if the network call fails.

import { WeatherSnapshot } from "../types";
import { getWeatherSnapshot } from "../seed/live";
import { NEIGHBORHOODS } from "../seed/neighborhoods";

const TTL_MS = 10 * 60 * 1000;
const cache = new Map<string, { value: WeatherSnapshot; expiresAt: number }>();

export async function getWeatherFor(neighborhoodId: string): Promise<WeatherSnapshot> {
  const hit = cache.get(neighborhoodId);
  if (hit && hit.expiresAt > Date.now()) return hit.value;

  const n = NEIGHBORHOODS.find((x) => x.id === neighborhoodId);
  let value: WeatherSnapshot;
  try {
    if (!n) throw new Error("unknown neighborhood");
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${n.latitude}&longitude=${n.longitude}&current=temperature_2m,precipitation,weather_code`;
    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    const json = await res.json();
    const code: number = json?.current?.weather_code ?? 0;
    const condition =
      code >= 95 ? "snow" : code >= 51 ? "rain" : code >= 2 ? "cloudy" : "clear";
    value = {
      neighborhoodId,
      timestamp: new Date().toISOString(),
      tempC: Math.round(json?.current?.temperature_2m ?? 18),
      condition,
      precipitationChance: json?.current?.precipitation > 0 ? 80 : 10,
      isDemo: false,
    };
  } catch {
    value = getWeatherSnapshot(neighborhoodId);
  }
  cache.set(neighborhoodId, { value, expiresAt: Date.now() + TTL_MS });
  return value;
}

export const weatherProvider = { getWeatherFor };
