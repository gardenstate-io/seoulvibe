"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "seoulvibe.saved.v1";

export interface SavedRecord {
  id: string;
  type: "place" | "event" | "plan" | "neighborhood";
  savedAt: string;
}

// useSyncExternalStore requires getSnapshot to return a *stable* reference
// when the underlying data hasn't changed — otherwise React treats every
// render as a fresh update and loops. We cache the parsed array and only
// re-parse when the raw localStorage string actually changes.
let cachedRaw: string | null = null;
let cachedRecords: SavedRecord[] = [];

function readRaw(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getSnapshot(): SavedRecord[] {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedRecords = JSON.parse(raw);
    } catch {
      cachedRecords = [];
    }
  }
  return cachedRecords;
}

function getServerSnapshot(): SavedRecord[] {
  return [];
}

function write(records: SavedRecord[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(records));
    window.dispatchEvent(new Event("seoulvibe-saved-change"));
  } catch {
    /* private mode / quota — ignore, guest saves are best-effort */
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("seoulvibe-saved-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("seoulvibe-saved-change", callback);
  };
}

export function useSaved() {
  const records = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isSaved = useCallback((id: string) => records.some((r) => r.id === id), [records]);

  const toggle = useCallback((id: string, type: SavedRecord["type"]) => {
    const current = getSnapshot();
    const next = current.some((r) => r.id === id)
      ? current.filter((r) => r.id !== id)
      : [...current, { id, type, savedAt: new Date().toISOString() }];
    write(next);
  }, []);

  return { records, isSaved, toggle };
}
