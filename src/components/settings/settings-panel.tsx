// ==========================================
// Settings Panel Component
// ==========================================

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import type { AppSettings, TeamId, RotationCycle } from '@/lib/types';
import { useAppStore } from '@/store/use-store';
import { DEFAULT_SETTINGS } from '@/lib/defaults';

export function SettingsPanel() {
  const { settings, updateSettings } = useAppStore();
  const [local, setLocal] = useState<AppSettings>(settings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLocal(settings);
  }, [settings]);

  const handleChange = (key: keyof AppSettings, value: any) => {
    setLocal((prev) => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const handleTeamNameChange = (teamId: TeamId, name: string) => {
    setLocal((prev) => ({
      ...prev,
      teamNames: { ...prev.teamNames, [teamId]: name },
    }));
    setSaved(false);
  };

  const handleTeamOffsetChange = (teamId: TeamId, offset: number) => {
    setLocal((prev) => ({
      ...prev,
      teamOffsets: { ...prev.teamOffsets, [teamId]: offset },
    }));
    setSaved(false);
  };

  const handleCycleChange = (index: number, field: keyof RotationCycle, value: number) => {
    setLocal((prev) => {
      const newCycles = [...prev.rotationCycles];
      newCycles[index] = { ...newCycles[index], [field]: value };
      return { ...prev, rotationCycles: newCycles };
    });
    setSaved(false);
  };

  const handleSave = async () => {
    await updateSettings(local);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleReset = () => {
    setLocal({ ...DEFAULT_SETTINGS });
    setSaved(false);
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Team Selection */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Équipe sélectionnée</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-2">
            {(['A', 'B', 'C', 'D'] as TeamId[]).map((t) => (
              <Button
                key={t}
                variant={local.selectedTeam === t ? 'default' : 'outline'}
                className="w-full"
                onClick={() => handleChange('selectedTeam', t)}
              >
                {t}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Names */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Noms des équipes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(['A', 'B', 'C', 'D'] as TeamId[]).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <Label className="w-8 text-center font-bold">{t}</Label>
              <Input
                value={local.teamNames[t]}
                onChange={(e) => handleTeamNameChange(t, e.target.value)}
                className="flex-1 text-sm"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Rotation Start Date */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Date de début de rotation</CardTitle>
        </CardHeader>
        <CardContent>
          <Input
            type="date"
            value={local.rotationStartDate}
            onChange={(e) => handleChange('rotationStartDate', e.target.value)}
            className="text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Date à laquelle le cycle 1 commence pour l&apos;équipe A
          </p>
        </CardContent>
      </Card>

      {/* Team Offsets */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Décalage des équipes (en jours)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {(['A', 'B', 'C', 'D'] as TeamId[]).map((t) => (
            <div key={t} className="flex items-center gap-2">
              <Label className="w-8 text-center font-bold">{t}</Label>
              <Input
                type="number"
                min={0}
                max={35}
                value={local.teamOffsets[t]}
                onChange={(e) => handleTeamOffsetChange(t, parseInt(e.target.value) || 0)}
                className="flex-1 text-sm"
              />
              <span className="text-xs text-muted-foreground">jours</span>
            </div>
          ))}
          <p className="text-xs text-muted-foreground">
            Décalage de chaque équipe dans le cycle de 36 jours
          </p>
        </CardContent>
      </Card>

      {/* Rotation Cycles */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Cycles de rotation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {local.rotationCycles.map((cycle, i) => (
            <div key={i} className="space-y-2">
              <Label className="text-sm font-semibold">Cycle {i + 1}</Label>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <Label className="text-xs text-muted-foreground">Matin</Label>
                  <Input
                    type="number"
                    min={0}
                    max={9}
                    value={cycle.matin}
                    onChange={(e) => handleCycleChange(i, 'matin', parseInt(e.target.value) || 0)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Aprèm</Label>
                  <Input
                    type="number"
                    min={0}
                    max={9}
                    value={cycle.aprem}
                    onChange={(e) => handleCycleChange(i, 'aprem', parseInt(e.target.value) || 0)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Nuit</Label>
                  <Input
                    type="number"
                    min={0}
                    max={9}
                    value={cycle.nuit}
                    onChange={(e) => handleCycleChange(i, 'nuit', parseInt(e.target.value) || 0)}
                    className="text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Repos</Label>
                  <Input
                    type="number"
                    min={0}
                    max={9}
                    value={cycle.repos}
                    onChange={(e) => handleCycleChange(i, 'repos', parseInt(e.target.value) || 0)}
                    className="text-sm"
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                Total : {cycle.matin + cycle.aprem + cycle.nuit + cycle.repos} jours
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Separator />

      {/* Hours & Payment Settings */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Heures et payement</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">Heures par poste</Label>
            <Input
              type="number"
              min={1}
              max={24}
              value={local.hoursPerShift}
              onChange={(e) => handleChange('hoursPerShift', parseFloat(e.target.value) || 8)}
              className="w-20 text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">CCT : minutes / poste</Label>
            <Input
              type="number"
              min={0}
              max={120}
              value={local.cctMinutesPerShift}
              onChange={(e) => handleChange('cctMinutesPerShift', parseFloat(e.target.value) || 45)}
              className="w-20 text-sm"
            />
          </div>

          <Separator className="my-2" />

          <Label className="text-sm font-semibold">Case jaune — Tout payé</Label>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">Heures payées (double)</Label>
            <Input
              type="number"
              min={1}
              max={24}
              value={local.yellowToutPayeHours}
              onChange={(e) => handleChange('yellowToutPayeHours', parseFloat(e.target.value) || 16)}
              className="w-20 text-sm"
            />
          </div>

          <Label className="text-sm font-semibold">Case jaune — Moitié-moitié</Label>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">Heures dans CHS</Label>
            <Input
              type="number"
              min={1}
              max={24}
              value={local.yellowMoitieChsHours}
              onChange={(e) => handleChange('yellowMoitieChsHours', parseFloat(e.target.value) || 8)}
              className="w-20 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">Heures payées</Label>
            <Input
              type="number"
              min={1}
              max={24}
              value={local.yellowMoitiePaidHours}
              onChange={(e) => handleChange('yellowMoitiePaidHours', parseFloat(e.target.value) || 8)}
              className="w-20 text-sm"
            />
          </div>

          <Label className="text-sm font-semibold">Case jaune — Tout compteur</Label>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">Heures dans CHS</Label>
            <Input
              type="number"
              min={1}
              max={24}
              value={local.yellowToutCompteurChsHours}
              onChange={(e) => handleChange('yellowToutCompteurChsHours', parseFloat(e.target.value) || 16)}
              className="w-20 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* CP Settings */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Congés Payés</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">CP1 : taux annuel (jours)</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={local.cp1AnnualRate}
              onChange={(e) => handleChange('cp1AnnualRate', parseFloat(e.target.value) || 25)}
              className="w-20 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">CP1 : mois de début (1-12)</Label>
            <Input
              type="number"
              min={1}
              max={12}
              value={local.cp1StartMonth}
              onChange={(e) => handleChange('cp1StartMonth', parseInt(e.target.value) || 6)}
              className="w-20 text-sm"
            />
          </div>

          <Separator className="my-2" />

          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">CP2 : taux annuel (jours)</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={local.cp2AnnualRate}
              onChange={(e) => handleChange('cp2AnnualRate', parseFloat(e.target.value) || 25)}
              className="w-20 text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <Label className="flex-1 text-sm">CP2 : mois de début (1-12)</Label>
            <Input
              type="number"
              min={1}
              max={12}
              value={local.cp2StartMonth}
              onChange={(e) => handleChange('cp2StartMonth', parseInt(e.target.value) || 6)}
              className="w-20 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save / Reset */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={handleReset}>
          Réinitialiser
        </Button>
        <Button className="flex-1" onClick={handleSave}>
          {saved ? 'Sauvegardé !' : 'Sauvegarder'}
        </Button>
      </div>
    </div>
  );
}
