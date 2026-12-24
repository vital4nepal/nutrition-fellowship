import { range } from './dates.js';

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

// Both Google and iCalendar use exclusive end dates for all-day entries.
export function calendarDates(e) {
    if (e.from) return [time(e.start, e.from), time(e.end, e.to)];
    const nextDay = new Date(Date.parse(e.end) + 86400000);
    return [e.start.replaceAll('-', ''), stamp(nextDay).slice(0, 8)];
}

const summary = (e) => (e.timeframe ? e.title + ' (' + e.timeframe + ')' : e.title);
const description = (e) =>
    [e.timeframe || range(e), e.organization, e.description, e.url].filter(Boolean).join('\n');

export function googleEvent(e) {
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: summary(e),
        dates: calendarDates(e).join('/'),
        // A CMS entry with no place has no `location`.
        location: e.location || '',
        details: description(e),
    });
    return 'https://calendar.google.com/calendar/render?' + params;
}

export function calendarFile(events, name) {
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Nutrition Fellowship//Nepal//EN',
        'X-WR-CALNAME:' + escapeText(name),
    ];
    for (const e of events) {
        const [start, end] = calendarDates(e);
        const type = e.from ? ':' : ';VALUE=DATE:';
        lines.push(
            'BEGIN:VEVENT',
            'UID:' + e.id + '@nutfellowship.com',
            'DTSTAMP:' + stamp(new Date(e.published_at || Date.UTC(2026, 3, 14))),
            'SEQUENCE:' + (e.sequence || 0),
            'DTSTART' + type + start,
            'DTEND' + type + end,
            ...(e.timeframe ? ['TRANSP:TRANSPARENT'] : []),
            'STATUS:' + (e.cancelled ? 'CANCELLED' : e.timeframe ? 'TENTATIVE' : 'CONFIRMED'),
            'SUMMARY:' + escapeText(summary(e)),
            'LOCATION:' + escapeText(e.location || ''),
            'DESCRIPTION:' + escapeText(description(e)),
            'END:VEVENT',
        );
    }
    return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
