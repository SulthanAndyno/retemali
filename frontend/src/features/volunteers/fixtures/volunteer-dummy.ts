import type {
  VolunteerAssignment,
  VolunteerAttendanceRecord,
  VolunteerQrToken,
} from '../types/volunteer-page.types';

export const VOLUNTEER_ASSIGNMENTS: VolunteerAssignment[] = [
  {
    id: 'evt-dummy-001',
    eventId: 'evt-dummy-001',
    title: 'Kelas Mendongeng Anak',
    eventDate: '2026-12-05T09:00:00+07:00',
    startTime: '09:00',
    endTime: '11:00',
    location: 'Saung Baca Rete Mali, Jatirangga',
    facilitatorName: 'Kak Rina',
    category: 'DONGENG',
    quota: 30,
    registeredCount: 18,
    phase: 'upcoming',
  },
  {
    id: 'evt-dummy-002',
    eventId: 'evt-dummy-002',
    title: 'Klub Buku Remaja',
    eventDate: '2026-12-12T14:00:00+07:00',
    startTime: '14:00',
    endTime: '16:00',
    location: 'Pendopo Terbuka Rete Mali',
    facilitatorName: 'Kak Dimas',
    category: 'KLUB_BUKU',
    quota: 25,
    registeredCount: 12,
    phase: 'upcoming',
  },
  {
    id: 'evt-dummy-003',
    eventId: 'evt-dummy-003',
    title: 'Kelas Sains Ceria',
    eventDate: '2026-11-08T13:00:00+07:00',
    startTime: '13:00',
    endTime: '15:00',
    location: 'Saung Baca Rete Mali, Jatirangga',
    facilitatorName: 'Kak Dimas',
    category: 'SAINS',
    quota: 30,
    registeredCount: 30,
    phase: 'past',
  },
  {
    id: 'evt-dummy-004',
    eventId: 'evt-dummy-004',
    title: 'Kerja Bakti Perpustakaan',
    eventDate: '2026-10-25T08:00:00+07:00',
    startTime: '08:00',
    endTime: '11:00',
    location: 'Rak Koleksi Sayap Barat',
    facilitatorName: 'Koordinator Volunteer',
    category: 'UMUM',
    quota: 20,
    registeredCount: 14,
    phase: 'past',
  },
];

export const VOLUNTEER_UPCOMING_ASSIGNMENTS = VOLUNTEER_ASSIGNMENTS.filter(
  (assignment) => assignment.phase === 'upcoming'
);

export const VOLUNTEER_PAST_ASSIGNMENTS = VOLUNTEER_ASSIGNMENTS.filter(
  (assignment) => assignment.phase === 'past'
);

export const VOLUNTEER_ATTENDANCE: VolunteerAttendanceRecord[] = [
  {
    id: 'att-dummy-001',
    title: 'Kelas Sains Ceria',
    scannedAt: '2026-11-08T13:05:00+07:00',
    kind: 'event',
    detail: 'Presensi E-Tiket • Saung Baca Rete Mali',
    personRole: 'volunteer',
  },
  {
    id: 'att-dummy-002',
    title: 'Penyortiran buku anak',
    scannedAt: '2026-10-25T08:02:00+07:00',
    kind: 'shift',
    detail: 'Rak Koleksi Sayap Barat • Shift Pagi',
    personRole: 'volunteer',
  },
  {
    id: 'att-dummy-003',
    title: 'Festival Literasi Warga',
    scannedAt: '2026-09-20T09:10:00+07:00',
    kind: 'event',
    detail: 'Presensi E-Tiket • Pendopo Terbuka Rete Mali',
    personRole: 'volunteer',
  },
];

export const VOLUNTEER_QR_TOKENS: VolunteerQrToken[] = [
  {
    token: 'QR-VOL-2026-001',
    active: false,
    expiresAt: '2026-12-05T11:00:00+07:00',
  },
];
