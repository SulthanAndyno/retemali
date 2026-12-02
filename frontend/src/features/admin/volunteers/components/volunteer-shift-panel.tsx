'use client';

import { CheckCheck, Info, RefreshCw } from 'lucide-react';
import { Badge, type BadgeTone } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { Table, TBody, TD, TH, THead, TR } from '@/shared/components/ui/table';
import { useToast } from '@/shared/components/ui/toast';
import { formatDateTimeId } from '@/shared/lib/format';
import { approvalLabel, shiftLabel } from '@/features/volunteers';
import { useVolunteerShifts, type ShiftStatusFilter } from '../hooks/use-volunteer-shifts';
import type { AdminShiftApprovalStatus } from '../types/volunteers.types';

const STATUS_TONES: Record<AdminShiftApprovalStatus, BadgeTone> = {
  ONGOING: 'info',
  PENDING_APPROVAL: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger',
};

const STATUS_OPTIONS: { value: ShiftStatusFilter; label: string }[] = [
  { value: 'all', label: 'Semua status' },
  { value: 'ONGOING', label: 'Sedang berjalan' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu verifikasi' },
  { value: 'APPROVED', label: 'Terverifikasi' },
  { value: 'REJECTED', label: 'Ditolak' },
];

export function VolunteerShiftPanel() {
  const { toast } = useToast();
  const {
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
    reload,
    approve,
    approveAll,
  } = useVolunteerShifts();

  const handleApprove = async (id: string, name: string) => {
    const message = await approve(id, name);
    toast(message, message.toLowerCase().includes('gagal') ? 'error' : 'success');
  };

  const handleApproveAll = async () => {
    const message = await approveAll();
    toast(message, message.toLowerCase().includes('gagal') ? 'error' : 'success');
  };

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-bold text-primary-deep">
            Penugasan &amp; Shift Volunteer
          </h3>
          <p className="text-xs text-ink-soft">
            Seluruh sesi piket volunteer beserta detail tugas dan status
            verifikasinya.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={pendingCount > 0 ? 'warning' : 'neutral'}>
            {pendingCount} menunggu verifikasi
          </Badge>
          <Button
            size="sm"
            variant="success"
            loading={approvingAll}
            disabled={pendingCount === 0}
            onClick={() => void handleApproveAll()}
          >
            <CheckCheck className="h-3.5 w-3.5" aria-hidden />
            Setujui Semua
          </Button>
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-field border border-sky-200 bg-sky-50 p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" aria-hidden />
        <p className="text-xs text-sky-900">
          Penugasan baru belum bisa dibuat dari panel ini: backend belum
          menyediakan endpoint pembuatan shift untuk volunteer lain (hanya
          clock-in oleh volunteer sendiri). Admin dapat memantau dan
          memverifikasi sesi piket yang sudah tercatat.
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="w-full text-sm font-semibold text-ink">
          Volunteer
          <select
            value={volunteerFilter}
            onChange={(event) => setVolunteerFilter(event.target.value)}
            className="mt-1.5 w-full rounded-field border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="all">Semua volunteer</option>
            {volunteers.map((volunteer) => (
              <option key={volunteer.id} value={volunteer.id}>
                {volunteer.name} ({volunteer.memberCode})
              </option>
            ))}
          </select>
        </label>

        <label className="w-full text-sm font-semibold text-ink">
          Status
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as ShiftStatusFilter)
            }
            className="mt-1.5 w-full rounded-field border border-slate-200 bg-white px-3.5 py-2.5 text-sm"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? (
        <div className="flex items-center justify-between rounded-card border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-danger">{error}</p>
          <Button size="sm" variant="danger" onClick={() => void reload()}>
            <RefreshCw className="h-3.5 w-3.5" aria-hidden />
            Coba Lagi
          </Button>
        </div>
      ) : loading ? (
        <div className="h-40 animate-pulse rounded-card bg-white" />
      ) : filteredShifts.length === 0 ? (
        <EmptyState
          title="Belum ada sesi piket yang cocok"
          description="Ubah filter volunteer/status, atau tunggu volunteer melakukan clock-in."
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Volunteer</TH>
              <TH>Shift</TH>
              <TH>Clock-in</TH>
              <TH>Lokasi</TH>
              <TH>Detail Tugas</TH>
              <TH>Status</TH>
              <TH>Aksi</TH>
            </TR>
          </THead>
          <TBody>
            {filteredShifts.map((shift) => (
              <TR key={shift.id}>
                <TD>
                  <span className="font-medium">{shift.user.name}</span>
                  <span className="block font-mono text-xs text-ink-soft">
                    {shift.user.memberCode}
                  </span>
                </TD>
                <TD>
                  {shiftLabel(shift.shiftType)}
                  <span className="block text-xs text-ink-soft">
                    {shift.clockOutAt
                      ? `Clock-out ${formatDateTimeId(shift.clockOutAt)}`
                      : 'Belum clock-out'}
                    {shift.durationHours ? ` • ${shift.durationHours} jam` : ''}
                  </span>
                </TD>
                <TD>{formatDateTimeId(shift.clockInAt)}</TD>
                <TD>{shift.location}</TD>
                <TD className="max-w-64">
                  {shift.taskSummary?.trim() || (
                    <span className="text-xs text-ink-soft">
                      Belum ada detail tugas
                    </span>
                  )}
                </TD>
                <TD>
                  <Badge tone={STATUS_TONES[shift.approvalStatus]}>
                    {approvalLabel(shift.approvalStatus)}
                  </Badge>
                </TD>
                <TD>
                  {shift.approvalStatus === 'PENDING_APPROVAL' ? (
                    <Button
                      size="sm"
                      variant="success"
                      disabled={pendingId === shift.id}
                      onClick={() => void handleApprove(shift.id, shift.user.name)}
                    >
                      Setujui
                    </Button>
                  ) : (
                    <span className="text-xs text-ink-soft">-</span>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </Card>
  );
}
