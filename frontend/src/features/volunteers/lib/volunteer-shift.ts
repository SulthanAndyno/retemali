const SHIFT_LABELS: Record<string, string> = {
  SHIFT_PAGI: 'Shift Pagi',
  SHIFT_SIANG: 'Shift Siang',
  SHIFT_SORE: 'Shift Sore',
  SHIFT_MALAM: 'Shift Malam',
};

const APPROVAL_LABELS: Record<string, string> = {
  ONGOING: 'Sedang berjalan',
  PENDING_APPROVAL: 'Menunggu verifikasi',
  APPROVED: 'Terverifikasi',
  REJECTED: 'Ditolak',
};

export function shiftLabel(shiftType: string): string {
  return SHIFT_LABELS[shiftType] ?? shiftType.replace(/_/g, ' ');
}

export function approvalLabel(approvalStatus: string): string {
  return APPROVAL_LABELS[approvalStatus] ?? approvalStatus;
}
