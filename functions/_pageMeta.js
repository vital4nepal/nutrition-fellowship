import pages from './_pageMeta.json' with { type: 'json' };

const SITE = 'https://nutfellowship.com';

const escapeHtml = (text) =>
    text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The path without a trailing slash, so /join and /join/ share one entry.
export const pagePath = (pathname) => (pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname);

export const pageEntry = (pathname) => pages[pagePath(pathname)];

export const pagePaths = () => Object.keys(pages);

// Sets the value of one attribute in index.html. A missing tag throws, so a changed index.html shows in the tests.
function setAttribute(html, tag, attribute, value) {
    const pattern = new RegExp(`(${tag}[^>]*?${attribute}=")[^"]*(")`);
    if (!pattern.test(html)) {
        throw new Error(`index.html has no ${tag} with ${attribute}`);
    }
    return html.replace(pattern, (_, open, close) => open + value + close);
}

// Puts one page's title, description, canonical link and share-card text into index.html.
// Crawlers that do not run scripts read these tags, so each page needs its own before React loads.
export function withPageMeta(html, pathname, entry = pageEntry(pathname)) {
    if (!entry) {
        return html;
    }
    const title = escapeHtml(entry.title);
    const description = escapeHtml(entry.description);
    const url = `${SITE}${pagePath(pathname)}`;
    if (!/<title>[^<]*<\/title>/.test(html)) {
        throw new Error('index.html has no title');
    }
    let out = html.replace(/<title>[^<]*<\/title>/, () => `<title>${title}</title>`);
    out = setAttribute(out, '<meta\\s+name="description"', 'content', description);
    out = setAttribute(out, '<link rel="canonical"', 'href', url);
    out = setAttribute(out, '<meta property="og:url"', 'content', url);
    out = setAttribute(out, '<meta property="og:title"', 'content', title);
    out = setAttribute(out, '<meta property="og:description"', 'content', description);
    out = setAttribute(out, '<meta name="twitter:title"', 'content', title);
    out = setAttribute(out, '<meta name="twitter:description"', 'content', description);
    return out;
}
