// ==========================================
// Default Settings
// ==========================================

import type { AppSettings, Counters, TeamId } from './types';
import { DEFAULT_ROTATION_CYCLES, DEFAULT_TEAM_OFFSETS, FULL_ROTATION_DAYS } from './rotation';

export const DEFAULT_SETTINGS: AppSettings = {
  id: 1,
  selectedTeam: 'A',
  rotationStartDate: '2025-01-06', // Monday start
  teamNames: {
    A: 'Équipe A',
    B: 'Équipe B',
    C: 'Équipe C',
    D: 'Équipe D',
  },
  teamOffsets: { ...DEFAULT_TEAM_OFFSETS },
  rotationCycles: [...DEFAULT_ROTATION_CYCLES],
  fullRotationDays: FULL_ROTATION_DAYS,
  hoursPerShift: 8,
  cctMinutesPerShift: 45,
  yellowToutPayeHours: 16,      // double shift = 2x8 = 16h all paid
  yellowMoitieChsHours: 8,       // 8h in CHS counter
  yellowMoitiePaidHours: 8,      // 8h paid
  yellowToutCompteurChsHours: 16, // 16h in CHS counter
  cp1AnnualRate: 25,
  cp2AnnualRate: 25,
  cp1StartMonth: 6,   // June
  cp2StartMonth: 6,   // June
  currentYear: new Date().getFullYear(),
};

export function getDefaultCounters(teamId: TeamId): Counters {
  return {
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
}
