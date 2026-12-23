import { handler, json } from '../_calendar.js';
import { feed } from '../_feed.js';

export const onRequestGet = handler(async (request, { DB }) => {
    const type = new URL(request.url).searchParams.get('feed');
    const { results } = await DB.prepare(
        'SELECT id,published,sequence,published_at,status FROM programs WHERE published IS NOT NULL',
    ).all();
    const events = results
        .map((row) => ({
            ...JSON.parse(row.published),
            id: row.id,
            sequence: row.sequence,
            published_at: row.published_at,
            cancelled: row.status === 'cancelled',
        }))
        .sort((a, b) => a.start.localeCompare(b.start));
    return type === 'all' || type === 'events'
        ? feed(events, type === 'all')
        : json(events.filter((e) => !e.cancelled));
});
