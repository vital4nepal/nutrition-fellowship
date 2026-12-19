import { calendarFile } from '../src/calendar/export.js';
import { holidays } from '../src/calendar/holidays.js';
import { scheduledPrograms } from '../src/calendar/schedule.js';

export function feed(events, includeHolidays) {
    const byId = new Map(scheduledPrograms.map((e) => [e.id, e]));
    for (const e of events) byId.set(e.id, e);
    const merged = [...byId.values()];
    const name = 'Nutrition Fellowship' + (includeHolidays ? ' + Nepal holidays' : '');
    const body = calendarFile(includeHolidays ? merged.concat(holidays) : merged, name);
    return new Response(body, {
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Cache-Control': 'public, max-age=60',
        },
    });
}
