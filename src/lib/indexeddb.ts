// ==========================================
// IndexedDB - Persistent Local Storage
// ==========================================

import { openDB, type IDBPDatabase } from 'idb';
import type { DayEntry, AppSettings, Counters } from './types';

const DB_NAME = 'RotationCalendarDB';
const DB_VERSION = 1;

const STORES = {
  settings: 'settings',
  dayEntries: 'dayEntries',
  counters: 'counters',
} as const;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Settings store (single record)
        if (!db.objectStoreNames.contains(STORES.settings)) {
          db.createObjectStore(STORES.settings, { keyPath: 'id' });
        }

        // Day entries store (keyed by date)
        if (!db.objectStoreNames.contains(STORES.dayEntries)) {
          const store = db.createObjectStore(STORES.dayEntries, { keyPath: 'date' });
          store.createIndex('teamId', 'teamId');
        }

        // Counters store (single record per team)
        if (!db.objectStoreNames.contains(STORES.counters)) {
          const store = db.createObjectStore(STORES.counters, { keyPath: 'teamId' });
        }
      },
    });
  }
  return dbPromise;
}

// ---- Settings ----

export async function getSettings(): Promise<AppSettings | null> {
  const db = await getDB();
  const settings = await db.get(STORES.settings, 1);
  return settings || null;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await getDB();
  await db.put(STORES.settings, { ...settings, id: 1 });
}

// ---- Day Entries ----

export async function getDayEntry(date: string): Promise<DayEntry | null> {
  const db = await getDB();
  return (await db.get(STORES.dayEntries, date)) || null;
}

export async function getAllDayEntries(): Promise<DayEntry[]> {
  const db = await getDB();
  return await db.getAll(STORES.dayEntries);
}

export async function getDayEntriesByTeam(teamId: string): Promise<DayEntry[]> {
  const db = await getDB();
  return await db.getAllFromIndex(STORES.dayEntries, 'teamId', teamId);
}

export async function saveDayEntry(entry: DayEntry): Promise<void> {
  const db = await getDB();
  await db.put(STORES.dayEntries, entry);
}

export async function deleteDayEntry(date: string): Promise<void> {
  const db = await getDB();
  await db.delete(STORES.dayEntries, date);
}

// ---- Counters ----

export async function getCounters(teamId: string): Promise<Counters | null> {
  const db = await getDB();
  return (await db.get(STORES.counters, teamId)) || null;
}

export async function saveCounters(counters: Counters): Promise<void> {
  const db = await getDB();
  await db.put(STORES.counters, counters);
}

export async function getAllCounters(): Promise<Counters[]> {
  const db = await getDB();
  return await db.getAll(STORES.counters);
}
