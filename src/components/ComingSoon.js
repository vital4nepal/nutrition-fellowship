import { t } from '../i18n/index.js';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SITE_TITLE, SectionTitle, textLink, useDocumentTitle } from './ui';

/** The body of an inner page that has no content yet. */
const ComingSoon = ({ title }) => {
    useDocumentTitle(title, t('comingDescription').replace('{title}', title).replace('{site}', SITE_TITLE));

    return (
        <>
            <Link
                to="/"
                className={
                    'inline-flex min-h-11 items-center gap-2 font-semibold text-green ' + textLink
                }
            >
                <ArrowLeft size={18} aria-hidden="true" />
                {t('backToHome')}
            </Link>
            <SectionTitle as="h1" className="mt-4">
                {title}
            </SectionTitle>
            <p className="mt-4 text-sub text-ink">{t('comingSoon')}</p>
        </>
    );
};

export default ComingSoon;
