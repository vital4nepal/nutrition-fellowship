import { t } from '../i18n/index.js';
import { BackLink, SITE_TITLE, SectionTitle, useDocumentTitle } from './ui';

/** The body of an inner page that has no content yet. */
const ComingSoon = ({ title }) => {
    useDocumentTitle(title, t('comingDescription').replace('{title}', title).replace('{site}', SITE_TITLE));

    return (
        <>
            <BackLink />
            <SectionTitle as="h1" className="mt-4">
                {title}
            </SectionTitle>
            <p className="mt-4 text-sub text-ink">{t('comingSoon')}</p>
        </>
    );
};

export default ComingSoon;
