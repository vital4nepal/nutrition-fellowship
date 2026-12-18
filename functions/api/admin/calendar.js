import { createRemoteJWKSet, jwtVerify } from 'jose';
import { handler, json, check, privateRow } from '../../_calendar.js';

export const onRequest = handler(async (request, { DB, ACCESS_ISSUER, ACCESS_AUD }, body, now) => {
    const token = request.headers.get('Cf-Access-Jwt-Assertion');
    check(token && ACCESS_ISSUER && ACCESS_AUD, 'Administrator access required.', 403);
    const keys = createRemoteJWKSet(new URL('/cdn-cgi/access/certs', ACCESS_ISSUER));
    const auth = await jwtVerify(token, keys, {
        issuer: ACCESS_ISSUER,
        audience: ACCESS_AUD,
        algorithms: ['RS256'],
        requiredClaims: ['exp', 'email'],
    }).catch(() => null);
    check(auth?.payload.email, 'Administrator access required.', 403);
    if (request.method === 'POST') {
        const { id, revision, action, note = '' } = body;
        check(
            ['approved', 'rejected', 'cancelled'].includes(action) &&
                typeof note === 'string' &&
                note.length <= 500,
        );
        check(action !== 'rejected' || note.trim(), 'Please give the organizer a reason.');
        const updated = await DB.prepare(
            `UPDATE programs SET status=?, reviewer=?, note=?, updated=?,
            published=CASE WHEN ?='approved' THEN draft ELSE published END,
            sequence=sequence+(?<>'rejected'), published_at=CASE WHEN ?='rejected' THEN published_at ELSE ? END,
            revision=revision+1 WHERE id=? AND revision=? AND
            ((?='cancelled' AND published IS NOT NULL AND status!='cancelled') OR
             (?!='cancelled' AND status='pending')) RETURNING id`,
        )
            .bind(
                action,
                auth.payload.email,
                note,
                now,
                action,
                action,
                action,
                now,
                id,
                revision,
                action,
                action,
            )
            .first();
        check(updated, 'This submission changed. Reload to review it again.', 409);
    }
    const { results } = await DB.prepare('SELECT * FROM programs ORDER BY updated DESC').all();
    return json(results.map(privateRow));
});
