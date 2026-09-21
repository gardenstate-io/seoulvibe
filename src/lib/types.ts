export type Lang = "ko" | "en";

export type CrowdLevel = "relaxed" | "moderate" | "busy" | "very_busy" | "unknown";

export type Trend = "up" | "down" | "flat";

export interface Neighborhood {
  id: string;
  slug: string;
  nameKo: string;
  nameEn: string;
  personalityKo: string;
  personalityEn: string;
  descriptionKo: string;
  descriptionEn: string;
  latitude: number;
  longitude: number;
  tags: string[];
  heroImageUrl?: string;
}

export interface CrowdSnapshot {
  neighborhoodId: string;
  timestamp: string;
  level: CrowdLevel;
  estimatedMin: number;
  estimatedMax: number;
  message: string;
  trend: Trend;
  peakWindow: string;
  quietWindow: string;
  forecast: { hour: number; level: CrowdLevel }[];
  isDemo: boolean;
}

export interface WeatherSnapshot {
  neighborhoodId: string;
  timestamp: string;
  tempC: number;
  condition: "clear" | "cloudy" | "rain" | "snow";
  precipitationChance: number;
  precipitationNoteKo?: string;
  precipitationNoteEn?: string;
  isDemo: boolean;
}

export type PriceBand = "free" | "$" | "$$" | "$$$";

export interface Place {
  id: string;
  slug: string;
  nameKo: string;
  nameEn: string;
  category: string;
  latitude: number;
  longitude: number;
  neighborhoodId: string;
  address: string;
  officialUrl?: string;
  priceBand: PriceBand;
  descriptionKo: string;
  descriptionEn: string;
  imageUrl: string;
  indoorOutdoor: "indoor" | "outdoor" | "both";
  goodFor: string[];
  moodTags: string[];
  openingHours: { open: string; close: string } | null;
  isOpenLate: boolean;
  isDemo: boolean;
  source: SourceKind;
}

export interface SeoulEvent {
  id: string;
  slug: string;
  titleKo: string;
  titleEn: string;
  descriptionKo: string;
  descriptionEn: string;
  category: string;
  venue: string;
  address: string;
  neighborhoodId: string;
  latitude: number;
  longitude: number;
  startAt: string;
  endAt: string;
  priceMin: number;
  priceMax: number;
  isFree: boolean;
  indoorOutdoor: "indoor" | "outdoor" | "both";
  officialUrl?: string;
  imageUrl: string;
  goodFor: string[];
  moodTags: string[];
  isDemo: boolean;
  source: SourceKind;
}

export type SourceKind =
  | "seoul_city"
  | "kto"
  | "kakao"
  | "weather"
  | "community"
  | "editorial";

export interface ProviderStatus {
  id: string;
  name: string;
  configured: boolean;
  status: "connected" | "missing_credentials" | "error";
  lastSuccessfulSync: string | null;
}

export type DiscoverItem =
  | ({ kind: "place" } & Place)
  | ({ kind: "event" } & SeoulEvent);

export interface VibePlanInput {
  who: "solo" | "date" | "friends" | "family";
  mood: "chill" | "food" | "art" | "explore" | "active" | "romantic" | "nightlife" | "surprise";
  durationMinutes: number;
  budgetMax: number | null; // null = no preference
  crowdPreference: "no_preference" | "prefer_quieter" | "avoid_crowds";
  travelRadius: "walking" | "15min" | "30min" | "anywhere";
  neighborhoodId: string;
}

export interface VibePlanStop {
  item: DiscoverItem;
  arriveAt: string; // ISO
  estimatedCost: number;
  travelMinutesFromPrev: number;
}

export interface VibePlan {
  stops: VibePlanStop[];
  totalCost: number;
  totalWalkKm: number;
  totalMinutes: number;
}
