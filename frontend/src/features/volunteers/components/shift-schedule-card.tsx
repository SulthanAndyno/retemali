import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { Badge, type BadgeTone } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatDateTimeId } from '@/shared/lib/format';
import { approvalLabel, shiftLabel } from '../lib/volunteer-shift';
import type { VolunteerShiftRecord } from '../types/volunteer-page.types';

const APPROVAL_TONES: Record<string, BadgeTone> = {
  ONGOING: 'info',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
};

export function ShiftScheduleCard({ shift }: { shift: VolunteerShiftRecord }) {
  return (
    <Card className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-ink">{shiftLabel(shift.shiftType)}</p>
        <Badge tone={APPROVAL_TONES[shift.approvalStatus] ?? 'neutral'}>
          {approvalLabel(shift.approvalStatus)}
        </Badge>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
        Clock-in {formatDateTimeId(shift.clockInAt)}
      </p>
      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <Clock className="h-3.5 w-3.5" aria-hidden />
        {shift.clockOutAt
          ? `Clock-out ${formatDateTimeId(shift.clockOutAt)}${
              shift.durationHours ? ` • ${shift.durationHours} jam` : ''
            }`
          : 'Belum clock-out'}
      </p>
      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <MapPin className="h-3.5 w-3.5" aria-hidden />
        {shift.location}
      </p>

      <p className="text-sm text-ink">
        <span className="font-semibold">Catatan tugas:</span>{' '}
        {shift.taskSummary?.trim() || 'Belum ada catatan tugas'}
      </p>
    </Card>
  );
}
