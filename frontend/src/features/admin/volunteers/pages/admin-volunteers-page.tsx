'use client';

import { useState } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { SectionTitle } from '@/shared/components/ui/card';
import { Table, TBody, TD, TH, THead, TR } from '@/shared/components/ui/table';
import { EmptyState } from '@/shared/components/ui/empty-state';
import { useToast } from '@/shared/components/ui/toast';
import { formatDateId } from '@/shared/lib/format';
import { useAdminVolunteers } from '../hooks/use-admin-volunteers';
import { VolunteerDivisionManager } from '../components/volunteer-division-manager';
import { VolunteerShiftPanel } from '../components/volunteer-shift-panel';
import { VolunteerDemoteDialog } from '../components/volunteer-demote-dialog';
import type { AdminVolunteerApplication } from '../types/volunteers.types';

export function AdminVolunteersPage() {
  const { toast } = useToast();
  const { applications, loading, error, pendingId, reload, review, demote } =
    useAdminVolunteers();

  const [demoteTarget, setDemoteTarget] =
    useState<AdminVolunteerApplication | null>(null);
  const [demoting, setDemoting] = useState(false);
  const [demoteError, setDemoteError] = useState<string | null>(null);

  const handleApprove = async (id: string) => {
    const message = await review(id, 'APPROVED');
    toast(message, 'success');
  };

  const handleReject = async (id: string) => {
    const note = window.prompt('Alasan penolakan (opsional):') ?? undefined;
    const message = await review(id, 'REJECTED', note);
    toast(message, 'error');
  };

  const handleDemote = (application: AdminVolunteerApplication) => {
    setDemoteTarget(application);
    setDemoteError(null);
  };

  const closeDemoteDialog = () => {
    if (demoting) return;
    setDemoteTarget(null);
    setDemoteError(null);
  };

  const confirmDemote = async () => {
    if (!demoteTarget) return;

    setDemoting(true);
    setDemoteError(null);

    const result = await demote(demoteTarget.user.id, demoteTarget.user.name);
    setDemoting(false);

    if (!result.ok) {
      setDemoteError(result.message);
      toast(result.message, 'error');
      return;
    }

    toast(result.message, 'success');
    setDemoteTarget(null);
  };

  return (
    <div className="space-y-4">
      <SectionTitle
        title="Manajemen Volunteer"
        description="Pendaftaran volunteer, status persetujuannya, dan pilihan divisi."
      />

      <VolunteerDivisionManager />

      <VolunteerShiftPanel />

      {error ? (
        <div className="flex items-center justify-between rounded-card border border-red-200 bg-red-50 p-3">
          <p className="text-sm text-danger">{error}</p>
          <Button size="sm" variant="danger" onClick={() => void reload()}>
            Coba Lagi
          </Button>
        </div>
      ) : loading ? (
        <div className="h-40 animate-pulse rounded-card bg-white" />
      ) : applications.length === 0 ? (
        <EmptyState title="Belum ada pendaftaran volunteer" />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Nama</TH>
              <TH>Email</TH>
              <TH>Divisi</TH>
              <TH>Peran</TH>
              <TH>Status</TH>
              <TH>Tanggal</TH>
              <TH>Aksi</TH>
            </TR>
          </THead>
          <TBody>
            {applications.map((application) => (
              <TR key={application.id}>
                <TD className="font-medium">{application.user.name}</TD>
                <TD>{application.user.email}</TD>
                <TD>{application.division}</TD>
                <TD>
                  <Badge
                    tone={
                      application.user.role === 'VOLUNTEER'
                        ? 'info'
                        : application.user.role === 'ADMIN'
                          ? 'warning'
                          : 'neutral'
                    }
                  >
                    {application.user.role}
                  </Badge>
                </TD>
                <TD>
                  <Badge
                    tone={
                      application.status === 'APPROVED'
                        ? 'success'
                        : application.status === 'REJECTED'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {application.status}
                  </Badge>
                </TD>
                <TD>{formatDateId(application.createdAt)}</TD>
                <TD>
                  {application.status === 'PENDING' ? (
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="success"
                        disabled={pendingId === application.id}
                        onClick={() => void handleApprove(application.id)}
                      >
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={pendingId === application.id}
                        onClick={() => void handleReject(application.id)}
                      >
                        Tolak
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-ink-soft">-</span>
                      {application.status === 'APPROVED' &&
                      application.user.role === 'VOLUNTEER' ? (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={pendingId === application.user.id}
                          onClick={() => handleDemote(application)}
                        >
                          Jadikan Anggota
                        </Button>
                      ) : null}
                    </div>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}

      <VolunteerDemoteDialog
        open={Boolean(demoteTarget)}
        target={
          demoteTarget
            ? {
                name: demoteTarget.user.name,
                email: demoteTarget.user.email,
                division: demoteTarget.division,
              }
            : null
        }
        submitting={demoting}
        error={demoteError}
        onCancel={closeDemoteDialog}
        onConfirm={() => void confirmDemote()}
      />
    </div>
  );
}
