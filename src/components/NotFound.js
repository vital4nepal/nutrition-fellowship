import { t } from '../i18n/index.js';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { SectionTitle, primaryButton, textLink, useDocumentTitle } from './ui';

// Hash links use <a>, so ScrollToHash lands them on the section.
const suggestions = [
    { href: '/#dashboard', get label() { return t('studentPulseSurvey'); } },
    { href: '/#d4n', get label() { return t('d4n2026LearningLab'); } },
    { href: '/#initiatives', get label() { return t('projectsAndInitiatives'); } },
    { href: '/contact', get label() { return t('contactUs'); } },
];

const NotFound = () => {
    useDocumentTitle(t('pageNotFound'));

    return (
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
            <div className="lg:col-span-7">
                <p
                    aria-hidden="true"
                    className={
                        'animate-rise font-serif text-numeral font-semibold ' +
                        'leading-none text-line lg:text-numeral-lg'
                    }
                >
                    404
                </p>
                <SectionTitle as="h1" className="mt-4 animate-rise [animation-delay:80ms]">
                    {t('thisPageDoesNotExist')}
                </SectionTitle>
                <p
                    className={
                        'mt-4 max-w-[50ch] animate-rise text-sub text-ink ' +
                        '[animation-delay:160ms]'
                    }
                >
                    {t('theLinkMayBeOldOrThe')}
                </p>
                <Link
                    to="/"
                    className={`mt-8 animate-rise [animation-delay:240ms] ${primaryButton}`}
                >
                    <ArrowLeft size={18} aria-hidden="true" />
                    {t('backToHome')}
                </Link>
            </div>
            <nav aria-label={t('popularPages')} className="lg:col-span-5">
                <p className="font-semibold text-ink">{t('orGoStraightTo')}</p>
                <ul className="nf-stagger mt-3 border-t border-line">
                    {suggestions.map(({ href, label }) => (
                        <li key={href}>
                            <a
                                href={href}
                                className={
                                    'group flex min-h-14 items-center justify-between ' +
                                    'border-b border-line text-body font-medium ' +
                                    textLink
                                }
                            >
                                {label}
                                <ArrowRight
                                    size={18}
                                    aria-hidden="true"
                                    className="transition-transform group-hover:translate-x-1"
                                />
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
};

export default NotFound;
