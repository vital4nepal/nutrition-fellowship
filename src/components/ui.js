import { t } from '../i18n/index.js';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { homeDescription, siteUrl } from '../data/site';

export const SITE_TITLE = 'Nutrition Fellowship';

export const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const headTag = (selector) => document.head.querySelector(selector);

// Sets the tab title to "page | site". A `description` also sets the description meta and canonical
// link. The cleanup sets the home values. The server fills these tags for the landing page, so the
// first values in the document are not always the home values.
export function useDocumentTitle(page, description) {
    const { pathname } = useLocation();

    useEffect(() => {
        if (!page) {
            return undefined;
        }
        const meta = headTag('meta[name="description"]');
        const canonical = headTag('link[rel="canonical"]');

        document.title = `${page} | ${SITE_TITLE}`;
        if (description) {
            meta.content = description;
            canonical.href = `${siteUrl}${pathname.replace(/\/$/, '')}`;
        }
        return () => {
            document.title = SITE_TITLE;
            meta.content = homeDescription;
            canonical.href = `${siteUrl}/`;
        };
    }, [page, description, pathname]);
}

export const container = 'mx-auto max-w-content px-4 lg:px-6';
export const underlineLink = 'underline-offset-4 transition-colors hover:underline';
export const textLink = `${underlineLink} hover:text-green`;
export const primaryButton =
    'inline-flex min-h-11 items-center gap-2 bg-green px-6 font-semibold text-paper ' +
    'transition-colors hover:bg-deep';
export const outlineButton =
    'inline-flex min-h-11 items-center gap-2 border border-green px-6 font-semibold text-green ' +
    'transition-colors hover:bg-green hover:text-paper';
// For a title in a link row. The row carries `group`, so the whole row is the hover target.
export const groupTitleLink =
    'underline-offset-4 transition-colors group-hover:text-green group-hover:underline';
// On a phone the page h1 is one step above a section h2. From lg both use the display size.
const titleSizes = {
    page: 'text-title lg:text-display',
    section: 'text-title-sm lg:text-display',
    sidebar: 'text-sub',
};

/** The first line of an inner page. It sits at the top left, above the page title. */
export function BackLink({ to = '/', children = t('backToHome') }) {
    return (
        <Link
            to={to}
            className={'inline-flex min-h-11 items-center gap-2 font-semibold text-green ' + textLink}
        >
            <ArrowLeft size={18} aria-hidden="true" />
            {children}
        </Link>
    );
}

/** A site route opens without a reload. Any other address is an outside link. */
export function SiteLink({ href, children, ...props }) {
    return href.startsWith('/') ? (
        <Link to={href} {...props}>
            {children}
        </Link>
    ) : (
        <a href={href} {...props}>
            {children}
        </a>
    );
}

// `name` is the data-section value the screenshots key on.
export function Section({
    name,
    id,
    bordered = true,
    padding = 'py-12 lg:py-16',
    className = '',
    children,
}) {
    return (
        <section
            data-section={name}
            id={id}
            className={bordered ? 'border-t border-line' : undefined}
        >
            <div className={`${container} ${padding} ${className}`}>{children}</div>
        </section>
    );
}

export function SectionTitle({
    as: Tag = 'h2',
    size = Tag === 'h1' ? 'page' : 'section',
    children,
    className = '',
}) {
    return <Tag className={`${titleSizes[size]} text-green ${className}`}>{children}</Tag>;
}

export function SubTitle({ as: Tag = 'h3', tone = 'text-ink', children, className = '' }) {
    return <Tag className={`text-sub ${tone} ${className}`}>{children}</Tag>;
}
