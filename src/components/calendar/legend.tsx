// ==========================================
// Calendar Legend Component
// ==========================================

'use client';

import React from 'react';

const legendItems = [
  { label: 'Matin', colorClass: 'bg-orange-400' },
  { label: 'Aprèm', colorClass: 'bg-sky-400' },
  { label: 'Nuit', colorClass: 'bg-indigo-600' },
  { label: 'Repos', colorClass: 'bg-gray-200 dark:bg-gray-700' },
  { label: 'Case jaune', colorClass: 'bg-yellow-400' },
  { label: 'CP1', colorClass: 'bg-emerald-500' },
  { label: 'CP2', colorClass: 'bg-teal-500' },
  { label: 'CCT', colorClass: 'bg-purple-500' },
  { label: 'CHS', colorClass: 'bg-amber-600' },
];

export function CalendarLegend() {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1.5 px-1 mt-3">
      {legendItems.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span className={`w-3 h-3 rounded-sm ${item.colorClass}`} />
          <span className="text-[11px] text-muted-foreground font-medium">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
