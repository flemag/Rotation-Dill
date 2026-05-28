// ==========================================
// Day Edit Sheet - Edit a single day
// ==========================================

'use client';

import React, { useState, useMemo } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import type { ComputedDay, DayEntry, ShiftType, LeaveType, YellowCellChoice } from '@/lib/types';
import { getShiftLabel } from '@/lib/rotation';
import { useAppStore } from '@/store/use-store';

interface DayEditSheetProps {
  day: ComputedDay | null;
  open: boolean;
  onClose: () => void;
}

export function DayEditSheet({ day, open, onClose }: DayEditSheetProps) {
  const { saveDayEntry, removeDayEntry, settings } = useAppStore();

  // Derive initial values from day prop - no useEffect setState
  const initialLeaveType = day?.leaveType || '';
  const initialIsYellowCell = day?.isYellowCell || false;
  const initialYellowChoice = day?.yellowCellChoice || 'tout_paye';
  const initialOverrideShift = day?.isOverride ? day.shift : '';
  const initialNote = day?.note || '';

  const [leaveType, setLeaveType] = useState<LeaveType | ''>(initialLeaveType);
  const [isYellowCell, setIsYellowCell] = useState(initialIsYellowCell);
  const [yellowChoice, setYellowChoice] = useState<YellowCellChoice>(initialYellowChoice);
  const [overrideShift, setOverrideShift] = useState<ShiftType | ''>(initialOverrideShift);
  const [note, setNote] = useState(initialNote);

  // Reset local state when day changes
  const dayDate = day?.date;
  const resetKey = dayDate || 'none';

  // We use key on the form container to reset state when day changes
  // This avoids the setState-in-effect issue

  if (!day) return null;

  const dateParts = day.date.split('-');
  const displayDate = `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`;

  const handleSave = async () => {
    const entry: DayEntry = {
      date: day.date,
      teamId: day.teamId,
    };

    if (leaveType) {
      entry.leaveType = leaveType as LeaveType;
      entry.overrideShift = 'R';
    } else if (overrideShift && overrideShift !== day.shift) {
      entry.overrideShift = overrideShift;
    }

    if (isYellowCell) {
      entry.isYellowCell = true;
      entry.yellowCellChoice = yellowChoice;
    }

    if (note.trim()) {
      entry.note = note.trim();
    }

    await saveDayEntry(entry);
    onClose();
  };

  const handleDelete = async () => {
    await removeDayEntry(day.date);
    onClose();
  };

  const handleReset = () => {
    setLeaveType('');
    setIsYellowCell(false);
    setYellowChoice('tout_paye');
    setOverrideShift('');
    setNote('');
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-2xl" key={resetKey}>
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <span>{displayDate}</span>
            <span className="text-sm font-normal text-muted-foreground">
              (Base : {getShiftLabel(day.shift)})
            </span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4 space-y-5">
          {/* Leave Type Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Type de congé</Label>
            <RadioGroup
              value={leaveType}
              onValueChange={(v) => {
                setLeaveType(v as LeaveType | '');
                if (v) {
                  setIsYellowCell(false);
                  setOverrideShift('');
                }
              }}
              className="grid grid-cols-2 gap-2"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="" id="no-leave" />
                <Label htmlFor="no-leave" className="text-sm cursor-pointer">Aucun</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="CP1" id="cp1" />
                <Label htmlFor="cp1" className="text-sm cursor-pointer">CP1</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="CP2" id="cp2" />
                <Label htmlFor="cp2" className="text-sm cursor-pointer">CP2</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="CCT" id="cct" />
                <Label htmlFor="cct" className="text-sm cursor-pointer">CCT</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="CHS" id="chs" />
                <Label htmlFor="chs" className="text-sm cursor-pointer">CHS</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Yellow Cell Toggle */}
          <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div>
              <Label className="text-sm font-semibold">Case jaune</Label>
              <p className="text-xs text-muted-foreground">Poste travaillé avec option de payement</p>
            </div>
            <Switch
              checked={isYellowCell}
              onCheckedChange={(v) => {
                setIsYellowCell(v);
                if (v) setLeaveType('');
              }}
              disabled={!!leaveType}
            />
          </div>

          {/* Yellow Cell Choice */}
          {isYellowCell && (
            <div className="space-y-2 p-3 bg-yellow-50/50 dark:bg-yellow-900/10 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <Label className="text-sm font-semibold">Choix de payement</Label>
              <RadioGroup
                value={yellowChoice}
                onValueChange={(v) => setYellowChoice(v as YellowCellChoice)}
                className="space-y-2"
              >
                <div className="flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50">
                  <RadioGroupItem value="tout_paye" id="tout_paye" className="mt-0.5" />
                  <div>
                    <Label htmlFor="tout_paye" className="text-sm font-medium cursor-pointer">Tout payé</Label>
                    <p className="text-xs text-muted-foreground">
                      Double poste payé — {settings.yellowToutPayeHours}h payé
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50">
                  <RadioGroupItem value="moitie_moitie" id="moitie_moitie" className="mt-0.5" />
                  <div>
                    <Label htmlFor="moitie_moitie" className="text-sm font-medium cursor-pointer">Moitié-moitié</Label>
                    <p className="text-xs text-muted-foreground">
                      {settings.yellowMoitieChsHours}h dans CHS + {settings.yellowMoitiePaidHours}h payé
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-2 p-2 rounded-md hover:bg-muted/50">
                  <RadioGroupItem value="tout_compteur" id="tout_compteur" className="mt-0.5" />
                  <div>
                    <Label htmlFor="tout_compteur" className="text-sm font-medium cursor-pointer">Tout compteur</Label>
                    <p className="text-xs text-muted-foreground">
                      {settings.yellowToutCompteurChsHours}h dans le compteur CHS
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>
          )}

          {/* Override Shift */}
          {!leaveType && (
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Changer le poste</Label>
              <RadioGroup
                value={overrideShift || day.shift}
                onValueChange={(v) => {
                  setOverrideShift(v === day.shift ? '' : (v as ShiftType));
                }}
                className="grid grid-cols-4 gap-2"
              >
                {(['M', 'A', 'N', 'R'] as ShiftType[]).map((s) => (
                  <div key={s} className="flex items-center space-x-1.5">
                    <RadioGroupItem value={s} id={`shift-${s}`} />
                    <Label htmlFor={`shift-${s}`} className="text-sm cursor-pointer">{getShiftLabel(s)}</Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {/* Note */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Note</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ajouter une note..."
              className="text-sm"
            />
          </div>
        </div>

        <SheetFooter className="flex-row gap-2 pt-2 border-t">
          <Button variant="outline" className="flex-1" onClick={handleReset}>
            Réinitialiser
          </Button>
          <Button variant="destructive" className="flex-1" onClick={handleDelete}>
            Supprimer
          </Button>
          <Button className="flex-1" onClick={handleSave}>
            Enregistrer
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
