import { range } from '../src/calendar/dates.js';
import { holidays } from '../src/calendar/holidays.js';
import { scheduledPrograms } from '../src/calendar/schedule.js';

const stamp = (date) => date.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
const time = (day, hour) => stamp(new Date(day + 'T' + hour + ':00+05:45'));
const escapeText = (value) =>
    value
        .replace(/\\/g, '\\\\')
        .replace(/\r\n?|\n/g, '\\n')
        .replace(/[,;]/g, '\\$&');
function fold(line) {
    let size = 0,
        output = '';
    for (const char of line) {
        const bytes = new TextEncoder().encode(char).length;
        if (size + bytes > 75) {
            output += '\r\n ';
            size = 1;
        }
        output += char;
        size += bytes;
    }
    return output;
}

export function feed(events, includeHolidays) {
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Nutrition Fellowship//Nepal//EN',
        'X-WR-CALNAME:Nutrition Fellowship' + (includeHolidays ? ' + Nepal holidays' : ''),
    ];
    const byId = new Map(scheduledPrograms.map((e) => [e.id, e]));
    for (const e of events) byId.set(e.id, e);
    const merged = [...byId.values()];
    for (const e of includeHolidays ? merged.concat(holidays) : merged) {
        const dates = e.from
            ? ['DTSTART:' + time(e.start, e.from), 'DTEND:' + time(e.end, e.to)]
            : [
                  'DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''),
                  'DTEND;VALUE=DATE:' + stamp(new Date(Date.parse(e.end) + 86400000)).slice(0, 8),
              ];
        lines.push(
            'BEGIN:VEVENT',
            'UID:' + e.id + '@nutfellowship.com',
            'DTSTAMP:' + stamp(new Date(e.published_at || Date.UTC(2026, 3, 14))),
            'SEQUENCE:' + (e.sequence || 0),
            ...dates,
            'STATUS:' + (e.cancelled ? 'CANCELLED' : 'CONFIRMED'),
            'SUMMARY:' + escapeText(e.title),
            'LOCATION:' + escapeText(e.location),
            'DESCRIPTION:' +
                escapeText([range(e), e.organization, e.description, e.url].filter(Boolean).join('\n')),
            'END:VEVENT',
        );
    }
    return new Response([...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n'), {
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Cache-Control': 'public, max-age=60',
        },
    });
}
