'use client';

import { useCallback, useEffect, useState } from 'react';
import { get } from '@/shared/lib/api';
import { useAuth } from '@/features/auth';
import type { ApiEnvelope } from '@/shared/types/api';
import { shiftLabel } from '../lib/volunteer-shift';
import type {
  VolunteerAssignment,
  VolunteerAttendanceRecord,
  VolunteerShiftRecord,
} from '../types/volunteer-page.types';

interface BackendCommunityEvent {
  id: string;
  title: string;
  category: string;
  facilitatorName: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  quota: number;
  registeredCount: number;
  status: string;
}

interface BackendVolunteerShift {
  id: string;
  userId: string;
  shiftType: string;
  location: string;
  taskSummary: string | null;
  clockInAt: string;
  clockOutAt: string | null;
  durationHours: string | number | null;
  approvalStatus: string;
  user?: { id: string } | null;
}

interface BackendTicket {
  id: string;
  eventId: string;
  ticketCode: string;
  checkedInAt: string | null;
  status: string;
  event?: {
    title?: string | null;
    eventDate?: string | null;
    location?: string | null;
  } | null;
}

export interface UseVolunteerPortalDataResult {
  /** Kegiatan komunitas terpublikasi, urut tanggal terdekat. */
  assignments: VolunteerAssignment[];
  upcomingAssignments: VolunteerAssignment[];
  pastAssignments: VolunteerAssignment[];
  /** Sesi piket milik volunteer yang sedang login. */
  myShifts: VolunteerShiftRecord[];
  attendance: VolunteerAttendanceRecord[];
  completedShiftCount: number;
  checkedInTicketCount: number;
  participationCount: number;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const EVENT_LIMIT = 100;

function timeOf(value: string | null | undefined): number {
  if (!value) return 0;
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function toAssignment(
  event: BackendCommunityEvent,
  now: number
): VolunteerAssignment {
  const startsAt = timeOf(event.eventDate);

  return {
    id: event.id,
    eventId: event.id,
    title: event.title,
    eventDate: event.eventDate,
    startTime: event.startTime,
    endTime: event.endTime,
    location: event.location,
    facilitatorName: event.facilitatorName,
    category: event.category,
    quota: event.quota,
    registeredCount: event.registeredCount,
    phase: startsAt === 0 || startsAt >= now ? 'upcoming' : 'past',
  };
}

function toShiftRecord(shift: BackendVolunteerShift): VolunteerShiftRecord {
  return {
    id: shift.id,
    shiftType: shift.shiftType,
    location: shift.location,
    taskSummary: shift.taskSummary,
    clockInAt: shift.clockInAt,
    clockOutAt: shift.clockOutAt,
    durationHours:
      shift.durationHours === null || shift.durationHours === undefined
        ? null
        : String(shift.durationHours),
    approvalStatus: shift.approvalStatus,
  };
}

export function useVolunteerPortalData(): UseVolunteerPortalDataResult {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id ?? null;

  const [assignments, setAssignments] = useState<VolunteerAssignment[]>([]);
  const [myShifts, setMyShifts] = useState<VolunteerShiftRecord[]>([]);
  const [tickets, setTickets] = useState<BackendTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) {
      setAssignments([]);
      setMyShifts([]);
      setTickets([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const [eventsRes, shiftsRes, ticketsRes] = await Promise.allSettled([
      get<ApiEnvelope<BackendCommunityEvent[]>>(
        `/events?limit=${EVENT_LIMIT}&sortBy=eventDate`
      ),
      get<ApiEnvelope<BackendVolunteerShift[]>>(
        `/volunteers/shifts?limit=${EVENT_LIMIT}`
      ),
      get<ApiEnvelope<BackendTicket[]>>('/events/tickets/me'),
    ]);

    const now = Date.now();

    if (eventsRes.status === 'fulfilled') {
      const published = (eventsRes.value.data ?? []).filter(
        (event) => event.status === 'PUBLISHED'
      );
      setAssignments(
        published
          .map((event) => toAssignment(event, now))
          .sort((a, b) => timeOf(a.eventDate) - timeOf(b.eventDate))
      );
    } else {
      setAssignments([]);
    }

    if (shiftsRes.status === 'fulfilled') {
      const ownShifts = (shiftsRes.value.data ?? []).filter(
        (shift) => shift.userId === userId || shift.user?.id === userId
      );
      setMyShifts(
        ownShifts
          .map(toShiftRecord)
          .sort((a, b) => timeOf(b.clockInAt) - timeOf(a.clockInAt))
      );
    } else {
      setMyShifts([]);
    }

    if (ticketsRes.status === 'fulfilled') {
      setTickets(ticketsRes.value.data ?? []);
    } else {
      setTickets([]);
    }

    if (eventsRes.status === 'rejected' && shiftsRes.status === 'rejected') {
      setError('Gagal memuat jadwal dan riwayat volunteer.');
    }

    setLoading(false);
  }, [userId]);

  useEffect(() => {
    if (authLoading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [authLoading, load]);

  const upcomingAssignments = assignments.filter(
    (item) => item.phase === 'upcoming'
  );
  const pastAssignments = assignments.filter((item) => item.phase === 'past');

  const checkedInTickets = tickets.filter(
    (ticket) => Boolean(ticket.checkedInAt) || ticket.status === 'CHECKED_IN'
  );

  const completedShiftCount = myShifts.filter(
    (shift) => shift.clockOutAt !== null
  ).length;

  const attendance: VolunteerAttendanceRecord[] = [
    ...myShifts.map((shift) => ({
      id: `shift-${shift.id}`,
      title: shift.taskSummary?.trim() || shiftLabel(shift.shiftType),
      scannedAt: shift.clockInAt,
      kind: 'shift' as const,
      detail: shift.clockOutAt
        ? `${shift.location} • ${shiftLabel(shift.shiftType)}`
        : `${shift.location} • ${shiftLabel(shift.shiftType)} • sedang berjalan`,
      personRole: 'volunteer' as const,
    })),
    ...checkedInTickets.map((ticket) => ({
      id: `event-${ticket.id}`,
      title: ticket.event?.title?.trim() || 'Kegiatan komunitas',
      scannedAt: ticket.checkedInAt ?? '',
      kind: 'event' as const,
      detail: ticket.event?.location
        ? `Presensi E-Tiket • ${ticket.event.location}`
        : 'Presensi E-Tiket kegiatan',
      personRole: 'volunteer' as const,
    })),
  ].sort((a, b) => timeOf(b.scannedAt) - timeOf(a.scannedAt));

  return {
    assignments,
    upcomingAssignments,
    pastAssignments,
    myShifts,
    attendance,
    completedShiftCount,
    checkedInTicketCount: checkedInTickets.length,
    participationCount: completedShiftCount + checkedInTickets.length,
    loading,
    error,
    reload: load,
  };
}
