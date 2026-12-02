'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError, get } from '@/shared/lib/api';
import type { ApiEnvelope, PaginatedMeta } from '@/shared/types/api';
import {
  approveAllVolunteerShifts,
  approveVolunteerShift,
  getVolunteerShifts,
} from '../api/shifts.api';
import type {
  AdminVolunteerOption,
  AdminVolunteerShift,
} from '../types/volunteers.types';

interface BackendUserRow {
  id: string;
  name: string;
  email: string;
  memberCode: string;
  role: 'MEMBER' | 'VOLUNTEER' | 'ADMIN';
}

export type ShiftStatusFilter = 'all' | AdminVolunteerShift['approvalStatus'];

export interface UseVolunteerShiftsResult {
  shifts: AdminVolunteerShift[];
  volunteers: AdminVolunteerOption[];
  filteredShifts: AdminVolunteerShift[];
  pendingCount: number;
  loading: boolean;
  error: string | null;
  pendingId: string | null;
  approvingAll: boolean;
  volunteerFilter: string;
  statusFilter: ShiftStatusFilter;
  setVolunteerFilter: (value: string) => void;
  setStatusFilter: (value: ShiftStatusFilter) => void;
  reload: () => Promise<void>;
  approve: (id: string, volunteerName: string) => Promise<string>;
  approveAll: () => Promise<string>;
}

export function useVolunteerShifts(): UseVolunteerShiftsResult {
  const [shifts, setShifts] = useState<AdminVolunteerShift[]>([]);
  const [volunteers, setVolunteers] = useState<AdminVolunteerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [approvingAll, setApprovingAll] = useState(false);
  const [volunteerFilter, setVolunteerFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<ShiftStatusFilter>('all');

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const [shiftsRes, usersRes] = await Promise.allSettled([
      getVolunteerShifts(),
      get<ApiEnvelope<BackendUserRow[]> & { meta?: PaginatedMeta }>(
        '/auth/users?role=VOLUNTEER&limit=100'
      ),
    ]);

    if (shiftsRes.status === 'fulfilled') {
      setShifts(shiftsRes.value);
    } else {
      setShifts([]);
      setError(
        shiftsRes.reason instanceof ApiError
          ? shiftsRes.reason.message
          : 'Gagal memuat data shift volunteer.'
      );
    }

    if (usersRes.status === 'fulfilled') {
      setVolunteers(
        (usersRes.value.data ?? [])
          .filter((user) => user.role === 'VOLUNTEER')
          .map((user) => ({
            id: user.id,
            name: user.name,
            memberCode: user.memberCode,
            email: user.email,
          }))
      );
    } else {
      setVolunteers([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const filteredShifts = useMemo(
    () =>
      shifts.filter((shift) => {
        const matchVolunteer =
          volunteerFilter === 'all' || shift.userId === volunteerFilter;
        const matchStatus =
          statusFilter === 'all' || shift.approvalStatus === statusFilter;
        return matchVolunteer && matchStatus;
      }),
    [shifts, volunteerFilter, statusFilter]
  );

  const pendingCount = useMemo(
    () =>
      shifts.filter((shift) => shift.approvalStatus === 'PENDING_APPROVAL')
        .length,
    [shifts]
  );

  const approve = async (id: string, volunteerName: string) => {
    setPendingId(id);
    try {
      await approveVolunteerShift(id);
      await load();
      return `Sesi piket ${volunteerName} berhasil diverifikasi.`;
    } catch (approveError) {
      return approveError instanceof ApiError
        ? approveError.message
        : 'Gagal memverifikasi sesi piket.';
    } finally {
      setPendingId(null);
    }
  };

  const approveAll = async () => {
    setApprovingAll(true);
    try {
      const response = await approveAllVolunteerShifts();
      await load();
      const count = response.data?.count ?? 0;
      return `${count} sesi piket menunggu berhasil diverifikasi.`;
    } catch (approveError) {
      return approveError instanceof ApiError
        ? approveError.message
        : 'Gagal memverifikasi semua sesi piket.';
    } finally {
      setApprovingAll(false);
    }
  };

  return {
    shifts,
    volunteers,
    filteredShifts,
    pendingCount,
    loading,
    error,
    pendingId,
    approvingAll,
    volunteerFilter,
    statusFilter,
    setVolunteerFilter,
    setStatusFilter,
    reload: load,
    approve,
    approveAll,
  };
}
