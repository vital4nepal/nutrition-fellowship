import { useSyncExternalStore } from 'react';
import en from './en.js';
import ne from './ne.js';

// The visitor's language: 'ad' is English, 'bs' is नेपाली with the Bikram Sambat calendar.
// The navbar switch sets it; every reader updates at once. The choice stays in a cookie, so the
// server sends the page in that language. src/layouts/Layout.astro moves a choice from before the cookie into it.
export const LANGUAGE_KEY = 'calendar-mode';
export const YEAR_SECONDS = 365 * 24 * 60 * 60;
const listeners = new Set();
const onPage = typeof document !== 'undefined';

// The server sets the html lang, so the first render in the browser matches the server's HTML.
let current = onPage && document.documentElement.lang === 'ne' ? 'bs' : 'ad';

/** The language of this page, or of this request on the server. src/server/request.js holds the request. */
export const language = () => (onPage ? current : (globalThis.nfRequest?.()?.language ?? current));

/** @param {keyof typeof en} key */
export function t(key) {
    return language() === 'bs' ? ne[key] : en[key];
}

export function setLanguage(next) {
    current = next === 'bs' ? 'bs' : 'ad';
    if (onPage) {
        document.documentElement.lang = current === 'bs' ? 'ne' : 'en';
        document.cookie = `${LANGUAGE_KEY}=${current}; path=/; max-age=${YEAR_SECONDS}; samesite=lax`;
    }
    try {
        localStorage.setItem(LANGUAGE_KEY, current);
    } catch {
        // Storage may be disabled; the cookie still holds the choice.
    }
    listeners.forEach((listener) => listener());
}

// Back and Forward can bring back a page as it was, before the visitor changed the language on another page.
if (onPage) {
    window.addEventListener('pageshow', (event) => {
        const saved = document.cookie.match(new RegExp(`(?:^|; )${LANGUAGE_KEY}=(ad|bs)`))?.[1];
        if (event.persisted && saved && saved !== current) {
            setLanguage(saved);
        }
    });
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useLanguage() {
    return useSyncExternalStore(subscribe, language, language);
}

/** A CMS entry in the visitor's language. A text with no Nepali version stays in English. */
export const localize = (entry) => (entry?.ne && language() === 'bs' ? { ...entry, ...entry.ne } : entry);
