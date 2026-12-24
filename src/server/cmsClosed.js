/**
 * True for a CMS address on workers.dev. The first visitor of a new CMS becomes its admin, so the CMS opens only
 * on the real domain. The uploaded photos stay open, because the pages show them.
 */
export function cmsClosed(address) {
    const { hostname, pathname } = new URL(address);
    if (!hostname.endsWith('.workers.dev') || pathname.startsWith('/_emdash/api/media/file/')) {
        return false;
    }
    try {
        return /^\/*_emdash/i.test(decodeURIComponent(pathname));
    } catch {
        // A broken address is no page of the site.
        return true;
    }
}
