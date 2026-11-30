import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/** Scrolls to a hash section, to the top on a new page, and restores the saved position on Back and Forward. */
export default function ScrollToHash() {
    const { pathname, hash, key } = useLocation();
    const navigationType = useNavigationType();
    // The router gives every entry it did not push the key "default", so the slot adds the hash.
    const slot = `${key}${hash}`;
    const positions = useRef(new Map());
    const current = useRef(slot);

    useEffect(() => {
        current.current = slot;
    }, [slot]);

    useEffect(() => {
        // A page link saves its position at the click, before the shorter page clamps the scroll.
        // A section anchor click forgets the slot "default#id" so it lands on the section.
        const onClick = (event) => {
            // A modified click opens a new tab, so this page keeps its saved positions.
            if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }
            const link = event.target.closest?.('a[href]');
            if (!link || link.origin !== window.location.origin) {
                return;
            }
            if (link.pathname !== pathname) {
                positions.current.set(current.current, window.scrollY);
            } else if (link.hash) {
                positions.current.delete(`default${link.hash}`);
            }
        };
        const onPopState = () => positions.current.set(current.current, window.scrollY);
        document.addEventListener('click', onClick, true);
        window.addEventListener('popstate', onPopState, true);
        return () => {
            document.removeEventListener('click', onClick, true);
            window.removeEventListener('popstate', onPopState, true);
        };
    }, [pathname]);

    useLayoutEffect(() => {
        let cancelled = false;
        let frame;
        const afterLayout = (action) => {
            document.fonts.ready.then(() => {
                if (cancelled) {
                    return;
                }
                frame = requestAnimationFrame(action);
            });
        };
        if (navigationType === 'POP' && positions.current.has(slot)) {
            afterLayout(() => window.scrollTo(0, positions.current.get(slot)));
        } else if (hash) {
            afterLayout(() => document.getElementById(hash.slice(1))?.scrollIntoView());
        } else if (navigationType !== 'POP') {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
        return () => {
            cancelled = true;
            cancelAnimationFrame(frame);
        };
    }, [pathname, hash, slot, navigationType]);

    return null;
}
