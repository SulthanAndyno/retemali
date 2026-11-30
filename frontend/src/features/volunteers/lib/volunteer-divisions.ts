/**
 * Daftar divisi volunteer yang dipakai form pendaftaran anggota dan panel admin.
 *
 * Tidak ada kolom `volunteerDivisions` pada SiteSetting di backend, sehingga
 * daftar ini disimpan di localStorage dan dibagikan lewat event browser.
 * Semua akses baca/tulis melewati modul ini supaya pemindahan ke field server
 * nanti hanya perlu mengubah satu berkas.
 */

export interface VolunteerDivision {
  /** Nilai yang dikirim ke backend sebagai `division`. */
  name: string;
  /** Teks yang tampil di form & tabel admin. */
  label: string;
  active: boolean;
}

export const DEFAULT_VOLUNTEER_DIVISIONS: VolunteerDivision[] = [
  { name: 'Kelas Cerita', label: 'Kelas Cerita & Dongeng', active: true },
  { name: 'Teknologi IT', label: 'Teknologi IT & Inventaris', active: true },
  { name: 'Bimbingan Baca', label: 'Bimbingan Belajar & Baca', active: true },
  { name: 'Sirkulasi Pos', label: 'Sirkulasi & Pos Jaga', active: true },
];

const STORAGE_KEY = 'retemali.volunteer-divisions.v1';
const CHANGE_EVENT = 'retemali:volunteer-divisions';

function isDivision(value: unknown): value is VolunteerDivision {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.name === 'string' &&
    typeof candidate.label === 'string' &&
    typeof candidate.active === 'boolean'
  );
}

function parseDivisions(raw: string | null): VolunteerDivision[] {
  if (!raw) return DEFAULT_VOLUNTEER_DIVISIONS;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return DEFAULT_VOLUNTEER_DIVISIONS;

    const seen = new Set<string>();
    const divisions = parsed.filter(isDivision).filter((division) => {
      const name = division.name.trim();
      if (!name) return false;
      const key = name.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return divisions.length > 0 ? divisions : DEFAULT_VOLUNTEER_DIVISIONS;
  } catch {
    return DEFAULT_VOLUNTEER_DIVISIONS;
  }
}

let cachedRaw: string | null | undefined;
let cachedDivisions: VolunteerDivision[] = DEFAULT_VOLUNTEER_DIVISIONS;

export function readVolunteerDivisions(): VolunteerDivision[] {
  if (typeof window === 'undefined') return DEFAULT_VOLUNTEER_DIVISIONS;

  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return DEFAULT_VOLUNTEER_DIVISIONS;
  }

  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedDivisions = parseDivisions(raw);
  }

  return cachedDivisions;
}

export function writeVolunteerDivisions(divisions: VolunteerDivision[]): void {
  if (typeof window === 'undefined') return;

  const raw = JSON.stringify(divisions);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Storage penuh / diblokir: daftar tetap dipakai untuk sesi ini.
  }

  cachedRaw = raw;
  cachedDivisions = divisions;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function resetVolunteerDivisions(): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // abaikan
  }

  cachedRaw = undefined;
  cachedDivisions = DEFAULT_VOLUNTEER_DIVISIONS;
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeVolunteerDivisions(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };

  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', onStorage);

  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Snapshot stabil untuk `useSyncExternalStore`. */
export function getVolunteerDivisionsSnapshot(): VolunteerDivision[] {
  return readVolunteerDivisions();
}

export function getVolunteerDivisionsServerSnapshot(): VolunteerDivision[] {
  return DEFAULT_VOLUNTEER_DIVISIONS;
}
