'use client';

import { useMemo, useSyncExternalStore } from 'react';
import {
  getVolunteerDivisionsServerSnapshot,
  getVolunteerDivisionsSnapshot,
  resetVolunteerDivisions,
  subscribeVolunteerDivisions,
  writeVolunteerDivisions,
  type VolunteerDivision,
} from '../lib/volunteer-divisions';

export interface UseVolunteerDivisionsResult {
  divisions: VolunteerDivision[];
  activeDivisions: VolunteerDivision[];
  save: (divisions: VolunteerDivision[]) => void;
  reset: () => void;
}

export function useVolunteerDivisions(): UseVolunteerDivisionsResult {
  const divisions = useSyncExternalStore(
    subscribeVolunteerDivisions,
    getVolunteerDivisionsSnapshot,
    getVolunteerDivisionsServerSnapshot
  );

  const activeDivisions = useMemo(
    () => divisions.filter((division) => division.active),
    [divisions]
  );

  return {
    divisions,
    activeDivisions,
    save: writeVolunteerDivisions,
    reset: resetVolunteerDivisions,
  };
}
