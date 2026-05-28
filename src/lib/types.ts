// ==========================================
// Rotation Calendar - Type Definitions
// ==========================================

/** Shift types in the 2-2-3 rotation */
export type ShiftType = 'M' | 'A' | 'N' | 'R';

/** Team identifiers */
export type TeamId = 'A' | 'B' | 'C' | 'D';

/** Yellow cell payment choice */
export type YellowCellChoice = 'tout_paye' | 'moitie_moitie' | 'tout_compteur';

/** Leave types */
export type LeaveType = 'CP1' | 'CP2' | 'CCT' | 'CHS';

/** A day entry that can override the default rotation */
export interface DayEntry {
  /** Date in YYYY-MM-DD format (primary key) */
  date: string;
  /** Team this entry belongs to */
  teamId: TeamId;
  /** Override shift type (if user manually changed) */
  overrideShift?: ShiftType;
  /** Leave type if on leave */
  leaveType?: LeaveType;
  /** If this is a yellow cell day */
  isYellowCell?: boolean;
  /** Yellow cell choice */
  yellowCellChoice?: YellowCellChoice;
  /** Custom note */
  note?: string;
}

/** Counter balances */
export interface Counters {
  /** CP1 balance in days */
  cp1Balance: number;
  /** CP1 acquired (total earned in the year) */
  cp1Acquired: number;
  /** CP1 used */
  cp1Used: number;
  /** CP2 balance in days */
  cp2Balance: number;
  /** CP2 acquired */
  cp2Acquired: number;
  /** CP2 used */
  cp2Used: number;
  /** CHS hours accumulated */
  chsHours: number;
  /** CCT minutes accumulated */
  cctMinutes: number;
}

/** Rotation cycle definition */
export interface RotationCycle {
  /** Number of Matin shifts */
  matin: number;
  /** Number of Apres-midi shifts */
  aprem: number;
  /** Number of Nuit shifts */
  nuit: number;
  /** Number of Repos days */
  repos: number;
}

/** App settings - all values adjustable */
export interface AppSettings {
  /** Unique id for IndexedDB */
  id?: number;
  /** Selected team */
  selectedTeam: TeamId;
  /** Rotation start date (YYYY-MM-DD) - when cycle 1 begins for team A */
  rotationStartDate: string;
  /** Team names */
  teamNames: Record<TeamId, string>;
  /** Team offset in days from the start of rotation (for staggering teams) */
  teamOffsets: Record<TeamId, number>;
  /** Rotation cycles definition (4 cycles) */
  rotationCycles: RotationCycle[];
  /** Full rotation length in days (sum of all cycles) */
  fullRotationDays: number;
  /** Hours per shift (default 8) */
  hoursPerShift: number;
  /** CCT minutes earned per worked shift (default 45) */
  cctMinutesPerShift: number;
  /** Yellow cell: hours for "tout payé" (double shift = 2x hoursPerShift) */
  yellowToutPayeHours: number;
  /** Yellow cell: hours in CHS for "moitie-moitie" */
  yellowMoitieChsHours: number;
  /** Yellow cell: hours paid for "moitie-moitie" */
  yellowMoitiePaidHours: number;
  /** Yellow cell: hours in CHS counter for "tout compteur" */
  yellowToutCompteurChsHours: number;
  /** CP1 annual acquisition rate (days per year, default 25) */
  cp1AnnualRate: number;
  /** CP2 annual acquisition rate (days per year, default 25) */
  cp2AnnualRate: number;
  /** CP1 acquisition start month (1-12, default 6 for June) */
  cp1StartMonth: number;
  /** CP2 acquisition start month (1-12, default 6 for June) */
  cp2StartMonth: number;
  /** Current year for CP tracking */
  currentYear: number;
}

/** A computed day info combining rotation + overrides */
export interface ComputedDay {
  date: string;
  dayOfWeek: number; // 0=Sun, 1=Mon, ..., 6=Sat
  shift: ShiftType;
  isOverride: boolean;
  leaveType?: LeaveType;
  isYellowCell: boolean;
  yellowCellChoice?: YellowCellChoice;
  note?: string;
  teamId: TeamId;
}

/** Month data for calendar display */
export interface MonthData {
  year: number;
  month: number; // 0-11
  days: ComputedDay[];
}
