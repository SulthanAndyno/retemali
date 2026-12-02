import { computeEventTimeline } from '@/shared/lib/event-timeline';
import type { EventItem } from '../types/event.types';

/** Fase yang dianggap tidak lagi berjalan, sehingga ditaruh di bawah daftar. */
const FINISHED_PHASES = new Set(['ENDED', 'COMPLETED', 'CANCELLED']);

/**
 * API mengurutkan createdAt terbaru dulu. Partisi stabil ini menahan kegiatan
 * yang sudah berlangsung/selesai di bawah, sehingga kegiatan yang baru
 * ditambahkan tetap di atas walaupun tanggal acaranya sudah lewat.
 */
export function finishedLast(
  events: EventItem[],
  now: Date = new Date()
): EventItem[] {
  const open: EventItem[] = [];
  const finished: EventItem[] = [];

  for (const event of events) {
    const phase = computeEventTimeline(event, now).phase;
    (FINISHED_PHASES.has(phase) ? finished : open).push(event);
  }

  return [...open, ...finished];
}
