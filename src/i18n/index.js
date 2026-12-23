import { useSyncExternalStore } from 'react';
import en from './en.js';
import ne from './ne.js';

// The visitor's language: 'ad' is English, 'bs' is नेपाली with the Bikram Sambat calendar.
// The navbar switch sets it; every reader updates at once. The choice stays in localStorage.
const KEY = 'calendar-mode';
const listeners = new Set();

function read() {
    try {
        return localStorage.getItem(KEY) === 'bs' ? 'bs' : 'ad';
    } catch {
        return 'ad';
    }
}

let current = read();

function syncDocument() {
    if (typeof document !== 'undefined') {
        document.documentElement.lang = current === 'bs' ? 'ne' : 'en';
    }
}
syncDocument();

/** @param {keyof typeof en} key */
export function t(key) {
    return current === 'bs' ? ne[key] : en[key];
}

export function setLanguage(next) {
    current = next === 'bs' ? 'bs' : 'ad';
    syncDocument();
    try {
        localStorage.setItem(KEY, current);
    } catch {
        // Storage may be disabled; the choice then lasts until reload.
    }
    listeners.forEach((listener) => listener());
}

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function useLanguage() {
    return useSyncExternalStore(subscribe, () => current, () => 'ad');
}
