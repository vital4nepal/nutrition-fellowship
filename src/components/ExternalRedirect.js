import { useEffect } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SITE_TITLE, SectionTitle, textLink, useDocumentTitle } from './ui';

/** Only an in-site click lands here. A direct visit is redirected by public/_redirects. */
function ExternalRedirect({ title, href }) {
    useDocumentTitle(title, `Opens the ${title} of the ${SITE_TITLE} on another site.`);
    useEffect(() => {
        window.location.replace(href);
    }, [href]);

    return (
        <>
            <SectionTitle as="h1">{title}</SectionTitle>
            <p className="mt-4 text-sub text-ink">Opening {title}.</p>
            <a
                href={href}
                className={
                    'mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-green ' +
                    textLink
                }
            >
                Open it now
                <ArrowUpRight size={18} aria-hidden="true" />
            </a>
        </>
    );
}

export default ExternalRedirect;
