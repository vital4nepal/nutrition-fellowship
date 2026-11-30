import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import EndedButton from './EndedButton';
import { prefersReducedMotion } from './ui';

// Slide time is counted from the start of its fade in.
export const SLIDE_MS = 3000;
const FADE_MS = 900;
const SWIPE_PX = 50;

const control =
    'flex h-11 w-11 items-center justify-center border border-paper/40 text-paper ' +
    'transition-colors hover:bg-paper hover:text-ink';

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

// `state` has `layer` (fade classes), `visible`, `wanted` (true for the slide on screen and the next one),
// `playable` (false under reduced motion until Play) and `settle` (call once loaded or failed).
function Slideshow({ label, slides, renderSlide, gestures = false }) {
    const [current, setCurrent] = useState(0);
    const lastAdvance = useRef(-Infinity);
    // Reduced motion starts stopped. Play still works.
    const [calm] = useState(prefersReducedMotion);
    const [stopped, setStopped] = useState(calm);
    // Indexes that loaded or failed. A Set because `load` fires again on a larger file.
    const [settled, setSettled] = useState(() => new Set());
    // The clock starts after slide 0 shows and never waits on later loads.
    const autoplaying = settled.has(0) && !stopped;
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
                        playable: !calm || !stopped,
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
                <div className="flex flex-col items-start gap-3">
                    {/* Announced only after the visitor takes control, not on each autoplay turn. */}
                    <p
                        aria-live={stopped ? 'polite' : 'off'}
                        className={
                            'max-w-[46ch] font-serif text-meta font-semibold leading-snug ' +
                            'text-paper sm:text-body lg:text-sub'
                        }
                    >
                        {slides[current].caption}
                    </p>
                    {/* A slide with an `action` shows its link, for example "Join now". */}
                    {slides[current].action?.ended && (
                        <EndedButton
                            key={current}
                            label={slides[current].action.label}
                            className="inline-flex min-h-11 items-center bg-paper px-5 font-semibold text-ink"
                        />
                    )}
                    {slides[current].action && !slides[current].action.ended && (
                        <a
                            key={current}
                            href={slides[current].action.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={
                                'inline-flex min-h-11 animate-pop items-center gap-2 bg-paper px-5 ' +
                                'font-semibold text-ink transition-colors hover:bg-meadow'
                            }
                        >
                            {slides[current].action.label}
                            <ArrowUpRight size={18} aria-hidden="true" />
                        </a>
                    )}
                </div>
                <div className="flex shrink-0 items-center gap-1.5 self-end">
                    <span className="mr-1 hidden text-meta tabular-nums text-paper/80 sm:block">
                        {current + 1} / {slides.length}
                    </span>
                    <button
                        type="button"
                        aria-label={stopped ? 'Play slideshow' : 'Pause slideshow'}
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
                        aria-label="Previous photo"
                        onClick={() => step(-1)}
                        className={control}
                    >
                        <ChevronLeft size={20} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        aria-label="Next photo"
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
                <img
                    key={src}
                    src={wanted ? encodeURI(src) : undefined}
                    srcSet={wanted ? srcSet : undefined}
                    sizes="(min-width: 1024px) 800px, 100vw"
                    alt=""
                    draggable={false}
                    onLoad={settle}
                    onError={settle}
                    style={{ objectPosition: focus }}
                    className={`${layer} h-full w-full select-none object-cover`}
                />
            )}
        />
    );
}

export default Slideshow;
