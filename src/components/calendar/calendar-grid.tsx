// ==========================================
// Calendar Grid Component
// ==========================================

'use client';

import React from 'react';
import type { ComputedDay, ShiftType, TeamId } from '@/lib/types';
import { getShiftColor, getShiftShortLabel, getDayNameShort, getMonthName } from '@/lib/rotation';
import { cn } from '@/lib/utils';

interface CalendarGridProps {
  days: ComputedDay[];
  currentYear: number;
  currentMonth: number;
  selectedTeam: TeamId;
  onDayTap: (day: ComputedDay) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
}

export function CalendarGrid({
  days,
  currentYear,
  currentMonth,
  selectedTeam,
  onDayTap,
  onPrevMonth,
  onNextMonth,
}: CalendarGridProps) {
  // Day headers
  const dayHeaders = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  // Arrange days into weeks (Monday-start)
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  // Convert Sunday=0 to Monday-start: Mon=0, Tue=1, ..., Sun=6
  const offset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const weeks: (ComputedDay | null)[][] = [];
  let currentWeek: (ComputedDay | null)[] = Array(offset).fill(null);

  for (const day of days) {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <div className="w-full">
      {/* Month Navigation */}
      <div className="flex items-center justify-between mb-3 px-1">
        <button
          onClick={onPrevMonth}
          className="p-2 rounded-lg hover:bg-muted active:bg-muted/80 transition-colors"
          aria-label="Mois précédent"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="text-center">
          <h2 className="text-lg font-bold">
            {getMonthName(currentMonth)} {currentYear}
          </h2>
          <span className="text-xs text-muted-foreground font-medium">
            Équipe {selectedTeam}
          </span>
        </div>

        <button
          onClick={onNextMonth}
          className="p-2 rounded-lg hover:bg-muted active:bg-muted/80 transition-colors"
          aria-label="Mois suivant"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {dayHeaders.map((h) => (
          <div key={h} className="text-center text-xs font-semibold text-muted-foreground py-1">
            {h}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <div className="grid grid-cols-7 gap-1">
        {weeks.map((week, wi) =>
          week.map((day, di) => {
            if (!day) {
              return <div key={`empty-${wi}-${di}`} className="aspect-square" />;
            }

            const isToday = day.date === todayStr;
            const isWeekend = day.dayOfWeek === 0 || day.dayOfWeek === 6;
            const colorClass = getShiftColor(day.shift, day.isYellowCell, day.leaveType);

            return (
              <button
                key={day.date}
                onClick={() => onDayTap(day)}
                className={cn(
                  'aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all active:scale-95',
                  colorClass,
                  isToday && 'ring-2 ring-offset-1 ring-primary',
                  isWeekend && !day.leaveType && day.shift === 'R' && 'opacity-70',
                )}
                aria-label={`${day.date} - ${day.shift}${day.leaveType ? ` - ${day.leaveType}` : ''}${day.isYellowCell ? ' - Case jaune' : ''}`}
              >
                <span className="text-xs font-bold leading-none">
                  {parseInt(day.date.split('-')[2])}
                </span>
                <span className={cn(
                  "text-[10px] font-semibold leading-tight mt-0.5",
                  day.shift === 'R' && !day.leaveType && 'text-muted-foreground',
                )}>
                  {day.leaveType || day.shift}
                </span>
                {day.isYellowCell && (
                  <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-yellow-300 rounded-full border border-yellow-600" />
                )}
                {day.note && (
                  <span className="absolute bottom-0.5 right-0.5 w-1.5 h-1.5 bg-blue-400 rounded-full" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
