import {
  pgTable,
  text,
  timestamp,
  doublePrecision,
  boolean,
  integer,
  jsonb,
  uuid,
  varchar,
  pgEnum,
} from "drizzle-orm/pg-core";

// ---------- Enums ----------
export const crowdLevelEnum = pgEnum("crowd_level", [
  "relaxed",
  "moderate",
  "busy",
  "very_busy",
  "unknown",
]);

export const indoorOutdoorEnum = pgEnum("indoor_outdoor", [
  "indoor",
  "outdoor",
  "both",
]);

export const sourceKindEnum = pgEnum("source_kind", [
  "seoul_city",
  "kto",
  "kakao",
  "weather",
  "community",
  "editorial",
]);

export const syncStatusEnum = pgEnum("sync_status", [
  "pending",
  "running",
  "success",
  "error",
]);

// ---------- Core reference tables ----------
export const dataSources = pgTable("data_sources", {
  id: uuid("id").defaultRandom().primaryKey(),
  kind: sourceKindEnum("kind").notNull(),
  name: text("name").notNull(),
  isDemo: boolean("is_demo").notNull().default(true),
  baseUrl: text("base_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const neighborhoods = pgTable("neighborhoods", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  nameKo: text("name_ko").notNull(),
  nameEn: text("name_en").notNull(),
  personalityKo: text("personality_ko"),
  personalityEn: text("personality_en"),
  descriptionKo: text("description_ko"),
  descriptionEn: text("description_en"),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  heroImageUrl: text("hero_image_url"),
});

export const hotspots = pgTable("hotspots", {
  id: uuid("id").defaultRandom().primaryKey(),
  neighborhoodId: uuid("neighborhood_id").references(() => neighborhoods.id),
  externalAreaCode: varchar("external_area_code", { length: 64 }),
  name: text("name").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
});

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  labelKo: text("label_ko").notNull(),
  labelEn: text("label_en").notNull(),
  icon: text("icon"),
});

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  labelKo: text("label_ko").notNull(),
  labelEn: text("label_en").notNull(),
});

// ---------- Places & Events ----------
export const places = pgTable("places", {
  id: uuid("id").defaultRandom().primaryKey(),
  externalId: text("external_id"),
  sourceId: uuid("source_id").references(() => dataSources.id),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  nameKo: text("name_ko").notNull(),
  nameEn: text("name_en").notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  neighborhoodId: uuid("neighborhood_id").references(() => neighborhoods.id),
  address: text("address"),
  phone: text("phone"),
  officialUrl: text("official_url"),
  kakaoPlaceUrl: text("kakao_place_url"),
  openingHours: jsonb("opening_hours").$type<Record<string, string>>(),
  priceBand: varchar("price_band", { length: 16 }), // free | $ | $$ | $$$
  descriptionKo: text("description_ko"),
  descriptionEn: text("description_en"),
  imageUrl: text("image_url"),
  indoorOutdoor: indoorOutdoorEnum("indoor_outdoor").default("both"),
  goodFor: jsonb("good_for").$type<string[]>().default([]),
  isDemo: boolean("is_demo").notNull().default(true),
  lastSyncedAt: timestamp("last_synced_at"),
});

export const events = pgTable("events", {
  id: uuid("id").defaultRandom().primaryKey(),
  externalId: text("external_id"),
  sourceId: uuid("source_id").references(() => dataSources.id),
  slug: varchar("slug", { length: 128 }).notNull().unique(),
  titleKo: text("title_ko").notNull(),
  titleEn: text("title_en").notNull(),
  descriptionKo: text("description_ko"),
  descriptionEn: text("description_en"),
  category: varchar("category", { length: 64 }).notNull(),
  venue: text("venue"),
  address: text("address"),
  neighborhoodId: uuid("neighborhood_id").references(() => neighborhoods.id),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
  priceMin: integer("price_min").default(0),
  priceMax: integer("price_max").default(0),
  isFree: boolean("is_free").notNull().default(false),
  indoorOutdoor: indoorOutdoorEnum("indoor_outdoor").default("indoor"),
  officialUrl: text("official_url"),
  imageUrl: text("image_url"),
  goodFor: jsonb("good_for").$type<string[]>().default([]),
  moodTags: jsonb("mood_tags").$type<string[]>().default([]),
  isDemo: boolean("is_demo").notNull().default(true),
  lastSyncedAt: timestamp("last_synced_at"),
});

export const eventOccurrences = pgTable("event_occurrences", {
  id: uuid("id").defaultRandom().primaryKey(),
  eventId: uuid("event_id")
    .references(() => events.id)
    .notNull(),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
});

// ---------- Live status ----------
export const liveStatus = pgTable("live_status", {
  id: uuid("id").defaultRandom().primaryKey(),
  placeId: uuid("place_id").references(() => places.id),
  eventId: uuid("event_id").references(() => events.id),
  isOpenNow: boolean("is_open_now"),
  closesInMinutes: integer("closes_in_minutes"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const crowdSnapshots = pgTable("crowd_snapshots", {
  id: uuid("id").defaultRandom().primaryKey(),
  hotspotId: uuid("hotspot_id")
    .references(() => hotspots.id)
    .notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  level: crowdLevelEnum("level").notNull(),
  estimatedMin: integer("estimated_min"),
  estimatedMax: integer("estimated_max"),
  message: text("message"),
  trend: varchar("trend", { length: 8 }), // up | down | flat
  forecast: jsonb("forecast").$type<{ hour: number; level: string }[]>(),
  isDemo: boolean("is_demo").notNull().default(true),
});

export const weatherSnapshots = pgTable("weather_snapshots", {
  id: uuid("id").defaultRandom().primaryKey(),
  neighborhoodId: uuid("neighborhood_id").references(() => neighborhoods.id),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  tempC: doublePrecision("temp_c").notNull(),
  condition: varchar("condition", { length: 32 }).notNull(), // clear|cloudy|rain|snow
  precipitationChance: integer("precipitation_chance"),
  precipitationNoteKo: text("precipitation_note_ko"),
  precipitationNoteEn: text("precipitation_note_en"),
  isDemo: boolean("is_demo").notNull().default(true),
});

// ---------- Users & personalization ----------
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").unique(),
  displayName: text("display_name"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const userPreferences = pgTable("user_preferences", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  anonId: text("anon_id"), // for guest/local personalization
  preferredNeighborhoodId: uuid("preferred_neighborhood_id").references(
    () => neighborhoods.id
  ),
  moodWeights: jsonb("mood_weights").$type<Record<string, number>>().default(
    {}
  ),
  crowdPreference: varchar("crowd_preference", { length: 16 }).default(
    "no_preference"
  ),
  language: varchar("language", { length: 8 }).default("ko"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const savedItems = pgTable("saved_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  anonId: text("anon_id"),
  itemType: varchar("item_type", { length: 16 }).notNull(), // place|event|plan|neighborhood
  itemId: uuid("item_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ---------- Vibe Planner ----------
export const vibePlans = pgTable("vibe_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  anonId: text("anon_id"),
  who: varchar("who", { length: 16 }),
  mood: varchar("mood", { length: 32 }),
  durationMinutes: integer("duration_minutes"),
  budgetMax: integer("budget_max"),
  crowdPreference: varchar("crowd_preference", { length: 16 }),
  travelRadius: varchar("travel_radius", { length: 16 }),
  totalCost: integer("total_cost"),
  totalWalkKm: doublePrecision("total_walk_km"),
  totalMinutes: integer("total_minutes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vibePlanStops = pgTable("vibe_plan_stops", {
  id: uuid("id").defaultRandom().primaryKey(),
  planId: uuid("plan_id")
    .references(() => vibePlans.id)
    .notNull(),
  order: integer("order").notNull(),
  placeId: uuid("place_id").references(() => places.id),
  eventId: uuid("event_id").references(() => events.id),
  arriveAt: timestamp("arrive_at"),
  estimatedCost: integer("estimated_cost").default(0),
  travelMinutesFromPrev: integer("travel_minutes_from_prev").default(0),
});

// ---------- Interactions / trending ----------
export const interactions = pgTable("interactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  anonId: text("anon_id"),
  itemType: varchar("item_type", { length: 16 }).notNull(),
  itemId: uuid("item_id").notNull(),
  action: varchar("action", { length: 16 }).notNull(), // view|save|share|plan_start
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isDemo: boolean("is_demo").notNull().default(true),
});

// ---------- Sync engine ----------
export const syncJobs = pgTable("sync_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  sourceId: uuid("source_id").references(() => dataSources.id),
  jobType: varchar("job_type", { length: 32 }).notNull(),
  status: syncStatusEnum("status").notNull().default("pending"),
  startedAt: timestamp("started_at"),
  finishedAt: timestamp("finished_at"),
  error: text("error"),
  recordsProcessed: integer("records_processed").default(0),
});
