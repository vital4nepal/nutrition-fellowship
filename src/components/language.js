import { useSyncExternalStore } from 'react';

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

export function setLanguage(next) {
    current = next;
    try {
        localStorage.setItem(KEY, next);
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

/** The नेपाली | English switch. */
export function LanguageSwitch({ className = '' }) {
    const language = useLanguage();
    return (
        <div role="group" aria-label="Language" className={'flex border border-green ' + className}>
            {[
                ['bs', 'नेपाली'],
                ['ad', 'English'],
            ].map(([value, text]) => (
                <button
                    key={value}
                    type="button"
                    aria-pressed={language === value}
                    onClick={() => setLanguage(value)}
                    className={
                        'min-h-11 px-3 text-ui font-semibold ' +
                        (language === value ? 'bg-green text-surface' : 'text-green hover:bg-paper')
                    }
                >
                    {text}
                </button>
            ))}
        </div>
    );
}
