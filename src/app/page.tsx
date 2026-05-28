// ==========================================
// Main App Page - Mobile-First Rotation Calendar
// ==========================================

'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTheme } from 'next-themes';
import { useAppStore } from '@/store/use-store';
import { CalendarGrid } from '@/components/calendar/calendar-grid';
import { CalendarLegend } from '@/components/calendar/legend';
import { DayEditSheet } from '@/components/day-edit/day-edit-sheet';
import { CountersPanel } from '@/components/counters/counters-panel';
import { SettingsPanel } from '@/components/settings/settings-panel';
import type { ComputedDay, TeamId } from '@/lib/types';

type TabId = 'calendar' | 'counters' | 'settings';

const tabs: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: 'calendar',
    label: 'Calendrier',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
        <line x1="16" x2="16" y1="2" y2="6" />
        <line x1="8" x2="8" y1="2" y2="6" />
        <line x1="3" x2="21" y1="10" y2="10" />
      </svg>
    ),
  },
  {
    id: 'counters',
    label: 'Compteurs',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        <rect width="20" height="14" x="2" y="6" rx="2" />
      </svg>
    ),
  },
  {
    id: 'settings',
    label: 'Réglages',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

function MonthSummary({ days }: { days: ComputedDay[] }) {
  const summary = useMemo(() => {
    const counts = { M: 0, A: 0, N: 0, R: 0, leaves: 0, yellowCells: 0 };
    for (const d of days) {
      if (d.leaveType) {
        counts.leaves++;
      } else {
        counts[d.shift]++;
      }
      if (d.isYellowCell) counts.yellowCells++;
    }
    return counts;
  }, [days]);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-4 gap-2 text-center">
        <div className="p-1.5 rounded bg-orange-100 dark:bg-orange-900/30">
          <div className="text-lg font-bold text-orange-700 dark:text-orange-400">{summary.M}</div>
          <div className="text-[10px] text-orange-600 dark:text-orange-400">Matin</div>
        </div>
        <div className="p-1.5 rounded bg-sky-100 dark:bg-sky-900/30">
          <div className="text-lg font-bold text-sky-700 dark:text-sky-400">{summary.A}</div>
          <div className="text-[10px] text-sky-600 dark:text-sky-400">Aprèm</div>
        </div>
        <div className="p-1.5 rounded bg-indigo-100 dark:bg-indigo-900/30">
          <div className="text-lg font-bold text-indigo-700 dark:text-indigo-400">{summary.N}</div>
          <div className="text-[10px] text-indigo-600 dark:text-indigo-400">Nuit</div>
        </div>
        <div className="p-1.5 rounded bg-gray-100 dark:bg-gray-800">
          <div className="text-lg font-bold text-gray-600 dark:text-gray-400">{summary.R}</div>
          <div className="text-[10px] text-gray-500 dark:text-gray-400">Repos</div>
        </div>
      </div>
      {(summary.leaves > 0 || summary.yellowCells > 0) && (
        <div className="flex justify-center gap-4 text-xs text-muted-foreground">
          {summary.leaves > 0 && <span>{summary.leaves} jour(s) en congé</span>}
          {summary.yellowCells > 0 && <span className="text-yellow-600 dark:text-yellow-400">{summary.yellowCells} case(s) jaune(s)</span>}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const {
    isLoading,
    isInitialized,
    initialize,
    currentMonth,
    currentYear,
    setMonth,
    setYear,
    settings,
    getComputedDays,
  } = useAppStore();

  const { resolvedTheme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<TabId>('calendar');
  const [editingDay, setEditingDay] = useState<ComputedDay | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [isInitialized, initialize]);

  const handleDayTap = useCallback((day: ComputedDay) => {
    setEditingDay(day);
    setSheetOpen(true);
  }, []);

  const handlePrevMonth = useCallback(() => {
    if (currentMonth === 0) {
      setMonth(11);
      setYear(currentYear - 1);
    } else {
      setMonth(currentMonth - 1);
    }
  }, [currentMonth, currentYear, setMonth, setYear]);

  const handleNextMonth = useCallback(() => {
    if (currentMonth === 11) {
      setMonth(0);
      setYear(currentYear + 1);
    } else {
      setMonth(currentMonth + 1);
    }
  }, [currentMonth, currentYear, setMonth, setYear]);

  // Swipe support
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) handleNextMonth();
    if (isRightSwipe) handlePrevMonth();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  const computedDays = getComputedDays();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b px-4 py-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold tracking-tight">Rotation 2-2-3</h1>
          </div>

          {/* Team Selector */}
          <div className="flex items-center gap-1.5">
            {(['A', 'B', 'C', 'D'] as TeamId[]).map((t) => (
              <button
                key={t}
                onClick={() => useAppStore.getState().setSelectedTeam(t)}
                className={`w-8 h-8 rounded-full text-xs font-bold transition-all active:scale-95 ${
                  settings.selectedTeam === t
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-muted text-muted-foreground hover:bg-muted/80'
                }`}
              >
                {t}
              </button>
            ))}

            {/* Dark mode toggle */}
            <button
              onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
              className="ml-1 p-1.5 rounded-lg hover:bg-muted transition-colors"
              aria-label="Changer le thème"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-3 py-3 pb-20">
        {activeTab === 'calendar' && (
          <div
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            <CalendarGrid
              days={computedDays}
              currentYear={currentYear}
              currentMonth={currentMonth}
              selectedTeam={settings.selectedTeam}
              onDayTap={handleDayTap}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
            />
            <CalendarLegend />

            {/* Monthly Summary */}
            <div className="mt-4 p-3 bg-muted/50 rounded-lg">
              <h3 className="text-sm font-semibold mb-2">Résumé du mois</h3>
              <MonthSummary days={computedDays} />
            </div>
          </div>
        )}

        {activeTab === 'counters' && (
          <CountersPanel currentMonth={currentMonth} currentYear={currentYear} />
        )}

        {activeTab === 'settings' && (
          <SettingsPanel />
        )}
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-t">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto pb-[env(safe-area-inset-bottom)]">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full transition-colors active:scale-95 ${
                activeTab === tab.id
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Day Edit Sheet */}
      <DayEditSheet
        day={editingDay}
        open={sheetOpen}
        onClose={() => {
          setSheetOpen(false);
          setEditingDay(null);
        }}
      />
    </div>
  );
}
