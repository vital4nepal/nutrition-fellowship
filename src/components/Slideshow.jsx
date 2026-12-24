import { t } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Link } from './page';
import { prefersReducedMotion } from './ui';

// Slide time is counted from the start of its fade in.
export const SLIDE_MS = 3000;
const FADE_MS = 900;
const SWIPE_PX = 50;

const control =
    'flex h-11 w-11 items-center justify-center border border-paper/40 text-paper ' +
    'transition-colors hover:bg-paper hover:text-ink';

const captionCell = 'col-start-1 row-start-1 flex flex-col items-start gap-3';
const captionText =
    'max-w-[46ch] font-serif text-meta font-semibold leading-snug text-paper sm:text-body lg:text-sub';
const actionLink =
    'inline-flex min-h-11 items-center gap-2 bg-paper px-5 font-semibold text-ink ' +
    'transition-colors hover:bg-meadow';

export const arrowKeys = (step) => (event) => {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    // Alt or Cmd plus an arrow is the browser's Back and Forward.
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !direction) {
        return;
    }
    step(direction);
    event.preventDefault();
};

/** A touch or pen swipe calls `step(1)` or `step(-1)`. A mouse drag does not. */
export function useSwipe(step) {
    const swipeStart = useRef(null);
    return {
        onPointerDown: (event) => {
            if (event.pointerType !== 'mouse') {
                swipeStart.current = event.clientX;
            }
        },
        onPointerUp: (event) => {
            if (swipeStart.current === null) {
                return;
            }
            const distance = event.clientX - swipeStart.current;
            swipeStart.current = null;
            if (Math.abs(distance) >= SWIPE_PX) {
                step(distance < 0 ? 1 : -1);
            }
        },
        onPointerCancel: () => {
            swipeStart.current = null;
        },
    };
}

/** A slide image. One from the server HTML can load before React is there, so it also checks on mount. */
export function SlideImage({ onSettle, ...props }) {
    const image = useRef(null);
    useEffect(() => {
        if (image.current.getAttribute('src') && image.current.complete) {
            onSettle();
        }
        // Only the load that React could not see.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return <img ref={image} onLoad={onSettle} onError={onSettle} {...props} />;
}

// `state` has `layer` (fade classes), `visible`, `wanted` (true for the slide on screen and the next one),
// `playable` (false while the slideshow is stopped) and `settle` (call once loaded or failed).
function Slideshow({ label, slides, renderSlide, gestures = false }) {
    const [current, setCurrent] = useState(0);
    const lastAdvance = useRef(-Infinity);
    // Reduced motion starts stopped. Play still works. The server cannot know the setting, so it
    // is read after the first render, long before the first autoplay step.
    const [calm, setCalm] = useState(false);
    const [stopped, setStopped] = useState(false);
    useEffect(() => {
        if (prefersReducedMotion()) {
            setCalm(true);
            setStopped(true);
        }
    }, []);
    // Indexes that loaded or failed. A Set because `load` fires again on a larger file.
    const [settled, setSettled] = useState(() => new Set());
    // The clock starts after slide 0 shows and never waits on later loads.
    // It waits while the slide's link has the focus, so the focused link never disappears.
    const [held, setHeld] = useState(false);
    // It also waits off screen, so a visitor who scrolls on does not download the other slides.
    const figure = useRef(null);
    const [onScreen, setOnScreen] = useState(true);
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
        observer.observe(figure.current);
        return () => observer.disconnect();
    }, []);
    const autoplaying = settled.has(0) && !stopped && !held && onScreen;
    // Slides allowed to load. After slide 0 shows, only the one on screen and the next one load.
    const [requested, setRequested] = useState(() => new Set([0]));
    useEffect(() => {
        if (!settled.has(0)) {
            return;
        }
        const next = (current + 1) % slides.length;
        setRequested((set) =>
            set.has(current) && set.has(next) ? set : new Set(set).add(current).add(next)
        );
    }, [current, settled, slides.length]);

    // One timer, reset only when the slide changes or the slideshow starts or stops.
    useEffect(() => {
        if (!autoplaying) {
            return undefined;
        }
        const timer = setTimeout(() => {
            lastAdvance.current = performance.now();
            setCurrent((index) => (index + 1) % slides.length);
        }, slides[current].duration ?? SLIDE_MS);
        return () => clearTimeout(timer);
    }, [autoplaying, current, slides]);

    // A visitor's step stops the slideshow. A step during a fade is ignored.
    const step = (offset) => {
        const now = performance.now();
        if (!calm && now - lastAdvance.current < FADE_MS) {
            return;
        }
        lastAdvance.current = now;
        setCurrent((index) => (index + offset + slides.length) % slides.length);
        setStopped(true);
    };

    const swipe = useSwipe(step);

    const gestureProps = gestures
        ? {
            role: 'group',
            'aria-roledescription': 'carousel',
            'aria-label': label,
            onKeyDown: arrowKeys(step),
            ...swipe,
        }
        : {};

    return (
        <figure
            ref={figure}
            {...gestureProps}
            className={
                'relative overflow-hidden border border-line bg-ink ' +
                '[--nf-green:theme(colors.paper)] ' +
                (gestures ? 'touch-pan-y touch-pinch-zoom' : '')
            }
        >
            <div className="relative aspect-[4/3] sm:aspect-[16/9]">
                {slides.map((slide, index) => {
                    const visible = index === current;
                    // Crossfade: the new slide fades in over the old one, which hides once covered.
                    const transition = visible
                        ? 'z-10 opacity-100 duration-[900ms] ease-in-out'
                        : 'opacity-0 duration-0 delay-[900ms] motion-reduce:delay-0';
                    return renderSlide(slide, {
                        layer:
                            'absolute inset-0 transition-opacity will-change-[opacity] ' +
                            `motion-reduce:transition-none ${transition}`,
                        visible,
                        wanted: index === current || requested.has(index),
                        playable: !stopped,
                        settle: () =>
                            setSettled((done) =>
                                done.has(index) ? done : new Set(done).add(index)
                            ),
                    });
                })}
                <div
                    aria-hidden="true"
                    // A slide with a button gets a deeper shade, so its caption reads over a bright photo.
                    className={
                        'pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-1/2 ' +
                        'bg-gradient-to-t to-transparent transition-colors duration-[900ms] lg:block ' +
                        (slides[current].action
                            ? 'from-ink via-ink/70'
                            : 'from-ink/90 via-transparent')
                    }
                />
            </div>
            {/* Below lg the caption bar sits under the photos. From lg it sits over the photo. */}
            <figcaption
                className={
                    'flex flex-col gap-2 p-4 sm:flex-row sm:items-end sm:justify-between ' +
                    'sm:gap-4 lg:absolute lg:inset-x-0 lg:bottom-0 lg:z-20 lg:p-6'
                }
            >
                <div className="grid">
                    {/* Below lg, hidden copies hold the height of the tallest caption, so the page never jumps. */}
                    {slides.map(({ caption, action }, index) => (
                        <div
                            key={index}
                            aria-hidden="true"
                            className={`invisible lg:hidden ${captionCell}`}
                        >
                            <p className={captionText}>{caption}</p>
                            {action && <span className={actionLink}>{action.label}</span>}
                        </div>
                    ))}
                    <div className={captionCell}>
                        {/* Announced only after the visitor takes control, not on each autoplay turn. */}
                        <p aria-live={stopped ? 'polite' : 'off'} className={captionText}>
                            {slides[current].caption}
                        </p>
                        {/* A slide with an `action` shows a link to another page, for example "See highlights". */}
                        {slides[current].action && (
                            <Link
                                key={current}
                                to={slides[current].action.href}
                                onFocus={() => setHeld(true)}
                                onBlur={() => setHeld(false)}
                                className={`animate-pop ${actionLink}`}
                            >
                                {slides[current].action.label}
                                <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                        )}
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 self-end">
                    <span className="mr-1 hidden text-meta tabular-nums text-paper/80 sm:block">
                        {current + 1} / {slides.length}
                    </span>
                    <button
                        type="button"
                        aria-label={stopped ? t('playSlideshow') : t('pauseSlideshow')}
                        onClick={() => setStopped(!stopped)}
                        className={control}
                    >
                        {stopped ? (
                            <Play size={18} aria-hidden="true" />
                        ) : (
                            <Pause size={18} aria-hidden="true" />
                        )}
                    </button>
                    <button
                        type="button"
                        aria-label={t('previousPhoto')}
                        onClick={() => step(-1)}
                        className={control}
                    >
                        <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        aria-label={t('nextPhoto')}
                        onClick={() => step(1)}
                        className={control}
                    >
                        <ChevronRight size={20} aria-hidden="true" />
                    </button>
                </div>
            </figcaption>
        </figure>
    );
}

/** A photo has `src` (1400px), `srcSet`, `caption` and an optional `focus` for the crop. */
export function PhotoSlideshow({ label, photos }) {
    return (
        <Slideshow
            label={label}
            slides={photos}
            gestures
            renderSlide={({ src, srcSet, focus }, { layer, wanted, settle }) => (
                <SlideImage
                    key={src}
                    src={wanted ? encodeURI(src) : undefined}
                    srcSet={wanted ? srcSet : undefined}
                    sizes="(min-width: 1024px) 800px, 100vw"
                    alt=""
                    draggable={false}
                    onSettle={settle}
                    style={{ objectPosition: focus }}
                    className={`${layer} h-full w-full select-none object-cover`}
                />
            )}
        />
    );
}

export default Slideshow;
