import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { onRequest as organizer } from '../src/server/organizer.js';
import { onRequest as admin } from '../src/server/adminCalendar.js';
import { publicCalendar } from '../src/server/publicCalendar.js';
import { ad, bs, length, today } from '../src/calendar/dates.js';
import { feed } from '../src/server/feed.js';

const cmsProgram = { id: 'cms', title: 'CMS program', start: '2027-06-01', end: '2027-06-01' };
const calendar = publicCalendar(async () => [cmsProgram, { ...cmsProgram, id: 'window', title: 'Not final', tentative: true }]);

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
        [],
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

test('Clerk auth, private review, revisions and cancellation', async (t) => {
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
    const clerkHost = 'clerk.example.test';
    const env = {
        DB,
        CLERK_PUBLISHABLE_KEY: 'pk_test_' + btoa(clerkHost + '$'),
        CLERK_SECRET_KEY: 'sk_test_mock',
        ADMIN_EMAILS: 'admin@example.org',
    };
    const { privateKey, publicKey } = await generateKeyPair('RS256');
    const issuer = 'https://' + clerkHost;
    const origin = 'https://example.org';

    const makeJwt = (sub) =>
        new SignJWT({ azp: origin })
            .setProtectedHeader({ alg: 'RS256', kid: '1' })
            .setSubject(sub)
            .setIssuer(issuer)
            .setExpirationTime('1h')
            .sign(privateKey);

    const ownerJwt = await makeJwt('user_owner');
    const adminJwt = await makeJwt('user_admin');

    t.mock.method(globalThis, 'fetch', async (url) => {
        const u = String(url);
        if (u.includes('/.well-known/jwks.json')) {
            return Response.json({ keys: [{ ...(await exportJWK(publicKey)), kid: '1' }] });
        }
        if (u.endsWith('/v1/users/user_owner')) {
            return Response.json({
                primary_email_address_id: 'em_1',
                email_addresses: [
                    {
                        id: 'em_1',
                        email_address: 'owner@example.org',
                        verification: { status: 'verified' },
                    },
                ],
                public_metadata: {},
            });
        }
        if (u.endsWith('/v1/users/user_admin')) {
            return Response.json({
                primary_email_address_id: 'em_2',
                email_addresses: [
                    {
                        id: 'em_2',
                        email_address: 'admin@example.org',
                        verification: { status: 'verified' },
                    },
                ],
                public_metadata: {},
            });
        }
        throw new Error('Unexpected fetch: ' + u);
    });

    function call(fn, body, headers = {}, path = '/') {
        return fn({
            env,
            request: new Request(origin + path, {
                method: body ? 'POST' : 'GET',
                headers: { origin, 'Content-Type': 'application/json', ...headers },
                body: body ? JSON.stringify(body) : undefined,
            }),
        });
    }

    // Unauthenticated GET /api/organizer returns publishableKey
    const cfg = await (await call(organizer)).json();
    assert.equal(cfg.publishableKey, env.CLERK_PUBLISHABLE_KEY);

    const event = {
        start: today(),
        end: today(),
        title: 'Private draft',
        location: 'Kathmandu',
        organization: 'Fellowship',
    };
    const submit = { action: 'submit', event };

    // Unauthenticated submit fails 401; wrong origin fails 403
    assert.equal((await call(organizer, submit)).status, 401);
    const ownerAuth = { Authorization: 'Bearer ' + ownerJwt };
    assert.equal(
        (await call(organizer, submit, { ...ownerAuth, origin: 'https://evil.example' })).status,
        403,
    );

    const {
        items: [row],
    } = await (await call(organizer, submit, ownerAuth)).json();
    const approve = { action: 'approved', id: row.id, revision: 1 };

    // Non-admin cannot approve
    assert.equal((await call(admin, approve, ownerAuth)).status, 403);
    assert.deepEqual(await (await call(calendar)).json(), []);

    // Admin approves
    const adminAuth = { Authorization: 'Bearer ' + adminJwt };
    assert.equal((await call(admin, approve, adminAuth)).status, 200);
    assert.equal((await call(admin, approve, adminAuth)).status, 409);

    const visible = async () => (await call(calendar)).json();
    assert.equal((await visible())[0].email, undefined);

    // Owner submits a revision; previous approved version stays public until approved
    assert.equal(
        (
            await call(
                organizer,
                { ...submit, id: row.id, revision: 2, event: { ...event, title: 'New draft' } },
                ownerAuth,
            )
        ).status,
        200,
    );
    assert.equal((await visible())[0].title, event.title);

    // Admin rejects revision with note
    assert.equal(
        (await call(admin, { ...approve, revision: 3, action: 'rejected', note: 'Fix date' }, adminAuth))
            .status,
        200,
    );
    assert.equal((await visible())[0].title, event.title);

    // Admin cancels published event
    assert.equal(
        (await call(admin, { ...approve, revision: 4, action: 'cancelled' }, adminAuth)).status,
        200,
    );
    assert.deepEqual(await visible(), []);

    const ics = await (await call(calendar, undefined, {}, '/?feed=events')).text();
    assert.match(ics, /STATUS:CANCELLED/);
    assert(!ics.includes('New draft') && !ics.includes('owner@example.org'));
    // The feed also carries the CMS calendar, without the programs that have no fixed date.
    assert.match(ics, /SUMMARY:CMS program/);
    assert(!ics.includes('Not final'));
});
