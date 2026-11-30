/** Kegiatan komunitas terpublikasi yang tampil di jadwal volunteer. */
export type VolunteerAssignmentPhase = 'upcoming' | 'past';

export interface VolunteerAssignment {
  id: string;
  eventId: string;
  title: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  facilitatorName: string;
  category: string;
  quota: number;
  registeredCount: number;
  phase: VolunteerAssignmentPhase;
}

/** Satu sesi piket milik volunteer yang sedang login. */
export interface VolunteerShiftRecord {
  id: string;
  shiftType: string;
  location: string;
  taskSummary: string | null;
  clockInAt: string;
  clockOutAt: string | null;
  durationHours: string | null;
  approvalStatus: string;
}

export type VolunteerAttendanceKind = 'shift' | 'event';

export interface VolunteerAttendanceRecord {
  id: string;
  title: string;
  scannedAt: string;
  kind: VolunteerAttendanceKind;
  detail: string;
  personRole: 'volunteer';
}

export interface VolunteerQrToken {
  token: string;
  active: boolean;
  expiresAt: string;
}
