'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useVolunteerDashboard } from '../hooks/use-volunteer-dashboard';
import { useShiftClock } from '../hooks/use-shift-clock';
import { useHandoverNote } from '../hooks/use-handover-note';
import { ActiveShiftCard } from '../components/active-shift-card';
import { MetricGrid } from '../components/metric-grid';
import { HandoverNoteCard } from '../components/handover-note-card';
import { VolunteerToast } from '../components/volunteer-toast';
import { VolunteerDashboardLoading } from '../components/volunteer-dashboard-loading';
import { VolunteerDashboardError } from '../components/volunteer-dashboard-error';
import { DEFAULT_SHIFT_LOCATION, DEFAULT_SHIFT_TYPE } from '../lib/volunteer-constants';
import { shiftLabel } from '../lib/volunteer-format';
import type { TodayMetrics } from '../types/volunteer.types';

type ToastState = { message: string; type: 'success' | 'error' } | null;

const EMPTY_METRICS: TodayMetrics = {
  borrowedToday: 0,
  returnedToday: 0,
  overdueCount: 0,
};

export function VolunteerOperationsPage() {
  const router = useRouter();

  const { data, loading, error, reload, refresh } = useVolunteerDashboard();

  const activeShift = data?.activeShiftDesk.myActiveShift ?? null;
  const onDutyVolunteers = data?.activeShiftDesk.onDutyVolunteers ?? [];
  const metrics = data?.todayMetrics ?? EMPTY_METRICS;

  const [toast, setToast] = useState<ToastState>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (error?.status === 401) {
      router.replace('/login?next=%2Fvolunteer%2Foperasional');
    } else if (error?.status === 403) {
      router.replace('/portal');
    }
  }, [error, router]);

  const clock = useShiftClock(activeShift, refresh);
  const note = useHandoverNote(activeShift?.shiftType ?? DEFAULT_SHIFT_TYPE);

  const handleToggleClock = async () => {
    const wasClockedIn = clock.isClockedIn;
    const result = await clock.toggle({ taskSummary: note.content });

    if (!result.ok) {
      showToast(result.message, 'error');
      return;
    }

    showToast(
      wasClockedIn
        ? 'Shift selesai. Clock-Out berhasil dicatat!'
        : 'Selamat bertugas! Clock-In berhasil dicatat.'
    );
  };

  const handleSaveNotes = async () => {
    const result = await note.save();

    showToast(
      result.ok
        ? 'Catatan kendala & logistik piket berhasil disimpan!'
        : result.message,
      result.ok ? 'success' : 'error'
    );
  };

  const isRedirecting = error?.status === 401 || error?.status === 403;

  return (
    <div className="space-y-3.5 text-slate-800">
      <VolunteerToast toast={toast} />

      {loading || isRedirecting ? (
        <VolunteerDashboardLoading />
      ) : error && !data ? (
        <VolunteerDashboardError message={error.message} onRetry={() => void reload()} />
      ) : (
        <div className="space-y-3.5">
          <ActiveShiftCard
            shiftLabel={shiftLabel(activeShift?.shiftType)}
            location={activeShift?.location ?? DEFAULT_SHIFT_LOCATION}
            myActiveShift={activeShift}
            onDutyVolunteers={onDutyVolunteers}
            duration={clock.duration}
            isClockedIn={clock.isClockedIn}
            pending={clock.pending}
            onToggleClock={handleToggleClock}
          />

          <MetricGrid metrics={metrics} />

          <HandoverNoteCard
            content={note.content}
            tags={note.tags}
            pending={note.pending}
            onContentChange={note.setContent}
            onToggleTag={note.toggleTag}
            onSave={handleSaveNotes}
          />
        </div>
      )}
    </div>
  );
}
