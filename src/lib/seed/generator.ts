// Deterministic demo-content generator.
// Produces realistic-but-fictional places & events across all seeded
// neighborhoods. Everything here is isDemo: true and must never be
// presented as real business/event data — see DATA SOURCE badges in the UI.

import { NEIGHBORHOODS } from "./neighborhoods";
import { Place, SeoulEvent, PriceBand } from "../types";

// simple seeded PRNG so the "random" catalogue is stable across builds
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20260921);
const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];
const between = (min: number, max: number) => min + rand() * (max - min);

const CATEGORY_TEMPLATES: {
  category: string;
  nameKo: string[];
  nameEn: string[];
  priceBand: PriceBand;
  indoorOutdoor: "indoor" | "outdoor" | "both";
  moodTags: string[];
  descriptionEn: string;
  descriptionKo: string;
  openLate: boolean;
}[] = [
  {
    category: "coffee",
    nameKo: ["로스터리", "커피 하우스", "브루잉랩", "다방"],
    nameEn: ["Roastery", "Coffee House", "Brew Lab", "Daybreak Café"],
    priceBand: "$",
    indoorOutdoor: "indoor",
    moodTags: ["chill", "solo", "date"],
    descriptionEn: "A quiet third-wave café with single-origin pour-overs and a slow-morning feel.",
    descriptionKo: "싱글 오리진 원두를 내려주는 조용한 스페셜티 카페.",
    openLate: false,
  },
  {
    category: "gallery",
    nameKo: ["아트 스페이스", "갤러리", "전시실"],
    nameEn: ["Art Space", "Gallery", "Project Room"],
    priceBand: "free",
    indoorOutdoor: "indoor",
    moodTags: ["art", "solo", "date"],
    descriptionEn: "A small contemporary gallery rotating local and international shows monthly.",
    descriptionKo: "매달 국내외 작가의 전시를 선보이는 소규모 컨템포러리 갤러리.",
    openLate: false,
  },
  {
    category: "bar",
    nameKo: ["바", "펍", "칵테일 라운지"],
    nameEn: ["Bar", "Tap House", "Cocktail Lounge"],
    priceBand: "$$",
    indoorOutdoor: "indoor",
    moodTags: ["nightlife", "date", "friends"],
    descriptionEn: "Low-lit, record-heavy bar pouring inventive cocktails until late.",
    descriptionKo: "레코드 음악이 흐르는 어두운 조명의 칵테일 바.",
    openLate: true,
  },
  {
    category: "restaurant",
    nameKo: ["식당", "다이닝", "국수집", "포차"],
    nameEn: ["Table", "Kitchen", "Noodle House", "Pocha"],
    priceBand: "$$",
    indoorOutdoor: "indoor",
    moodTags: ["food", "date", "friends"],
    descriptionEn: "Neighborhood favorite for modern Korean plates in a warm, unfussy room.",
    descriptionKo: "정겨운 분위기에서 즐기는 모던 한식 맛집.",
    openLate: false,
  },
  {
    category: "market",
    nameKo: ["시장", "야시장", "플리마켓"],
    nameEn: ["Market", "Night Market", "Flea Market"],
    priceBand: "free",
    indoorOutdoor: "outdoor",
    moodTags: ["explore", "food", "hidden"],
    descriptionEn: "Stalls of street food, secondhand finds, and local makers.",
    descriptionKo: "길거리 음식과 로컬 셀러들이 모이는 시장.",
    openLate: false,
  },
  {
    category: "bookstore",
    nameKo: ["독립서점", "책방"],
    nameEn: ["Independent Bookstore", "Reading Room"],
    priceBand: "free",
    indoorOutdoor: "indoor",
    moodTags: ["chill", "solo", "hidden"],
    descriptionEn: "Curated independent bookstore with a reading nook and zine corner.",
    descriptionKo: "큐레이션이 돋보이는 독립서점이자 조용한 독서 공간.",
    openLate: false,
  },
  {
    category: "park",
    nameKo: ["공원", "산책로"],
    nameEn: ["Park", "Riverside Walk"],
    priceBand: "free",
    indoorOutdoor: "outdoor",
    moodTags: ["chill", "explore", "free"],
    descriptionEn: "Open green space, good for an unhurried walk any time of day.",
    descriptionKo: "언제 걸어도 좋은 여유로운 산책 공간.",
    openLate: false,
  },
  {
    category: "dessert",
    nameKo: ["디저트카페", "베이커리"],
    nameEn: ["Dessert Bar", "Bakery"],
    priceBand: "$",
    indoorOutdoor: "indoor",
    moodTags: ["chill", "date", "food"],
    descriptionEn: "Small-batch pastries and a photogenic corner table.",
    descriptionKo: "소량 생산 디저트와 감성 좋은 창가 자리.",
    openLate: false,
  },
];

const NAME_ADJ_KO = ["작은", "숨은", "옛", "새로운", "조용한", "하얀", "검은"];
const NAME_ADJ_EN = ["Little", "Hidden", "Old", "New", "Quiet", "White", "Black"];

function slugify(...parts: string[]) {
  return parts
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function generatePlaces(): Place[] {
  const places: Place[] = [];
  let counter = 0;
  for (const n of NEIGHBORHOODS) {
    // ~4-5 places per neighborhood => 50+
    const count = 4 + Math.floor(rand() * 2);
    for (let i = 0; i < count; i++) {
      const tpl = pick(CATEGORY_TEMPLATES);
      const adjIdx = Math.floor(rand() * NAME_ADJ_KO.length);
      const nameKo = `${n.nameKo} ${NAME_ADJ_KO[adjIdx]} ${pick(tpl.nameKo)}`;
      const nameEn = `${NAME_ADJ_EN[adjIdx]} ${n.nameEn} ${pick(tpl.nameEn)}`;
      counter++;
      const slug = slugify("place", n.slug, tpl.category, String(counter));
      places.push({
        id: `p-${slug}`,
        slug,
        nameKo,
        nameEn,
        category: tpl.category,
        latitude: n.latitude + between(-0.006, 0.006),
        longitude: n.longitude + between(-0.006, 0.006),
        neighborhoodId: n.id,
        address: `${n.nameKo} · ${Math.floor(between(1, 90))}-gil ${Math.floor(between(1, 40))}`,
        officialUrl: undefined,
        priceBand: tpl.priceBand,
        descriptionKo: tpl.descriptionKo,
        descriptionEn: tpl.descriptionEn,
        imageUrl: `/images/places/${tpl.category}.jpg`,
        indoorOutdoor: tpl.indoorOutdoor,
        goodFor:
          tpl.category === "bar"
            ? ["date", "friends"]
            : tpl.category === "park" || tpl.category === "market"
            ? ["solo", "friends", "family"]
            : ["solo", "date"],
        moodTags: tpl.moodTags,
        openingHours: tpl.openLate
          ? { open: "18:00", close: "02:00" }
          : { open: "10:00", close: "21:00" },
        isOpenLate: tpl.openLate,
        isDemo: true,
        source: "community",
      });
    }
  }
  return places;
}

const EVENT_TEMPLATES: {
  category: string;
  titleKo: string;
  titleEn: string;
  moodTags: string[];
  isFree: boolean;
  priceMin: number;
  priceMax: number;
  indoorOutdoor: "indoor" | "outdoor" | "both";
  durationHours: number;
}[] = [
  {
    category: "exhibition",
    titleKo: "소규모 컨템포러리 전시",
    titleEn: "Small Contemporary Exhibition",
    moodTags: ["art", "chill", "solo"],
    isFree: false,
    priceMin: 6000,
    priceMax: 12000,
    indoorOutdoor: "indoor",
    durationHours: 8,
  },
  {
    category: "popup",
    titleKo: "브랜드 팝업 스토어",
    titleEn: "Brand Pop-up Store",
    moodTags: ["explore", "food"],
    isFree: true,
    priceMin: 0,
    priceMax: 0,
    indoorOutdoor: "indoor",
    durationHours: 6,
  },
  {
    category: "music",
    titleKo: "라이브 공연",
    titleEn: "Live Music Night",
    moodTags: ["music", "nightlife", "friends"],
    isFree: false,
    priceMin: 15000,
    priceMax: 30000,
    indoorOutdoor: "indoor",
    durationHours: 3,
  },
  {
    category: "market",
    titleKo: "위켄드 마켓",
    titleEn: "Weekend Market",
    moodTags: ["explore", "food", "free"],
    isFree: true,
    priceMin: 0,
    priceMax: 0,
    indoorOutdoor: "outdoor",
    durationHours: 5,
  },
  {
    category: "film",
    titleKo: "독립영화 상영회",
    titleEn: "Indie Film Screening",
    moodTags: ["chill", "solo", "date"],
    isFree: false,
    priceMin: 8000,
    priceMax: 8000,
    indoorOutdoor: "indoor",
    durationHours: 2,
  },
  {
    category: "workshop",
    titleKo: "원데이 클래스",
    titleEn: "One-Day Craft Workshop",
    moodTags: ["chill", "art", "date"],
    isFree: false,
    priceMin: 25000,
    priceMax: 45000,
    indoorOutdoor: "indoor",
    durationHours: 2,
  },
];

export function generateEvents(referenceNow: Date): SeoulEvent[] {
  const events: SeoulEvent[] = [];
  let counter = 0;
  for (const n of NEIGHBORHOODS) {
    const count = 2 + (counter % 2); // ~2-3 per neighborhood => 30+
    for (let i = 0; i < count; i++) {
      const tpl = pick(EVENT_TEMPLATES);
      counter++;
      const slug = slugify("event", n.slug, tpl.category, String(counter));
      const startOffsetHours = between(-6, 48);
      const startAt = new Date(
        referenceNow.getTime() + startOffsetHours * 3600 * 1000
      );
      const endAt = new Date(
        startAt.getTime() + tpl.durationHours * 3600 * 1000
      );
      events.push({
        id: `e-${slug}`,
        slug,
        titleKo: `${n.nameKo} ${tpl.titleKo}`,
        titleEn: `${n.nameEn} ${tpl.titleEn}`,
        descriptionKo: `${n.nameKo}에서 열리는 ${tpl.titleKo}. 데모 데이터입니다.`,
        descriptionEn: `A ${tpl.titleEn.toLowerCase()} happening in ${n.nameEn}. Demo content for development.`,
        category: tpl.category,
        venue: `${n.nameEn} Venue ${counter}`,
        address: `${n.nameKo} · ${Math.floor(between(1, 90))}-gil`,
        neighborhoodId: n.id,
        latitude: n.latitude + between(-0.005, 0.005),
        longitude: n.longitude + between(-0.005, 0.005),
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
        priceMin: tpl.isFree ? 0 : tpl.priceMin,
        priceMax: tpl.isFree ? 0 : tpl.priceMax,
        isFree: tpl.isFree,
        indoorOutdoor: tpl.indoorOutdoor,
        officialUrl: undefined,
        imageUrl: `/images/events/${tpl.category}.jpg`,
        goodFor: ["solo", "date", "friends"],
        moodTags: tpl.moodTags,
        isDemo: true,
        source: "kto",
      });
    }
  }
  return events;
}
