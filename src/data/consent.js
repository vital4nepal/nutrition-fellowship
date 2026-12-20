// The visitor's analytics choice. Nothing from Google loads until the choice is "granted".
// public/ga.js defines window.nfAnalytics, and this file tells it what the visitor chose.
const KEY = 'nf-analytics-consent';
// Ask again after one year, as regulators advise.
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** 'granted', 'denied', or null when the visitor has not chosen or the choice is a year old. */
export function readConsent(now = Date.now()) {
    try {
        const { value, at } = JSON.parse(localStorage.getItem(KEY) ?? 'null') ?? {};
        const known = value === 'granted' || value === 'denied';
        return known && now - at < MAX_AGE_MS ? value : null;
    } catch {
        return null;
    }
}

export function saveConsent(value, now = Date.now()) {
    try {
        localStorage.setItem(KEY, JSON.stringify({ value, at: now }));
    } catch {
        // Storage is blocked. The choice then lasts for this page view only.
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
