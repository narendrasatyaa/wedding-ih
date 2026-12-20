import type { APIRoute } from 'astro';
import { WEDDING } from '../../config/wedding';

function toUtcIcs(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
}

export const GET: APIRoute = async () => {
  const now = toUtcIcs(new Date().toISOString());
  const start = toUtcIcs(WEDDING.event.startIso);
  const end = toUtcIcs(WEDDING.event.endIso);
  const location = `${WEDDING.event.venueName}, ${WEDDING.event.address}`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Undangan IH//Istiwa & Hanggar//ID',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:akad-istiwa-hanggar-20270101@undangan-ih',
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${WEDDING.event.title}`,
    `DESCRIPTION:Akad Nikah ${WEDDING.bride.fullName} & ${WEDDING.groom.fullName}. ${WEDDING.event.dayLabel} (${WEDDING.event.hijriLabel}) pukul ${WEDDING.event.timeLabel}.`,
    `LOCATION:${location.replace(/,/g, '\\,')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  return new Response(ics, {
    status: 200,
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="akad-nikah-istiwa-hanggar.ics"',
    },
  });
};
