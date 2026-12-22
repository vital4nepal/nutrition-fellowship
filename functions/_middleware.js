import { pageEntry, withPageMeta } from './_pageMeta.js';

// Runs only for the page paths that scripts/gen-redirects.mjs lists in build/_routes.json, plus /api.
// Pages does not apply _redirects to a request that a Function serves, so this serves the app shell itself.
export async function onRequest({ request, env, next }) {
    const url = new URL(request.url);
    const entry = pageEntry(url.pathname);
    if (!entry || (request.method !== 'GET' && request.method !== 'HEAD')) {
        return next();
    }
    // No visitor headers go along: a Range or If-None-Match header would return a part or a 304, not the whole page.
    const shell = await env.ASSETS.fetch(new Request(new URL('/', url)));
    if (shell.status !== 200) {
        return next();
    }
    const html = withPageMeta(await shell.text(), url.pathname, entry);
    const headers = new Headers(shell.headers);
    headers.delete('content-length');
    headers.delete('etag');
    headers.set('content-type', 'text/html; charset=utf-8');
    headers.set('cache-control', 'no-cache');
    return new Response(request.method === 'HEAD' ? null : html, { status: 200, headers });
}
