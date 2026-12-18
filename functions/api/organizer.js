import { handler, json, check, privateRow } from '../_calendar.js';
import { today, ad } from '../../src/calendar/dates.js';

const encoder = new TextEncoder();
const cookie = '__Host-nfn=';
const sessionCookie = (value, seconds) => ({
    'Set-Cookie': cookie + value + '; Path=/; Max-Age=' + seconds + '; Secure; HttpOnly; SameSite=Lax',
});
async function digest(secret, value) {
    const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign'],
    );
    return btoa(
        String.fromCharCode(
            ...new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value))),
        ),
    );
}

async function sendCode(request, env, { email, token }, now) {
    const { DB, OTP_SECRET, TURNSTILE_SECRET, RESEND_API_KEY, MAIL_FROM } = env;
    check(TURNSTILE_SECRET && RESEND_API_KEY && MAIL_FROM, 'Email sign-in is unavailable.', 503);
    check(
        typeof email === 'string' &&
            email.length <= 254 &&
            /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email),
        'Enter a valid email.',
    );
    email = email.toLowerCase();
    check(typeof token === 'string' && token.length <= 2048);
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method: 'POST',
        body: new URLSearchParams({ secret: TURNSTILE_SECRET, response: token }),
    });
    const proof = await response.json();
    check(
        proof.success &&
            proof.hostname === new URL(request.url).hostname &&
            proof.action === 'organizer',
        'Security check failed. Try again.',
        403,
    );
    const ip = await digest(OTP_SECRET, 'ip:' + request.headers.get('CF-Connecting-IP'));
    const id = crypto.randomUUID();
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
    const hash = await digest(OTP_SECRET, id + code);
    const [, , result] = await DB.batch([
        DB.prepare('DELETE FROM challenges WHERE created<=?').bind(now - 3600000),
        DB.prepare('DELETE FROM sessions WHERE expires<=?').bind(now),
        DB.prepare(
            `INSERT INTO challenges(id,email,ip,digest,created) SELECT ?,?,?,?,?
            WHERE NOT EXISTS(SELECT 1 FROM challenges WHERE email=? AND created>?)
            AND (SELECT count(*) FROM challenges WHERE email=?)<3
            AND (SELECT count(*) FROM challenges WHERE ip=?)<15`,
        ).bind(id, email, ip, hash, now, email, now - 60000, email, ip),
    ]);
    check(
        result.meta.changes,
        'Please wait before requesting another code. Limit of three per hour.',
        429,
    );
    const sent = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            from: MAIL_FROM,
            to: [email],
            subject: 'Nutrition Fellowship sign-in code',
            text: 'Your sign-in code is ' + code + '. It expires in 10 minutes. Do not share it.',
        }),
    });
    check(sent.ok, 'Email could not be sent. Try again later.', 502);
    return json({ id });
}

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
    const { DB, OTP_SECRET } = env;
    check(OTP_SECRET?.length >= 32, 'Sign-in is not configured.', 503);
    const { action, id, code, revision } = body;
    if (action === 'send') return sendCode(request, env, body, now);
    if (action === 'verify') {
        check(typeof id === 'string' && typeof code === 'string' && /^\d{6}$/.test(code));
        const hash = await digest(OTP_SECRET, id + code);
        const row = await DB.prepare(
            `UPDATE challenges SET attempts=CASE WHEN digest=? THEN 5 ELSE attempts+1 END
            WHERE id=? AND created>? AND attempts<5 RETURNING email,digest=? AS valid`,
        )
            .bind(hash, id, now - 600000, hash)
            .first();
        check(row?.valid, 'Invalid or expired code. Request a new one after five attempts.', 401);
        const value = crypto.randomUUID();
        await DB.prepare('INSERT INTO sessions VALUES(?,?,?)')
            .bind(await digest(OTP_SECRET, value), row.email, now + 86400000)
            .run();
        return json({ ok: true }, 200, sessionCookie(value, 86400));
    }
    const value = request.headers
        .get('Cookie')
        ?.split(/;\s*/)
        .find((c) => c.startsWith(cookie))
        ?.slice(cookie.length);
    const hash = await digest(OTP_SECRET, value || '');
    if (action === 'logout') {
        await DB.prepare('DELETE FROM sessions WHERE digest=?').bind(hash).run();
        return json({}, 200, sessionCookie('', 0));
    }
    const session =
        value &&
        (await DB.prepare('SELECT email FROM sessions WHERE digest=? AND expires>?')
            .bind(hash, now)
            .first());
    if (!session && request.method === 'GET') return json({ siteKey: env.TURNSTILE_SITE_KEY });
    check(session, 'Session expired. Reload to sign in.', 401);
    const { email } = session;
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
