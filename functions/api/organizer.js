import { handler, json, check, privateRow } from '../_calendar.js';
import { verifyClerkUser } from '../_clerk.js';
import { today, ad } from '../../src/calendar/dates.js';

function validLink(value) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
        return false;
    }
}

function validate(data) {
    const event = {};
    for (const [key, max] of Object.entries({
        title: 150,
        organization: 150,
        location: 200,
        description: 1500,
        url: 500,
        start: 10,
        end: 10,
        from: 5,
        to: 5,
    })) {
        const value = data?.[key] ?? '';
        check(
            typeof value === 'string' && value.length <= max && !/[\x00-\x08\x0b-\x1f]/.test(value),
            'Invalid ' + key,
        );
        event[key] = value.trim();
    }
    const { title, organization, location, start, end, from, to, url } = event;
    check(title && organization && location, 'Enter the program, organization and location.');
    const valid = (d) =>
        /^\d{4}-\d\d-\d\d$/.test(d) &&
        Number.isFinite(Date.parse(d)) &&
        new Date(d).toISOString().startsWith(d);
    check(
        valid(start) && valid(end) && start >= today() && end >= start && end < ad(2090, 0),
        'Check the event dates.',
    );
    const clock = (t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
    check(
        (!from && !to) || (clock(from) && clock(to) && start + from < end + to),
        'Enter both times in chronological order or leave both blank.',
    );
    check(!url || (/^https:\/\//i.test(url) && validLink(url)), 'Use a valid HTTPS link.');
    return JSON.stringify(event);
}

export const onRequest = handler(async (request, env, body, now) => {
    if (request.method === 'GET' && !request.headers.get('Authorization')) {
        return json({ publishableKey: env.CLERK_PUBLISHABLE_KEY || '' });
    }
    const { DB } = env;
    const { email } = await verifyClerkUser(request, env);
    const { action, id, revision } = body;
    if (action === 'submit') {
        const draft = validate(body.event);
        const row = id
            ? await DB.prepare(
                  `UPDATE programs SET draft=?,status='pending',note='',revision=revision+1,updated=?
            WHERE id=? AND email=? AND revision=? AND status!='cancelled' RETURNING id`,
              )
                  .bind(draft, now, id, email, revision)
                  .first()
            : await DB.prepare(
                  `INSERT INTO programs(id,email,draft,updated) SELECT ?,?,?,?
              WHERE (SELECT count(*) FROM programs WHERE email=? AND status='pending')<20 RETURNING id`,
              )
                  .bind(crypto.randomUUID(), email, draft, now, email)
                  .first();
        check(row, 'Reload to check your submissions. You can have up to 20 awaiting review.', 409);
    }
    const { results } = await DB.prepare('SELECT * FROM programs WHERE email=? ORDER BY updated DESC')
        .bind(email)
        .all();
    return json({ email, items: results.map(privateRow) });
});
