import pageMeta from '../data/pageMeta.js';
import { siteUrl } from '../data/site.js';
import { getContent } from '../server/content.js';

/** Every public page. A new event or resource in the CMS is in the list at once. */
export async function GET({ url }) {
    const [resources, events] = await Promise.all(['resources', 'events'].map((name) => getContent(name, url)));
    const paths = [
        '/',
        ...Object.keys(pageMeta),
        ...resources.map(({ id }) => `/resources/${encodeURIComponent(id)}`),
        ...events.map(({ id }) => `/events/${encodeURIComponent(id)}`),
    ];
    const lines = paths.map((path) => `  <url><loc>${siteUrl}${path}</loc></url>`);
    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${lines.join('\n')}
</urlset>
`;
    return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
