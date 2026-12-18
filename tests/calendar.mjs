import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { onRequest as organizer } from '../functions/api/organizer.js';
import { onRequest as admin } from '../functions/api/admin/calendar.js';
import { onRequestGet as calendar } from '../functions/api/calendar.js';
import { ad, bs, length, today } from '../src/calendar/dates.js';
import { feed } from '../functions/_feed.js';

test('BS month boundaries and holiday anchors', () => {
    assert.equal(ad(2083, 0), '2026-04-14');
    assert.equal(ad(2083, 5, 31), '2026-10-17');
    assert.equal(ad(2083, 6, 22), '2026-11-08');
    assert.equal(ad(2083, 10, 22), '2027-03-06');
    for (let year = 2082; year <= 2089; year++)
        for (let month = 0; month < 12; month++) {
            for (let date = 1; date <= length(year, month); date++) {
                const d = bs(ad(year, month, date));
                assert.deepEqual([d.year, d.month, d.date], [year, month, date]);
            }
        }
});
test('feed handles Nepal midnight, all-day ranges, UTF-8 and injected lines', async () => {
    const text = await feed(
        [
            {
                id: 'test',
                title: 'test\nATTENDEE:bad',
                location: 'Nepal',
                start: '2026-04-14',
                end: '2026-04-14',
                from: '01:00',
                to: '02:00',
            },
        ],
        true,
    ).text();
    assert.match(text, /DTSTART:20260413T191500Z/);
    assert.match(text, /DTSTART;VALUE=DATE:20261017\r\nDTEND;VALUE=DATE:20261024/);
    assert(!text.includes('\nATTENDEE:'));
    assert(text.split('\r\n').every((s) => Buffer.byteLength(s) <= 75));
});
test('OTP, private review, revisions and cancellation', async (t) => {
    const sql = new DatabaseSync(':memory:');
    sql.exec(readFileSync('migrations/0001_calendar.sql', 'utf8'));
    const DB = {
        prepare(query) {
            const stmt = sql.prepare(query);
            let params = [];
            return {
                bind(...args) {
                    params = args;
                    return this;
                },
                first: () => stmt.get(...params),
                run: () => ({ meta: stmt.run(...params) }),
                all: () => ({ results: stmt.all(...params) }),
            };
        },
        batch: (queries) => queries.map((q) => q.run()),
    };
    const env = {
        DB,
        OTP_SECRET: 'x'.repeat(32),
        TURNSTILE_SECRET: 'secret',
        RESEND_API_KEY: 'test',
        MAIL_FROM: 'example',
        ACCESS_AUD: 'aud',
        ACCESS_ISSUER: 'https://example.cloudflareaccess.com',
    };
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const jwt = await new SignJWT({ email: 'admin@example.org' })
        .setProtectedHeader({ alg: 'RS256', kid: '1' })
        .setIssuer(env.ACCESS_ISSUER)
        .setAudience('aud')
        .setExpirationTime('1h')
        .sign(privateKey);
    let code;
    t.mock.method(globalThis, 'fetch', async (url, opts) => {
        if (String(url).includes('/certs'))
            return Response.json({ keys: [{ ...(await exportJWK(publicKey)), kid: '1' }] });
        if (String(url).includes('turnstile'))
            return Response.json({
                success: opts.body.get('response') === 'ok',
                action: 'organizer',
                hostname: 'example.org',
            });
        code = JSON.parse(opts.body).text.match(/\d{6}/)[0];
        return Response.json({});
    });
    const origin = 'https://example.org';
    function call(fn, body, headers = {}, path = '/') {
        return fn({
            env,
            request: new Request(origin + path, {
                method: body ? 'POST' : 'GET',
                headers: { origin, 'Content-Type': 'application/json', ...headers },
                body: JSON.stringify(body),
            }),
        });
    }
    const send = { action: 'send', email: 'owner@example.org', token: 'ok' };
    assert.equal((await call(organizer, { ...send, token: 'bad' })).status, 403);
    const { id } = await (await call(organizer, send)).json();
    assert.equal((await call(organizer, send)).status, 429);
    const verify = { action: 'verify', id, code };
    const cookie = (await call(organizer, verify)).headers.get('set-cookie').split(';')[0];
    assert.equal((await call(organizer, verify)).status, 401);
    const event = {
        start: today(),
        end: today(),
        title: 'Private draft',
        location: 'Kathmandu',
        organization: 'Fellowship',
    };
    const submit = { action: 'submit', event };
    assert.equal((await call(organizer, submit)).status, 401);
    assert.equal(
        (await call(organizer, submit, { cookie, origin: 'https://evil.example' })).status,
        403,
    );
    const {
        items: [row],
    } = await (await call(organizer, submit, { cookie })).json();
    const approve = { action: 'approved', id: row.id, revision: 1 };
    assert.equal((await call(admin, approve, { cookie })).status, 403);
    assert.deepEqual(await (await call(calendar)).json(), []);
    const access = { 'Cf-Access-Jwt-Assertion': jwt };
    assert.equal((await call(admin, approve, access)).status, 200);
    assert.equal((await call(admin, approve, access)).status, 409);
    const visible = async () => (await call(calendar)).json();
    assert.equal((await visible())[0].email, undefined);
    assert.equal(
        (
            await call(
                organizer,
                { ...submit, id: row.id, revision: 2, event: { ...event, title: 'New draft' } },
                { cookie },
            )
        ).status,
        200,
    );
    assert.equal((await visible())[0].title, event.title);
    assert.equal(
        (await call(admin, { ...approve, revision: 3, action: 'rejected', note: 'Fix date' }, access))
            .status,
        200,
    );
    assert.equal((await visible())[0].title, event.title);
    assert.equal(
        (await call(admin, { ...approve, revision: 4, action: 'cancelled' }, access)).status,
        200,
    );
    assert.deepEqual(await visible(), []);
    const ics = await (await call(calendar, undefined, {}, '/?feed=events')).text();
    assert.match(ics, /STATUS:CANCELLED/);
    assert(!ics.includes('New draft') && !ics.includes(send.email));
});
