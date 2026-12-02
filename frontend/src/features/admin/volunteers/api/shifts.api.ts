import { get, patch } from '@/shared/lib/api';
import type { ApiEnvelope, PaginatedMeta } from '@/shared/types/api';
import type { AdminVolunteerShift } from '../types/volunteers.types';

interface BackendShiftRow {
  id: string;
  userId: string;
  shiftType: AdminVolunteerShift['shiftType'];
  location: string;
  taskSummary: string | null;
  clockInAt: string;
  clockOutAt: string | null;
  durationHours: string | number | null;
  approvalStatus: AdminVolunteerShift['approvalStatus'];
  user: {
    id: string;
    name: string;
    memberCode: string;
    avatar: string | null;
  };
}

/**
 * Daftar sesi piket seluruh volunteer (Admin).
 * Endpoint mengembalikan semua shift tanpa filter user, jadi penyaringan
 * volunteer/status dilakukan di sisi klien.
 */
export async function getVolunteerShifts(): Promise<AdminVolunteerShift[]> {
  const response = await get<
    ApiEnvelope<BackendShiftRow[]> & { meta?: PaginatedMeta }
  >('/volunteers/shifts?limit=100');

  return (response.data ?? []).map((shift) => ({
    ...shift,
    durationHours:
      shift.durationHours === null || shift.durationHours === undefined
        ? null
        : String(shift.durationHours),
  }));
}

/** Verifikasi satu sesi jam piket (Admin only). */
export function approveVolunteerShift(id: string) {
  return patch<ApiEnvelope<AdminVolunteerShift>>(
    `/volunteers/shifts/${id}/approve`
  );
}

/** Verifikasi semua sesi jam piket yang menunggu (Admin only). */
export function approveAllVolunteerShifts() {
  return patch<ApiEnvelope<{ count: number }>>('/volunteers/shifts/approve-all');
}
