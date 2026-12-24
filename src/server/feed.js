import { calendarFile } from '../calendar/export.js';
import { holidays } from '../calendar/holidays.js';

/** The .ics feed: the CMS calendar and the approved submissions. A program with no fixed dates stays out. */
export function feed(programs, submissions, includeHolidays) {
    const byId = new Map(programs.filter((e) => !e.tentative).map((e) => [e.id, e]));
    for (const e of submissions) byId.set(e.id, e);
    const merged = [...byId.values()].map((e) => ({ ...e, location: e.location ?? '' }));
    const name = 'Nutrition Fellowship' + (includeHolidays ? ' + Nepal holidays' : '');
    const body = calendarFile(includeHolidays ? merged.concat(holidays) : merged, name);
    return new Response(body, {
        headers: {
            'Content-Type': 'text/calendar; charset=utf-8',
            'Cache-Control': 'public, max-age=60',
        },
    });
}
