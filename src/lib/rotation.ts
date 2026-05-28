// ==========================================
// Rotation Engine - 2-2-3 Shifted Rotation
// ==========================================

import type { ShiftType, TeamId, RotationCycle, AppSettings, ComputedDay, DayEntry } from './types';

/** Default rotation cycles: 2-2-3 shifted */
export const DEFAULT_ROTATION_CYCLES: RotationCycle[] = [
  { matin: 2, aprem: 2, nuit: 3, repos: 2 },  // Cycle 1: 3 Nuit
  { matin: 2, aprem: 3, nuit: 2, repos: 2 },  // Cycle 2: 3 Aprem
  { matin: 3, aprem: 2, nuit: 2, repos: 2 },  // Cycle 3: 3 Matin
  { matin: 2, aprem: 2, nuit: 2, repos: 3 },  // Cycle 4: 3 Repos
];

/** Default team offsets (in days) - staggered for 4-team coverage */
export const DEFAULT_TEAM_OFFSETS: Record<TeamId, number> = {
  A: 0,
  B: 9,
  C: 18,
  D: 27,
};

/** Total days in full rotation = 36 */
export const FULL_ROTATION_DAYS = 36;

/** Expand a cycle definition into an array of shift types */
export function expandCycle(cycle: RotationCycle): ShiftType[] {
  const shifts: ShiftType[] = [];
  for (let i = 0; i < cycle.matin; i++) shifts.push('M');
  for (let i = 0; i < cycle.aprem; i++) shifts.push('A');
  for (let i = 0; i < cycle.nuit; i++) shifts.push('N');
  for (let i = 0; i < cycle.repos; i++) shifts.push('R');
  return shifts;
}

/** Generate the full 36-day rotation pattern for a team */
export function generateFullRotation(cycles: RotationCycle[] = DEFAULT_ROTATION_CYCLES): ShiftType[] {
  return cycles.flatMap(expandCycle);
}

/** Calculate the shift for a given date, team, and settings */
export function getShiftForDate(
  date: Date,
  teamId: TeamId,
  settings: AppSettings
): ShiftType {
  const startDate = new Date(settings.rotationStartDate + 'T00:00:00');
  const offset = settings.teamOffsets[teamId];
  const fullRotation = generateFullRotation(settings.rotationCycles);
  const rotationLength = fullRotation.length;

  // Calculate days since rotation start
  const diffMs = date.getTime() - startDate.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Add team offset
  const dayInRotation = ((diffDays + offset) % rotationLength + rotationLength) % rotationLength;

  return fullRotation[dayInRotation];
}

/** Compute a full month of day data */
export function computeMonth(
  year: number,
  month: number, // 0-11
  settings: AppSettings,
  dayEntries: Record<string, DayEntry>
): ComputedDay[] {
  const days: ComputedDay[] = [];
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const dateStr = formatDate(date);
    const entry = dayEntries[dateStr];
    const baseShift = getShiftForDate(date, settings.selectedTeam, settings);

    days.push({
      date: dateStr,
      dayOfWeek: date.getDay(),
      shift: entry?.overrideShift || (entry?.leaveType ? 'R' : baseShift),
      isOverride: !!entry?.overrideShift,
      leaveType: entry?.leaveType,
      isYellowCell: entry?.isYellowCell || false,
      yellowCellChoice: entry?.yellowCellChoice,
      note: entry?.note,
      teamId: settings.selectedTeam,
    });
  }

  return days;
}

/** Format date as YYYY-MM-DD */
export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Get shift display label */
export function getShiftLabel(shift: ShiftType): string {
  const labels: Record<ShiftType, string> = {
    M: 'Matin',
    A: 'Aprèm',
    N: 'Nuit',
    R: 'Repos',
  };
  return labels[shift];
}

/** Get short shift label */
export function getShiftShortLabel(shift: ShiftType): string {
  return shift;
}

/** Get shift color class */
export function getShiftColor(shift: ShiftType, isYellowCell: boolean, leaveType?: string): string {
  if (leaveType) {
    switch (leaveType) {
      case 'CP1': return 'bg-emerald-500 text-white';
      case 'CP2': return 'bg-teal-500 text-white';
      case 'CCT': return 'bg-purple-500 text-white';
      case 'CHS': return 'bg-amber-600 text-white';
      default: return 'bg-gray-400 text-white';
    }
  }
  if (isYellowCell) return 'bg-yellow-400 text-gray-900';
  switch (shift) {
    case 'M': return 'bg-orange-400 text-white';
    case 'A': return 'bg-sky-400 text-white';
    case 'N': return 'bg-indigo-600 text-white';
    case 'R': return 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400';
  }
}

/** Get French day name short */
export function getDayNameShort(dayOfWeek: number): string {
  const names = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
  return names[dayOfWeek];
}

/** Get French month name */
export function getMonthName(month: number): string {
  const names = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];
  return names[month];
}

/** Calculate CP acquisition for a given date */
export function calculateCPAcquisition(
  currentBalance: number,
  annualRate: number,
  startMonth: number,
  currentMonth: number, // 0-11
  yearStartBalance: number
): { balance: number; acquired: number } {
  // CP are acquired progressively over the year
  // From the start month, accrue monthly
  const monthsElapsed = currentMonth >= (startMonth - 1)
    ? currentMonth - (startMonth - 1) + 1
    : 0;
  const monthlyRate = annualRate / 12;
  const acquired = Math.round(monthsElapsed * monthlyRate * 100) / 100;
  return {
    balance: yearStartBalance + acquired,
    acquired,
  };
}

/** Calculate CCT accumulation for worked shifts */
export function calculateCCTForMonth(
  days: ComputedDay[],
  cctMinutesPerShift: number
): number {
  return days
    .filter(d => d.shift !== 'R' && !d.leaveType)
    .length * cctMinutesPerShift;
}

/** Calculate CHS hours for a month based on yellow cell choices */
export function calculateCHSForMonth(
  days: ComputedDay[],
  settings: AppSettings
): { chsHours: number; paidHours: number } {
  let chsHours = 0;
  let paidHours = 0;

  for (const day of days) {
    if (!day.isYellowCell) continue;
    switch (day.yellowCellChoice) {
      case 'tout_paye':
        paidHours += settings.yellowToutPayeHours;
        break;
      case 'moitie_moitie':
        chsHours += settings.yellowMoitieChsHours;
        paidHours += settings.yellowMoitiePaidHours;
        break;
      case 'tout_compteur':
        chsHours += settings.yellowToutCompteurChsHours;
        break;
      default:
        // Not yet chosen - no counting
        break;
    }
  }

  return { chsHours, paidHours };
}
