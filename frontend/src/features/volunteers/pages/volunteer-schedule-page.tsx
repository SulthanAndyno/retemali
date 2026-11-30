'use client';

import Link from 'next/link';
import { CalendarClock, ClipboardList } from 'lucide-react';
import { LinkButton } from '@/shared/components/ui/button';
import { SectionTitle } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Table, TBody, TD, TH, THead, TR } from '@/shared/components/ui/table';
import { formatDateId } from '@/shared/lib/format';
import { UpcomingAssignmentCard } from '../components/upcoming-assignment-card';
import { ShiftScheduleCard } from '../components/shift-schedule-card';
import { useVolunteerPortalData } from '../hooks/use-volunteer-portal-data';

export function VolunteerSchedulePage() {
  const { upcomingAssignments, pastAssignments, myShifts, loading } =
    useVolunteerPortalData();

  return (
    <div className="space-y-8">
      <SectionTitle
        title="Jadwal dan Tugas"
        description="Jadwal kegiatan komunitas terpublikasi dan riwayat shift piket Anda."
      />

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-ink">
          <CalendarClock className="h-5 w-5" aria-hidden />
          Kegiatan Komunitas Mendatang
        </h2>
        {loading ? (
          <div className="h-32 animate-pulse rounded-card bg-white" />
        ) : upcomingAssignments.length === 0 ? (
          <EmptyState
            title="Belum ada kegiatan mendatang"
            description="Kegiatan muncul di sini setelah pengelola mempublikasikannya."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {upcomingAssignments.map((assignment) => (
              <UpcomingAssignmentCard
                key={assignment.id}
                assignment={assignment}
                showBadge
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-ink">
          <ClipboardList className="h-5 w-5" aria-hidden />
          Tugas &amp; Jadwal Piket Saya
        </h2>
        <p className="mb-3 text-sm text-ink-soft">
          Detail tugas, lokasi, jadwal, dan status verifikasi dari sesi piket
          yang tercatat atas nama Anda.
        </p>
        {loading ? (
          <div className="h-32 animate-pulse rounded-card bg-white" />
        ) : myShifts.length === 0 ? (
          <EmptyState
            title="Belum ada shift piket"
            description="Shift tercatat saat Anda melakukan clock-in di meja operasional."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {myShifts.map((shift) => (
              <ShiftScheduleCard key={shift.id} shift={shift} />
            ))}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <LinkButton href="/volunteer/operasional" variant="secondary" size="sm">
            Clock-in / Clock-out
          </LinkButton>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-base font-bold text-ink">
          Kegiatan Sudah Berlalu
        </h2>
        {loading ? (
          <div className="h-32 animate-pulse rounded-card bg-white" />
        ) : pastAssignments.length === 0 ? (
          <EmptyState title="Belum ada kegiatan yang berlalu" />
        ) : (
          <Table>
            <THead>
              <TR>
                <TH>Kegiatan</TH>
                <TH>Jadwal</TH>
                <TH>Lokasi</TH>
                <TH>Fasilitator</TH>
              </TR>
            </THead>
            <TBody>
              {pastAssignments.map((assignment) => (
                <TR key={assignment.id}>
                  <TD>
                    <Link
                      href="/kegiatan"
                      className="font-semibold text-primary-deep underline-offset-4 hover:underline"
                    >
                      {assignment.title}
                    </Link>
                  </TD>
                  <TD>
                    {formatDateId(assignment.eventDate)} • {assignment.startTime}–
                    {assignment.endTime} WIB
                  </TD>
                  <TD>{assignment.location}</TD>
                  <TD>{assignment.facilitatorName}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </section>
    </div>
  );
}
