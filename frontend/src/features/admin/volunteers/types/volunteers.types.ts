export interface AdminVolunteerApplication {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  majorOrJob: string;
  institution: string;
  division: string;
  motivation: string;
  cvDocument: string | null;
  rejectionNote: string | null;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: 'MEMBER' | 'VOLUNTEER' | 'ADMIN';
  };
}

export type AdminShiftType =
  | 'SHIFT_PAGI'
  | 'SHIFT_SIANG'
  | 'SHIFT_SORE'
  | 'SHIFT_MALAM';

export type AdminShiftApprovalStatus =
  | 'ONGOING'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED';

/** Satu sesi piket volunteer seperti dikembalikan `GET /volunteers/shifts`. */
export interface AdminVolunteerShift {
  id: string;
  userId: string;
  shiftType: AdminShiftType;
  location: string;
  taskSummary: string | null;
  clockInAt: string;
  clockOutAt: string | null;
  durationHours: string | null;
  approvalStatus: AdminShiftApprovalStatus;
  user: {
    id: string;
    name: string;
    memberCode: string;
    avatar: string | null;
  };
}

/** Akun berperan VOLUNTEER untuk filter & pemilih volunteer. */
export interface AdminVolunteerOption {
  id: string;
  name: string;
  memberCode: string;
  email: string;
}
