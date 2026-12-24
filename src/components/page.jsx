/** The path of this page, or of this request on the server. */
export const usePathname = () =>
    typeof window === 'undefined' ? (globalThis.nfRequest?.()?.pathname ?? '/') : window.location.pathname;

/** A link to another page of the site. Each page is its own document. */
export function Link({ to, ...props }) {
    return <a href={to} {...props} />;
}
