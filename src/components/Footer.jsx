import { email, emailHref, socials } from '../data/site';
import { t, useLanguage } from '../i18n/index.js';
import { openCookieSettings } from './CookieBanner';
import { Link } from './page';
import { SiteLink, SubTitle, container, underlineLink } from './ui';

const usefulLinks = [
    { href: '/nutrition-dashboard', get label() { return t('nutritionDashboard'); } },
    { href: '/resources', get label() { return t('resources'); } },
    { href: 'http://www.nnfsp.gov.np/', get label() { return t('nepalNutritionAndFoodSecurityPortal'); } },
];

export default function Footer() {
    useLanguage();

    return (
        <footer
            data-section="footer"
            className="bg-deep text-paper [--nf-green:theme(colors.paper)]"
        >
            {/* The space at the bottom keeps the chat button off the last line. */}
            <div className={`${container} py-14 md:pb-20`}>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-y-10">
                    <div className="md:col-span-2 lg:col-span-5">
                        <img
                            src="/nf-logo-128.png"
                            width="128"
                            height="128"
                            alt="Nutrition Fellowship"
                            className="h-16 w-auto"
                        />
                        <p className="mt-4 max-w-[60ch] text-ui">
                            {t('boundByPurposeUnitedForNutrition')}
                            <br />{t('aFellowshipToNourishGenerations')}
                        </p>
                    </div>

                    <div className="lg:col-span-3 lg:col-start-7">
                        <SubTitle as="h2" tone="text-inherit">
                            {t('usefulLinks')}
                        </SubTitle>
                        <ul className="mt-2">
                            {usefulLinks.map((link) => (
                                <li key={link.href}>
                                    <SiteLink
                                        href={link.href}
                                        className={`flex min-h-11 items-center text-meta ${underlineLink}`}
                                    >
                                        {link.label}
                                    </SiteLink>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="lg:col-span-3">
                        <SubTitle as="h2" tone="text-inherit">
                            {t('getInTouch')}
                        </SubTitle>
                        <div className="flex items-center mt-2 gap-3">
                            {socials.map((social) => (
                                <a
                                    key={social.name}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={social.name}
                                    className={
                                        'flex h-11 w-11 items-center justify-center ' +
                                        'transition-colors border border-paper/30 ' +
                                        'hover:border-paper'
                                    }
                                >
                                    <svg
                                        viewBox={social.viewBox}
                                        fill="currentColor"
                                        aria-hidden="true"
                                        className="h-[18px] overflow-visible"
                                    >
                                        <path d={social.path} />
                                    </svg>
                                </a>
                            ))}
                        </div>
                    </div>
                </div>

                <div
                    className={
                        'mt-10 flex flex-col gap-2 border-t border-paper/20 pt-6 text-meta ' +
                        'md:flex-row md:items-center md:justify-between md:gap-8'
                    }
                >
                    <p className="flex flex-wrap items-center gap-x-1">
                        {t('questionsEmailUsAt')}
                        <a href={emailHref} className={`flex min-h-11 items-center ${underlineLink}`}>
                            {email}
                        </a>
                    </p>
                    <div className="flex flex-col gap-2 md:items-end md:text-right">
                        <div className="flex flex-wrap gap-x-6 md:justify-end">
                            <Link to="/privacy" className={`flex min-h-11 items-center ${underlineLink}`}>
                                {t('privacyPolicy')}
                            </Link>
                            <button
                                type="button"
                                onClick={openCookieSettings}
                                className={`flex min-h-11 items-center ${underlineLink}`}
                            >
                                {t('cookieSettings')}
                            </button>
                        </div>
                        <p>
                            {/* UTC, so the server and the browser agree on the year at New Year. */}
                            {t('copyright')} {new Date().getUTCFullYear()} SidArt Foundation.
                            <br />
                            {t('allRightsReserved')}
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
