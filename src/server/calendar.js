export const json = (body, status = 200, headers = {}) =>
    Response.json(body, {
        status,
        headers: {
            'Cache-Control': 'no-store',
            'X-Robots-Tag': 'noindex',
            ...headers,
        },
    });
export function check(condition, message = 'Invalid request.', status = 400) {
    if (!condition) throw json({ error: message }, status);
}
export function handler(run) {
    return async ({ request, env }) => {
        try {
            check(env.DB, 'Calendar service is not configured.', 503);
            let body = {};
            if (request.method !== 'GET') {
                check(
                    request.method === 'POST' &&
                        request.headers.get('Origin') === new URL(request.url).origin &&
                        request.headers.get('Content-Type') === 'application/json',
                    'Invalid origin or method.',
                    403,
                );
                const text = await request.text();
                check(text.length <= 12000);
                body = JSON.parse(text);
                check(body && typeof body === 'object');
            }
            return await run(request, env, body, Date.now());
        } catch (err) {
            if (err instanceof Response) return err;
            console.error('Calendar request failed', err.name);
            return json({ error: 'Calendar service unavailable. Please try again later.' }, 503);
        }
    };
}
export function privateRow({ id, email, status, draft, revision, note, published }) {
    return { id, email, status, revision, note, event: JSON.parse(draft), live: JSON.parse(published) };
}
