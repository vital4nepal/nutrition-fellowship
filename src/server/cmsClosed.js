// Astro decodes a path until it stops changing, up to 10 times. A check of a half-decoded path would miss the CMS.
function decoded(pathname) {
    let path = pathname;
    for (let i = 0; i < 10; i += 1) {
        const next = decodeURIComponent(path);
        if (next === path) {
            return path;
        }
        path = next;
    }
    throw new URIError('Encoded too many times');
}

/**
 * True for a CMS address on workers.dev. The first visitor of a new CMS becomes its admin, so the CMS opens only
 * on the real domain. The uploaded photos stay open, because the pages show them.
 */
export function cmsClosed(address) {
    const { hostname, pathname } = new URL(address);
    if (!/\.workers\.dev\.?$/.test(hostname)) {
        return false;
    }
    try {
        const path = decoded(pathname);
        // No page of the site has "_emdash" in its address, so any place in the path counts.
        return /_emdash/i.test(path) && !/^\/_emdash\/api\/media\/file\/(?!\.\.?$)[^/\\]+$/.test(path);
    } catch {
        // A broken address is no page of the site.
        return true;
    }
}
