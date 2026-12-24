import { defineMiddleware } from 'astro:middleware';
import { LANGUAGE_KEY } from './i18n/index.js';
import { withRequest } from './server/request.js';

// public/_headers covers the static files only, so the pages get their headers here.
const headers = {
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'X-Frame-Options': 'DENY',
    'Content-Security-Policy': "frame-ancestors 'none'",
    // Promote to Content-Security-Policy after the Report-Only run shows no violations on the live site.
    // Astro puts its small island loader in the page, so script-src needs 'unsafe-inline'.
    'Content-Security-Policy-Report-Only': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://*.googletagmanager.com",
        'frame-src https://challenges.cloudflare.com',
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' https://tile.openstreetmap.org https://*.google-analytics.com https://*.googletagmanager.com",
        "font-src 'self'",
        "connect-src 'self' https://api.web3forms.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    ].join('; '),
};

export const onRequest = defineMiddleware(async (context, next) => {
    // EmDash sets its own headers and language.
    if (context.url.pathname.startsWith('/_emdash')) {
        return next();
    }
    // The CMS gives a preview of a Nepali version the address /ne/events/..., and the site has no /ne pages.
    const preview = context.url.searchParams.has('_preview') && context.url.pathname.match(/^\/ne(\/(?:events|resources)\/[^/]+)$/)?.[1];
    const language = preview || context.cookies.get(LANGUAGE_KEY)?.value === 'bs' ? 'bs' : 'ad';
    context.locals.language = language;
    return withRequest({ language, pathname: preview || context.url.pathname }, async () => {
        const response = await (preview ? next(preview + context.url.search) : next());
        for (const [name, value] of Object.entries(headers)) {
            response.headers.set(name, value);
        }
        // The same address serves both languages, and an edit in the CMS must show on the next visit.
        if (response.headers.get('content-type')?.startsWith('text/html')) {
            response.headers.set('Cache-Control', 'private, no-cache');
        }
        return response;
    });
});
