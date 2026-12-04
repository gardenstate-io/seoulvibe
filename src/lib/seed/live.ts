import { NEIGHBORHOODS } from "./neighborhoods";
import { CrowdSnapshot, CrowdLevel, WeatherSnapshot, Trend } from "../types";

// Deterministic-but-time-varying DEMO_DATA for crowd & weather, used when
// SEOUL_OPEN_DATA_KEY is not configured. See lib/providers/seoulCity.ts.

const LEVELS: CrowdLevel[] = ["relaxed", "moderate", "busy", "very_busy"];

function levelForHour(hour: number, baseOffset: number): CrowdLevel {
  // crude "busy in the evening" curve, shifted per-neighborhood
  const curve = [
    0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 2, 2, 3, 3, 3, 2, 2, 1,
  ];
  const idx = Math.max(
    0,
    Math.min(3, curve[hour % 24] + (baseOffset % 2 === 0 ? 0 : 1))
  );
  return LEVELS[idx];
}

export function getCrowdSnapshot(neighborhoodId: string, at: Date = new Date()): CrowdSnapshot {
  const n = NEIGHBORHOODS.find((x) => x.id === neighborhoodId)!;
  const idx = NEIGHBORHOODS.indexOf(n);
  const hour = at.getHours();
  const level = levelForHour(hour, idx);
  const prevLevel = levelForHour(hour - 1, idx);
  const levelIdx = LEVELS.indexOf(level);
  const trend: Trend =
    LEVELS.indexOf(level) > LEVELS.indexOf(prevLevel)
      ? "up"
      : LEVELS.indexOf(level) < LEVELS.indexOf(prevLevel)
      ? "down"
      : "flat";

  const messages: Record<CrowdLevel, { ko: string; en: string }> = {
    relaxed: { ko: "평소보다 한산해요", en: "Quieter than usual" },
    moderate: { ko: "평소와 비슷해요", en: "About what you'd expect" },
    busy: { ko: "이 시간대치고 붐벼요", en: "Busier than usual for this time" },
    very_busy: { ko: "매우 혼잡해요", en: "Very crowded right now" },
    unknown: { ko: "정보 없음", en: "No data" },
  };

  const forecast = Array.from({ length: 6 }, (_, i) => {
    const h = (hour + i) % 24;
    return { hour: h, level: levelForHour(h, idx) };
  });

  return {
    neighborhoodId,
    timestamp: at.toISOString(),
    level,
    estimatedMin: 400 + levelIdx * 900,
    estimatedMax: 900 + levelIdx * 1400,
    message: messages[level].en,
    trend,
    peakWindow: "6:30 to 8:30 PM",
    quietWindow: "After 9:15 PM",
    forecast,
    isDemo: true,
  };
}

const CONDITIONS: WeatherSnapshot["condition"][] = ["clear", "cloudy", "clear", "clear"];

export function getWeatherSnapshot(neighborhoodId: string, at: Date = new Date()): WeatherSnapshot {
  const month = at.getMonth();
  // rough seasonal Seoul temps
  const seasonalBase = [
    -1, 1, 7, 14, 19, 23, 26, 27, 22, 15, 7, 0,
  ][month];
  const hourAdj = Math.sin(((at.getHours() - 6) / 24) * Math.PI * 2) * 4;
  const condition = CONDITIONS[at.getDate() % CONDITIONS.length];
  return {
    neighborhoodId,
    timestamp: at.toISOString(),
    tempC: Math.round(seasonalBase + hourAdj),
    condition,
    precipitationChance: condition === "rain" ? 70 : 10,
    precipitationNoteEn:
      condition === "rain" ? "Rain starts around 8 PM." : undefined,
    precipitationNoteKo:
      condition === "rain" ? "저녁 8시경 비가 시작돼요." : undefined,
    isDemo: true,
  };
}

export function getQuieterAlternatives(neighborhoodId: string) {
  // signature "quieter alternatives" feature — seeded neighborhood
  // adjacency used until a real proximity graph is computed from Kakao data.
  const ADJACENCY: Record<string, { neighborhoodId: string; minutes: number }[]> = {
    "n-seongsu": [
      { neighborhoodId: "n-mangwon", minutes: 8 },
      { neighborhoodId: "n-yeouido", minutes: 14 },
    ],
    "n-hongdae": [
      { neighborhoodId: "n-yeonnam", minutes: 6 },
      { neighborhoodId: "n-mangwon", minutes: 11 },
    ],
    "n-itaewon": [
      { neighborhoodId: "n-hannam", minutes: 7 },
      { neighborhoodId: "n-euljiro", minutes: 15 },
    ],
    "n-gangnam": [
      { neighborhoodId: "n-jamsil", minutes: 12 },
      { neighborhoodId: "n-yeouido", minutes: 16 },
    ],
  };
  return (
    ADJACENCY[neighborhoodId] ?? [
      { neighborhoodId: "n-yeonnam", minutes: 10 },
      { neighborhoodId: "n-mangwon", minutes: 13 },
    ]
  );
}
