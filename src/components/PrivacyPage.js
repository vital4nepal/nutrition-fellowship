import { t, useLanguage } from '../i18n/index.js';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { privacySections } from '../data/privacy';
import { email } from '../data/site';
import { SectionTitle, SubTitle, textLink, useDocumentTitle } from './ui';

/** /privacy. The policy text is English only. A Nepali reader sees a note that says so. */
function PrivacyPage() {
    const language = useLanguage();
    useDocumentTitle(t('privacyPolicy'), t('privacyPolicyDescription'));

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
            <article className="mt-4 max-w-[70ch]">
                <SectionTitle as="h1" className="animate-rise">
                    {t('privacyPolicy')}
                </SectionTitle>
                {language === 'bs' && <p className="mt-4 text-body text-ink">{t('privacyEnglishOnly')}</p>}
                <div lang="en" className="mt-8 space-y-10">
                    {privacySections.map(({ title, paragraphs = [], items = [] }) => (
                        <section key={title}>
                            <SubTitle as="h2">{title}</SubTitle>
                            {paragraphs.map((text) => (
                                <p key={text} className="mt-3 text-body text-ink">
                                    {text.replace('{email}', email)}
                                </p>
                            ))}
                            {items.length > 0 && (
                                <ul className="mt-3 list-disc space-y-2 pl-6 text-body text-ink">
                                    {items.map((text) => (
                                        <li key={text}>{text}</li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}
                </div>
            </article>
        </>
    );
}

export default PrivacyPage;
