// The visitor's analytics choice. Nothing from Google loads until the choice is "granted".
// public/ga.js defines window.nfAnalytics, and this file tells it what the visitor chose.
const KEY = 'nf-analytics-consent';
// Ask again after one year, as regulators advise.
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

// Holds the choice for this page view when the browser refuses to store it.
let sessionChoice = null;

/** 'granted', 'denied', or null when the visitor has not chosen or the choice is a year old. */
export function readConsent(now = Date.now()) {
    if (sessionChoice) {
        return sessionChoice;
    }
    try {
        const { value, at } = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {};
        const known = value === 'granted' || value === 'denied';
        // A stamp in the future (a clock change or a damaged value) never counts as a valid choice.
        const fresh = Number.isFinite(at) && at <= now && now - at < MAX_AGE_MS;
        return known && fresh ? value : null;
    } catch {
        return null;
    }
}

/**
 * Stores the choice. When the browser refuses the write, the old choice is removed so that a
 * stored "granted" cannot come back on reload, and the choice holds for this page view.
 */
export function saveConsent(value, now = Date.now()) {
    sessionChoice = null;
    try {
        localStorage.setItem(KEY, JSON.stringify({ value, at: now }));
    } catch {
        sessionChoice = value;
        try {
            localStorage.removeItem(KEY);
        } catch {
            // Storage is blocked. Nothing stored can come back on reload.
        }
    }
}

/** Starts or stops Google Analytics to match the choice. A null choice stops it. */
export function applyConsent(value) {
    const analytics = typeof window === 'undefined' ? undefined : window.nfAnalytics;
    if (value === 'granted') {
        analytics?.enable();
    } else {
        analytics?.disable();
    }
}

/**
 * Calls `onChange` with the current choice when another tab changes it, when this tab returns to
 * the front, and when it gains focus. Returns a function that removes the listeners.
 */
export function watchConsent(onChange) {
    const recheck = () => onChange(readConsent());
    window.addEventListener('storage', recheck);
    window.addEventListener('focus', recheck);
    document.addEventListener('visibilitychange', recheck);
    return () => {
        window.removeEventListener('storage', recheck);
        window.removeEventListener('focus', recheck);
        document.removeEventListener('visibilitychange', recheck);
    };
}
