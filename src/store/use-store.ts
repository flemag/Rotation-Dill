// ==========================================
// Zustand Store - backed by IndexedDB
// ==========================================

'use client';

import { create } from 'zustand';
import type { AppSettings, DayEntry, Counters, TeamId, ComputedDay } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import * as db from '@/lib/indexeddb';
import { computeMonth, calculateCHSForMonth, calculateCCTForMonth } from '@/lib/rotation';

interface AppState {
  // Data
  settings: AppSettings;
  dayEntries: Record<string, DayEntry>;
  counters: Counters;

  // UI State
  currentMonth: number; // 0-11
  currentYear: number;
  isLoading: boolean;
  isInitialized: boolean;

  // Actions
  initialize: () => Promise<void>;
  setMonth: (month: number) => void;
  setYear: (year: number) => void;
  setSelectedTeam: (teamId: TeamId) => Promise<void>;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  saveDayEntry: (entry: DayEntry) => Promise<void>;
  removeDayEntry: (date: string) => Promise<void>;
  updateCounters: (partial: Partial<Counters>) => Promise<void>;
  recalcCounters: () => Promise<void>;

  // Computed
  getComputedDays: () => ComputedDay[];
  getMonthCHS: () => { chsHours: number; paidHours: number };
  getMonthCCT: () => number;
}

export const useAppStore = create<AppState>((set, get) => ({
  settings: { ...DEFAULT_SETTINGS },
  dayEntries: {},
  counters: {
    teamId: 'A',
    cp1Balance: 0,
    cp1Acquired: 0,
    cp1Used: 0,
    cp2Balance: 0,
    cp2Acquired: 0,
    cp2Used: 0,
    chsHours: 0,
    cctMinutes: 0,
  },
  currentMonth: new Date().getMonth(),
  currentYear: new Date().getFullYear(),
  isLoading: true,
  isInitialized: false,

  initialize: async () => {
    try {
      const savedSettings = await db.getSettings();
      const settings = savedSettings || { ...DEFAULT_SETTINGS };

      const allEntries = await db.getAllDayEntries();
      const dayEntries: Record<string, DayEntry> = {};
      for (const entry of allEntries) {
        dayEntries[entry.date] = entry;
      }

      const savedCounters = await db.getCounters(settings.selectedTeam);
      const counters = savedCounters || {
        teamId: settings.selectedTeam,
        cp1Balance: 0,
        cp1Acquired: 0,
        cp1Used: 0,
        cp2Balance: 0,
        cp2Acquired: 0,
        cp2Used: 0,
        chsHours: 0,
        cctMinutes: 0,
      };

      set({
        settings,
        dayEntries,
        counters,
        isLoading: false,
        isInitialized: true,
      });
    } catch (error) {
      console.error('Failed to initialize:', error);
      set({ isLoading: false, isInitialized: true });
    }
  },

  setMonth: (month: number) => set({ currentMonth: month }),
  setYear: (year: number) => set({ currentYear: year }),

  setSelectedTeam: async (teamId: TeamId) => {
    const { settings } = get();
    const newSettings = { ...settings, selectedTeam: teamId };
    await db.saveSettings(newSettings);

    const savedCounters = await db.getCounters(teamId);
    const counters = savedCounters || {
      teamId,
      cp1Balance: 0,
      cp1Acquired: 0,
      cp1Used: 0,
      cp2Balance: 0,
      cp2Acquired: 0,
      cp2Used: 0,
      chsHours: 0,
      cctMinutes: 0,
    };

    set({ settings: newSettings, counters });
  },

  updateSettings: async (partial: Partial<AppSettings>) => {
    const { settings } = get();
    const newSettings = { ...settings, ...partial };
    await db.saveSettings(newSettings);
    set({ settings: newSettings });
  },

  saveDayEntry: async (entry: DayEntry) => {
    await db.saveDayEntry(entry);
    const { dayEntries } = get();
    set({
      dayEntries: { ...dayEntries, [entry.date]: entry },
    });
  },

  removeDayEntry: async (date: string) => {
    await db.deleteDayEntry(date);
    const { dayEntries } = get();
    const newEntries = { ...dayEntries };
    delete newEntries[date];
    set({ dayEntries: newEntries });
  },

  updateCounters: async (partial: Partial<Counters>) => {
    const { counters, settings } = get();
    const newCounters = { ...counters, ...partial };
    await db.saveCounters(newCounters);
    set({ counters: newCounters });
  },

  recalcCounters: async () => {
    const { settings, dayEntries, counters } = get();
    const { currentYear } = get();

    let cp1Used = 0;
    let cp2Used = 0;
    let chsTotal = 0;
    let cctTotal = 0;

    for (let month = 0; month < 12; month++) {
      const days = computeMonth(currentYear, month, settings, dayEntries);
      const chsResult = calculateCHSForMonth(days, settings);
      const cctResult = calculateCCTForMonth(days, settings.cctMinutesPerShift);
      chsTotal += chsResult.chsHours;
      cctTotal += cctResult;

      for (const day of days) {
        if (day.leaveType === 'CP1') cp1Used++;
        if (day.leaveType === 'CP2') cp2Used++;
      }
    }

    const cp1Acquired = settings.cp1AnnualRate;
    const cp2Acquired = settings.cp2AnnualRate;

    const newCounters: Counters = {
      ...counters,
      cp1Acquired,
      cp1Used,
      cp1Balance: cp1Acquired - cp1Used,
      cp2Acquired,
      cp2Used,
      cp2Balance: cp2Acquired - cp2Used,
      chsHours: chsTotal,
      cctMinutes: cctTotal,
    };

    await db.saveCounters(newCounters);
    set({ counters: newCounters });
  },

  getComputedDays: () => {
    const { settings, dayEntries, currentYear, currentMonth } = get();
    return computeMonth(currentYear, currentMonth, settings, dayEntries);
  },

  getMonthCHS: () => {
    const { settings, dayEntries, currentYear, currentMonth } = get();
    const days = computeMonth(currentYear, currentMonth, settings, dayEntries);
    return calculateCHSForMonth(days, settings);
  },

  getMonthCCT: () => {
    const { settings, dayEntries, currentYear, currentMonth } = get();
    const days = computeMonth(currentYear, currentMonth, settings, dayEntries);
    return calculateCCTForMonth(days, settings.cctMinutesPerShift);
  },
}));
