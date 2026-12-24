import { t, useLanguage } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { applyConsent, readConsent, saveConsent, watchConsent } from '../data/consent';
import { Link } from './page';
import { container, outlineButton, textLink } from './ui';

export const COOKIE_SETTINGS_EVENT = 'nf-cookie-settings';

/** Opens the banner again, so a visitor can change the choice. The footer link calls it. */
export const openCookieSettings = () => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));

/**
 * Asks before Google Analytics loads. Accept and Decline look the same, so neither one is pushed.
 * A stored "granted" starts analytics at once, and a stored "denied" keeps it off.
 */
export default function CookieBanner() {
    useLanguage();
    // 'ask' when there is no choice yet, 'settings' when the visitor opened it, or false.
    const [open, setOpen] = useState(() => (readConsent() === null ? 'ask' : false));
    const banner = useRef(null);

    // The chat button, the chat panel and the phone menu read this height and stay above the banner.
    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const { style } = document.documentElement;
        const observer = new ResizeObserver(() =>
            style.setProperty('--nf-cookie-h', `${banner.current.offsetHeight}px`)
        );
        observer.observe(banner.current);
        return () => {
            observer.disconnect();
            style.removeProperty('--nf-cookie-h');
        };
    }, [open]);

    useEffect(() => {
        applyConsent(readConsent());
        const reopen = () => setOpen('settings');
        window.addEventListener(COOKIE_SETTINGS_EVENT, reopen);
        // Another tab can answer or withdraw, and a choice can expire while this tab stays open.
        const stopWatching = watchConsent((value) => {
            applyConsent(value);
            setOpen((why) => (value === null ? 'ask' : why === 'ask' ? false : why));
        });
        return () => {
            window.removeEventListener(COOKIE_SETTINGS_EVENT, reopen);
            stopWatching();
        };
    }, []);

    if (!open) {
        return null;
    }

    const choose = (value) => {
        saveConsent(value);
        applyConsent(value);
        setOpen(false);
    };

    return (
        <section
            ref={banner}
            aria-label={t('cookieBannerLabel')}
            data-section="cookie-banner"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-line-strong bg-paper"
        >
            <div className={`${container} flex flex-col gap-4 py-4 md:flex-row md:items-center md:justify-between md:gap-8`}>
                <p className="max-w-2xl text-meta text-ink">
                    {t('cookieNotice')}{' '}
                    <Link to="/privacy" className={`font-semibold text-green ${textLink}`}>
                        {t('cookiePolicyLink')}
                    </Link>
                </p>
                <div className="flex shrink-0 gap-3">
                    <button type="button" onClick={() => choose('denied')} className={`${outlineButton} justify-center`}>
                        {t('cookieDecline')}
                    </button>
                    <button type="button" onClick={() => choose('granted')} className={`${outlineButton} justify-center`}>
                        {t('cookieAccept')}
                    </button>
                </div>
            </div>
        </section>
    );
}
