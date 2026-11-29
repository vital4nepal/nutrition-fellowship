import { useEffect, useState } from 'react';
import { d4n } from '../data/site';

const START = Date.parse(d4n.labStart);
const END = Date.parse(d4n.labEnd);
const CHECK_MS = 30000;

/** True from the start to the end of the Learning Lab. It checks again every 30 seconds. */
export function useLive() {
    const [live, setLive] = useState(() => Date.now() >= START && Date.now() < END);
    useEffect(() => {
        const check = () => setLive(Date.now() >= START && Date.now() < END);
        check();
        const id = setInterval(check, CHECK_MS);
        return () => clearInterval(id);
    }, []);
    return live;
}

/**
 * A pulsing dot and "Happening now". It shows nothing outside the event hours.
 * `onDark` swaps the colors for the dark green card.
 */
export default function LiveNow({ className = '', onDark = false }) {
    const live = useLive();
    if (!live) {
        return null;
    }
    const dot = onDark ? 'bg-meadow' : 'bg-accent';
    return (
        <p role="status" className={`flex w-fit items-center gap-2 font-semibold ${className}`}>
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
                <span className={`absolute inline-flex h-full w-full animate-ping opacity-75 ${dot}`} />
                <span className={`relative inline-flex h-2.5 w-2.5 ${dot}`} />
            </span>
            Happening now
        </p>
    );
}

/** The Register link. While the event runs, a ring glows around it. */
export function RegisterLink({ className, onDark = false, children }) {
    const live = useLive();
    const glow = live ? (onDark ? 'animate-glow' : 'animate-glowgreen') : '';
    return (
        <a
            href={d4n.registerHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`${className} ${glow}`}
        >
            {children}
        </a>
    );
}
