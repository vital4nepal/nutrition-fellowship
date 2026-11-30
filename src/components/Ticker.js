import { useLayoutEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from './ui';

const TICK_MS = 1400;
const THRESHOLD = 0.35;

// Count-up progress from 0 to 1, started when the `ref` element first shows. All figures share it.
// It is 1 without IntersectionObserver, with reduced motion or when printing.
export function useTicker() {
    const ref = useRef(null);
    const [progress, setProgress] = useState(1);

    // A layout effect, so a figure never flashes its final value before dropping to 0.
    useLayoutEffect(() => {
        if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
            return undefined;
        }
        setProgress(0);
        let frame;
        const finish = () => {
            cancelAnimationFrame(frame);
            setProgress(1);
        };
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) {
                    return;
                }
                observer.disconnect();
                const start = performance.now();
                const step = (now) => {
                    const t = Math.min((now - start) / TICK_MS, 1);
                    // Ease out.
                    setProgress(1 - (1 - t) ** 3);
                    if (t < 1) {
                        frame = requestAnimationFrame(step);
                    }
                };
                frame = requestAnimationFrame(step);
            },
            { threshold: THRESHOLD }
        );
        observer.observe(ref.current);
        window.addEventListener('beforeprint', finish);
        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            window.removeEventListener('beforeprint', finish);
        };
    }, []);

    return [ref, progress];
}

/** `value` at `progress` of the way up from 0, as a whole number. */
export const tickTo = (value, progress) => Math.round(value * progress);
