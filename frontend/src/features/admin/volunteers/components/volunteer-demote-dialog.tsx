'use client';

import { AlertTriangle } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import { Modal } from '@/shared/components/ui/modal';

export interface VolunteerDemoteTarget {
  name: string;
  email: string;
  memberCode?: string | null;
  division?: string | null;
}

interface VolunteerDemoteDialogProps {
  open: boolean;
  target: VolunteerDemoteTarget | null;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function VolunteerDemoteDialog({
  open,
  target,
  submitting,
  error,
  onCancel,
  onConfirm,
}: VolunteerDemoteDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title="Konfirmasi Ubah Role Volunteer"
      description="Peran akun akan diubah menjadi Member dan akses portal volunteer langsung dicabut."
      footer={
        <>
          <Button variant="secondary" onClick={onCancel} disabled={submitting}>
            Batal
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={submitting}>
            Ya, Jadikan Member
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {target ? (
          <dl className="space-y-1.5 rounded-field border border-surface-soft bg-surface/60 p-3 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-soft">Nama</dt>
              <dd className="text-right font-semibold text-ink">{target.name}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-ink-soft">Email</dt>
              <dd className="break-all text-right text-ink">{target.email}</dd>
            </div>
            {target.memberCode ? (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-soft">Kode member</dt>
                <dd className="text-right font-mono text-xs text-ink">
                  {target.memberCode}
                </dd>
              </div>
            ) : null}
            {target.division ? (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ink-soft">Divisi</dt>
                <dd className="text-right text-ink">{target.division}</dd>
              </div>
            ) : null}
          </dl>
        ) : null}

        <p className="text-sm text-ink">
          Peran <strong>{target?.name ?? 'volunteer ini'}</strong> akan diubah
          menjadi <strong>Member</strong>. Akun ini tidak lagi bisa membuka
          portal volunteer, menerima penugasan, atau melakukan clock-in shift.
        </p>

        <div className="flex items-start gap-2 rounded-field border border-amber-200 bg-amber-50 p-3">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5807]"
            aria-hidden
          />
          <p className="text-xs text-[#8a5807]">
            Riwayat shift dan catatan piket tetap tersimpan, namun akses
            volunteer langsung dicabut setelah perubahan disimpan.
          </p>
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-field border border-red-200 bg-red-50 px-3 py-2 text-xs text-danger"
          >
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
