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

/** A pulsing dot and "Happening now". It shows nothing outside the event hours. */
export default function LiveNow({ className = '' }) {
    const live = useLive();
    if (!live) {
        return null;
    }
    return (
        <p role="status" className={`flex w-fit items-center gap-2 font-semibold ${className}`}>
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping bg-accent opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 bg-accent" />
            </span>
            Happening now
        </p>
    );
}

/**
 * The buttons of the dark card. While the event runs, one glowing "Happening now" link
 * to the D4N section takes their place.
 */
export function CardActions({ children }) {
    const live = useLive();
    if (!live) {
        return children;
    }
    return (
        <a
            href="/#d4n"
            className={
                'inline-flex min-h-11 animate-glow items-center gap-3 bg-paper px-6 ' +
                'font-semibold text-deep transition-colors hover:bg-meadow'
            }
        >
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping bg-accent opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 bg-accent" />
            </span>
            Happening now
        </a>
    );
}

/** The Register link of the D4N section. While the event runs, a ring glows around it. */
export function RegisterLink({ className, children }) {
    const live = useLive();
    const glow = live ? 'animate-glowgreen' : '';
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
