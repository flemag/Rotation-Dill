// ==========================================
// Counters Panel Component
// ==========================================

'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { Counters } from '@/lib/types';
import { useAppStore } from '@/store/use-store';
import { getMonthName } from '@/lib/rotation';

interface CountersPanelProps {
  currentMonth: number;
  currentYear: number;
}

export function CountersPanel({ currentMonth, currentYear }: CountersPanelProps) {
  const { counters, settings, getMonthCHS, getMonthCCT, recalcCounters } = useAppStore();

  const monthCHS = getMonthCHS();
  const monthCCT = getMonthCCT();

  const cp1Percent = counters.cp1Acquired > 0
    ? Math.round((counters.cp1Used / counters.cp1Acquired) * 100)
    : 0;
  const cp2Percent = counters.cp2Acquired > 0
    ? Math.round((counters.cp2Used / counters.cp2Acquired) * 100)
    : 0;

  const cctHours = Math.floor(counters.cctMinutes / 60);
  const cctRemainingMin = counters.cctMinutes % 60;
  const monthCCTHours = Math.floor(monthCCT / 60);
  const monthCCTMin = monthCCT % 60;

  return (
    <div className="space-y-4 pb-4">
      {/* CP1 Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-emerald-500" />
              CP1 — Congés Payés 1
            </span>
            <span className="text-emerald-600 font-bold">{counters.cp1Balance}j</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Acquis : {counters.cp1Acquired}j</span>
            <span>Utilisés : {counters.cp1Used}j</span>
          </div>
          <Progress value={cp1Percent} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Taux annuel : {settings.cp1AnnualRate}j — Début acquisition : {getMonthName(settings.cp1StartMonth - 1)}
          </p>
        </CardContent>
      </Card>

      {/* CP2 Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-teal-500" />
              CP2 — Congés Payés 2
            </span>
            <span className="text-teal-600 font-bold">{counters.cp2Balance}j</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Acquis : {counters.cp2Acquired}j</span>
            <span>Utilisés : {counters.cp2Used}j</span>
          </div>
          <Progress value={cp2Percent} className="h-2" />
          <p className="text-xs text-muted-foreground">
            Taux annuel : {settings.cp2AnnualRate}j — Début acquisition : {getMonthName(settings.cp2StartMonth - 1)}
          </p>
        </CardContent>
      </Card>

      {/* CHS Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-amber-600" />
              CHS — Compteur Heures Sup
            </span>
            <span className="text-amber-600 font-bold">{counters.chsHours}h</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm text-muted-foreground">
            <span>Ce mois ({getMonthName(currentMonth)}) :</span>
            <span className="font-semibold text-foreground ml-1">
              {monthCHS.chsHours}h en compteur + {monthCHS.paidHours}h payé
            </span>
          </div>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>Case jaune — Tout payé : {settings.yellowToutPayeHours}h payé</p>
            <p>Case jaune — Moitié-moitié : {settings.yellowMoitieChsHours}h compteur + {settings.yellowMoitiePaidHours}h payé</p>
            <p>Case jaune — Tout compteur : {settings.yellowToutCompteurChsHours}h en compteur</p>
          </div>
        </CardContent>
      </Card>

      {/* CCT Card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center justify-between">
            <span className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-sm bg-purple-500" />
              CCT — Compteur Congé Trivial
            </span>
            <span className="text-purple-600 font-bold">
              {cctHours}h{cctRemainingMin > 0 ? `${cctRemainingMin}min` : ''}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="text-sm text-muted-foreground">
            <span>Ce mois ({getMonthName(currentMonth)}) :</span>
            <span className="font-semibold text-foreground ml-1">
              {monthCCTHours}h{monthCCTMin > 0 ? `${monthCCTMin}min` : ''}
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            {settings.cctMinutesPerShift} minutes par poste travaillé
          </p>
        </CardContent>
      </Card>

      {/* Recalculate Button */}
      <Button
        variant="outline"
        className="w-full"
        onClick={recalcCounters}
      >
        Recalculer les compteurs ({currentYear})
      </Button>
    </div>
  );
}
