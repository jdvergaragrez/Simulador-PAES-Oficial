// Archivo .ics (iCalendar) para "Agregar a mi calendario": lo abren Google Calendar, el
// Calendario de iPhone y Outlook. Incluye un recordatorio el día anterior.
import { EventoPaes } from './infoPaes';

const TZ = 'America/Santiago';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
const fechaIcs = (iso: string) => iso.replace(/-/g, '');
const horaIcs = (hhmm: string) => hhmm.replace(':', '') + '00';

function diaSiguiente(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const f = new Date(Date.UTC(y, m - 1, d + 1));
  return f.toISOString().slice(0, 10);
}

function sumarUnaHora(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  return `${String(Math.min(h + 1, 23)).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function vevento(e: EventoPaes, ahora: string): string[] {
  const desc = [e.detalle, e.accion, e.linkAccion, `Fuente: ${e.fuente}`].filter(Boolean).join('\n');
  const l = [
    'BEGIN:VEVENT',
    `UID:${e.id}@simulapaes`,
    `DTSTAMP:${ahora}`,
    `SUMMARY:${esc(e.titulo)}`,
    `DESCRIPTION:${esc(desc)}`,
  ];
  if (e.horaInicio) {
    const fin = e.horaFin ?? (e.fechaFin === e.fechaInicio ? sumarUnaHora(e.horaInicio) : e.horaInicio);
    l.push(`DTSTART;TZID=${TZ}:${fechaIcs(e.fechaInicio)}T${horaIcs(e.horaInicio)}`);
    l.push(`DTEND;TZID=${TZ}:${fechaIcs(e.fechaFin)}T${horaIcs(fin)}`);
  } else {
    // Todo el día; DTEND es exclusivo (día siguiente al último).
    l.push(`DTSTART;VALUE=DATE:${fechaIcs(e.fechaInicio)}`);
    l.push(`DTEND;VALUE=DATE:${fechaIcs(diaSiguiente(e.fechaFin))}`);
  }
  if (e.linkAccion) l.push(`URL:${e.linkAccion}`);
  l.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-P1D', `DESCRIPTION:${esc(e.titulo)}`, 'END:VALARM', 'END:VEVENT');
  return l;
}

export function generarIcs(eventos: EventoPaes[], ahora = new Date()): string {
  const stamp = ahora.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SimulaPAES//Calendario PAES//ES',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Calendario PAES',
    `X-WR-TIMEZONE:${TZ}`,
    ...eventos.flatMap((e) => vevento(e, stamp)),
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function descargarIcs(eventos: EventoPaes[], nombre: string): void {
  const blob = new Blob([generarIcs(eventos)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${nombre}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
