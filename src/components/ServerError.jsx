import { t, useLanguage } from '../i18n/index.js';
import { ArrowLeft } from 'lucide-react';
import { Link } from './page';
import { SectionTitle, primaryButton, useDocumentTitle } from './ui';

/** The page for a failure on the server, such as a database that does not answer. */
export default function ServerError() {
    useLanguage();
    useDocumentTitle(t('thisPageDidNotLoad'));

    return (
        <>
            <SectionTitle as="h1">{t('thisPageDidNotLoad')}</SectionTitle>
            <p className="mt-4 max-w-[50ch] text-sub text-ink">{t('pleaseTryAgainInAMinute')}</p>
            <Link to="/" className={`mt-8 ${primaryButton}`}>
                <ArrowLeft size={18} aria-hidden="true" />
                {t('backToHome')}
            </Link>
        </>
    );
}
