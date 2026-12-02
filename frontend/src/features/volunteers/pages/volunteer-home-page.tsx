'use client';

import { ScrollText } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { LinkButton } from '@/shared/components/ui/button';
import { Card, SectionTitle, StatCard } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { useAuth } from '@/features/auth';
import { AttendanceHistoryList } from '../components/attendance-history-list';
import { ShiftScheduleCard } from '../components/shift-schedule-card';
import { UpcomingAssignmentCard } from '../components/upcoming-assignment-card';
import { useVolunteerPortalData } from '../hooks/use-volunteer-portal-data';

export function VolunteerHomePage() {
  const { user } = useAuth();
  const {
    upcomingAssignments,
    myShifts,
    attendance,
    completedShiftCount,
    checkedInTicketCount,
    participationCount,
    loading,
  } = useVolunteerPortalData();

  if (!user) {
    return <p className="text-sm text-ink-soft">Memuat profil volunteer…</p>;
  }

  const upcoming = upcomingAssignments.slice(0, 2);
  const approved = user.role === 'VOLUNTEER';

  return (
    <div className="space-y-8">
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="font-bold text-ink">{user.name}</p>
            <p className="text-sm text-ink-soft">
              ID Volunteer {user.memberCode} • {user.email}
            </p>
          </div>
        </div>
        <Badge tone={approved ? 'success' : 'warning'}>
          {approved ? 'Volunteer disetujui' : 'Status volunteer: menunggu'}
        </Badge>
      </Card>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Kegiatan Komunitas Mendatang"
          value={upcomingAssignments.length}
          hint="Kegiatan terpublikasi yang belum berlangsung"
        />
        <StatCard
          label="Total Shift Piket Saya"
          value={myShifts.length}
          hint="Sesi piket atas nama Anda"
        />
        <StatCard
          label="Kehadiran & Partisipasi Saya"
          value={participationCount}
          hint={`${completedShiftCount} shift selesai • ${checkedInTicketCount} presensi kegiatan`}
        />
        <StatCard
          label="Status Volunteer"
          value={approved ? 'Aktif' : 'Menunggu'}
          hint={
            approved
              ? 'Akses portal volunteer aktif'
              : 'Menunggu persetujuan admin'
          }
        />
      </div>

      <section>
        <SectionTitle
          title="Kegiatan Komunitas Mendatang"
          description="Dua kegiatan komunitas terdekat yang sudah dipublikasikan."
        />
        {loading ? (
          <div className="h-32 animate-pulse rounded-card bg-white" />
        ) : upcoming.length === 0 ? (
          <EmptyState
            title="Belum ada kegiatan mendatang"
            description="Kegiatan muncul di sini setelah pengelola mempublikasikannya."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcoming.map((assignment) => (
              <UpcomingAssignmentCard
                key={assignment.id}
                assignment={assignment}
              />
            ))}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <LinkButton href="/volunteer/jadwal" variant="secondary" size="sm">
            Lihat Jadwal dan Shift
          </LinkButton>
          <LinkButton href="/volunteer/kegiatan" variant="secondary" size="sm">
            Semua Kegiatan Komunitas
          </LinkButton>
        </div>
      </section>

      <section>
        <SectionTitle
          title="Tugas & Jadwal Piket Saya"
          description="Sesi piket atas nama Anda: detail tugas, lokasi, jadwal, dan status verifikasi."
        />
        {loading ? (
          <div className="h-32 animate-pulse rounded-card bg-white" />
        ) : myShifts.length === 0 ? (
          <EmptyState
            title="Belum ada shift piket"
            description="Shift tercatat saat Anda melakukan clock-in di meja operasional volunteer."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myShifts.slice(0, 2).map((shift) => (
              <ShiftScheduleCard key={shift.id} shift={shift} />
            ))}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <LinkButton href="/volunteer/jadwal" variant="secondary" size="sm">
            Semua shift piket
          </LinkButton>
          <LinkButton
            href="/volunteer/operasional"
            variant="secondary"
            size="sm"
          >
            Clock-in / Clock-out
          </LinkButton>
        </div>
      </section>

      <section>
        <SectionTitle
          title="Riwayat Kehadiran"
          description="Catatan shift piket Anda dan presensi E-Tiket kegiatan."
        />
        {attendance.length === 0 ? (
          <EmptyState
            title="Belum ada catatan kehadiran"
            description="Kehadiran tercatat saat shift piket atau E-Tiket kegiatan diverifikasi."
          />
        ) : (
          <>
            <AttendanceHistoryList records={attendance} limit={3} />
            <div className="mt-3">
              <LinkButton
                href="/volunteer/kehadiran"
                variant="secondary"
                size="sm"
              >
                Riwayat lengkap
              </LinkButton>
            </div>
          </>
        )}
      </section>

      <Card className="flex items-start gap-3 bg-surface-blue/50">
        <ScrollText
          className="mt-0.5 h-5 w-5 shrink-0 text-primary-deep"
          aria-hidden
        />
        <div>
          <p className="text-sm font-semibold text-primary-deep">
            Panduan &amp; SOP Volunteer
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            Panduan resmi akan dibagikan pengelola saat sudah siap. Sementara
            itu, ikuti arahan koordinator pada setiap shift piket.
          </p>
        </div>
      </Card>
    </div>
  );
}
