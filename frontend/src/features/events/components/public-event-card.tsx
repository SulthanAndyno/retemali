import Link from 'next/link';
import { CalendarDays, Clock, MapPin, Ticket, Users } from 'lucide-react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { formatCurrency, getImageUrl } from '@/shared/lib/utils';
import { formatDateId } from '@/shared/lib/format';
import type { AutoCloseState, EventItem } from '../types/event.types';
import { getTicketPrice, isPaidEvent } from '../lib/event-options';

export function PublicEventCard({
  event,
  autoCloseState,
}: {
  event: EventItem;
  autoCloseState?: AutoCloseState | null;
}) {
  const paid = isPaidEvent(event);
  const registered = Boolean(event.isRegistered);
  const phase = autoCloseState?.phase;
  const closed =
    phase === 'ENDED' ||
    phase === 'CLOSED' ||
    phase === 'COMPLETED' ||
    event.status === 'COMPLETED';
  const poster = getImageUrl(event.bannerImage);

  return (
    <Link href={`/kegiatan/${event.id}`} className="block h-full">
      <Card
        padded={false}
        className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-drawer"
      >
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-gradient-to-br from-primary-deep via-primary to-sky-500">
          {poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={poster}
              alt={`Poster ${event.title}`}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-white/80">
              <CalendarDays className="h-7 w-7" aria-hidden />
              <span className="text-[10px] font-semibold tracking-wide uppercase">
                Poster belum tersedia
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-5">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={paid ? 'warning' : 'success'}>
              {paid ? `Tiket ${formatCurrency(getTicketPrice(event))}` : 'Gratis'}
            </Badge>
            <Badge tone={closed ? 'neutral' : 'info'}>
              {closed ? 'Selesai' : (autoCloseState?.label ?? 'Akan Datang')}
            </Badge>
            {registered ? <Badge tone="info">Sudah Terdaftar</Badge> : null}
          </div>

          <h3 className="font-bold leading-snug text-ink">{event.title}</h3>

          <dl className="space-y-1.5 text-sm text-ink-soft">
            <div className="flex items-start gap-1.5">
              <CalendarDays
                className="mt-0.5 h-4 w-4 shrink-0 text-primary-deep"
                aria-hidden
              />
              <span>
                {formatDateId(event.eventDate)} • {event.startTime} WIB
              </span>
            </div>
            <div className="flex items-start gap-1.5">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-primary-deep"
                aria-hidden
              />
              <span>Selesai {event.endTime} WIB</span>
            </div>
            <div className="flex items-start gap-1.5">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-primary-deep"
                aria-hidden
              />
              <span className="min-w-0">{event.location}</span>
            </div>
            <div className="flex items-start gap-1.5">
              <Users
                className="mt-0.5 h-4 w-4 shrink-0 text-primary-deep"
                aria-hidden
              />
              <span>
                Sisa {Math.max(0, event.quota - event.registeredCount)} dari{' '}
                {event.quota} kuota
              </span>
            </div>
            {autoCloseState?.registrationCloseAtWib ? (
              <div className="flex items-start gap-1.5">
                <Ticket
                  className="mt-0.5 h-4 w-4 shrink-0 text-primary-deep"
                  aria-hidden
                />
                <span>
                  Pendaftaran ditutup {autoCloseState.closeRule ?? 'H-1'}:{' '}
                  {autoCloseState.registrationCloseAtWib}
                </span>
              </div>
            ) : null}
          </dl>

          <span className="mt-auto inline-flex pt-1 text-sm font-semibold text-primary-deep underline-offset-4 hover:underline">
            Lihat Detail Kegiatan
          </span>
        </div>
      </Card>
    </Link>
  );
}
