import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SLIDE_MS, arrowKeys, useSwipe } from './Slideshow';
import { prefersReducedMotion } from './ui';

const control =
    'flex h-11 w-11 items-center justify-center border border-line text-ink ' +
    'transition-colors hover:bg-ink hover:text-paper';

/**
 * One large photo, a row of buttons and a strip of small ones under it.
 * The photos change every 3 seconds until the visitor pauses them or picks a photo;
 * a visitor who asked for reduced motion starts paused.
 * Arrow keys, the buttons, the strip and a swipe change the photo.
 * Only the photo on show, its two neighbours and the one fading out are in the page.
 * A photo shows whole on a dark mat and no button sits on it,
 * so a collage or a flyer is never cropped or hidden.
 * A photo with a `caption` shows it under the large photo.
 * The caption line is kept when one photo has none, so the strip does not jump.
 */
function PhotoCarousel({ label, photos }) {
    const [current, setCurrent] = useState(0);
    // The photo that was on show before, kept whole under the new one until the fade covers it.
    const [previous, setPrevious] = useState(0);
    const [stopped, setStopped] = useState(prefersReducedMotion);
    const strip = useRef(null);
    const total = photos.length;
    const hasCaptions = photos.some((photo) => photo.caption);

    const show = (index) => {
        if (total < 2) {
            return;
        }
        const next = (index + total) % total;
        setPrevious(current);
        setCurrent(next);
        // Scroll the strip itself.
        // scrollIntoView would also move the page when the strip is below the fold.
        const thumb = strip.current.children[next];
        strip.current.scrollTo({
            left: thumb.offsetLeft - (strip.current.clientWidth - thumb.clientWidth) / 2,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        });
    };

    // A visitor's own pick stops the slideshow, as on the home page.
    const go = (index) => {
        setStopped(true);
        show(index);
    };

    // One timer, set again only when the photo changes or the slideshow starts or stops.
    useEffect(() => {
        if (stopped || total < 2) {
            return undefined;
        }
        const timer = setTimeout(() => show(current + 1), SLIDE_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [current, stopped, total]);

    const move = (direction) => go(current + direction);
    const swipe = useSwipe(move);

    // The strip has one tab stop, the current thumbnail.
    // Focus follows an arrow key, so the next press keeps working from the new thumbnail.
    const onKeyDown = (event) => {
        const onStrip = strip.current.contains(event.target);
        arrowKeys((direction) => {
            move(direction);
            if (onStrip) {
                const next = (current + direction + total) % total;
                strip.current.children[next].querySelector('button').focus({ preventScroll: true });
            }
        })(event);
    };

    const near = [previous, current - 1, current, current + 1].map(
        (index) => (index + total) % total
    );

    return (
        // The arrow keys work while focus is on a button or a thumbnail.
        // The photo itself is not a tab stop.
        <div
            role="group"
            aria-roledescription="carousel"
            aria-label={label}
            onKeyDown={onKeyDown}
        >
            <div
                {...swipe}
                className={
                    'relative aspect-[3/2] touch-pan-y touch-pinch-zoom select-none ' +
                    'overflow-hidden border border-line bg-ink [--nf-green:theme(colors.paper)]'
                }
            >
                {[...new Set(near)].map((index) => (
                    <img
                        key={photos[index].src}
                        src={encodeURI(photos[index].src)}
                        srcSet={photos[index].srcSet}
                        sizes={
                            '(min-width: 1280px) 780px, (min-width: 1024px) 62vw, ' +
                            'calc(100vw - 32px)'
                        }
                        // A photo with no `alt` is a plain event photo. The count below the photo
                        // and the caption already tell the visitor where they are.
                        alt={index === current ? photos[index].alt ?? '' : ''}
                        // The first photo is the largest paint of a folder page,
                        // so it loads ahead of the strip.
                        fetchpriority={index === 0 ? 'high' : undefined}
                        draggable={false}
                        // The crossfade of the home page: the new photo fades in on top,
                        // the old one hides once it is covered.
                        className={
                            'absolute inset-0 h-full w-full object-contain transition-opacity ' +
                            'will-change-[opacity] motion-reduce:transition-none ' +
                            (index === current
                                ? 'z-10 opacity-100 duration-[900ms] ease-in-out'
                                : 'opacity-0 duration-0 delay-[900ms] motion-reduce:delay-0')
                        }
                    />
                ))}
            </div>

            {hasCaptions && (
                <p
                    key={current}
                    aria-live={stopped ? 'polite' : 'off'}
                    className={
                        'mt-2 min-h-[2.8125rem] animate-[nf-rise_900ms_ease-in-out_both] ' +
                        'text-meta text-muted sm:min-h-[1.40625rem]'
                    }
                >
                    {photos[current].caption}
                </p>
            )}

            {total > 1 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        aria-label="Previous image"
                        onClick={() => move(-1)}
                        className={control}
                    >
                        <ChevronLeft size={22} aria-hidden="true" />
                    </button>
                    <div className="flex items-center gap-3">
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
                        {/*
                         * The count and the caption are announced only after the visitor
                         * takes control, never on each autoplay turn.
                         */}
                        <p
                            aria-live={stopped ? 'polite' : 'off'}
                            className="min-w-[4.5rem] text-center text-meta tabular-nums text-ink"
                        >
                            {current + 1} / {total}
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label="Next image"
                        onClick={() => move(1)}
                        className={control}
                    >
                        <ChevronRight size={22} aria-hidden="true" />
                    </button>
                </div>
            )}

            {total > 1 && (
                <ul ref={strip} className="relative mt-3 flex gap-2 overflow-x-auto p-1">
                    {photos.map(({ src, strip: stripSrc }, index) => (
                        <li key={src} className="shrink-0">
                            <button
                                type="button"
                                aria-label={`Show image ${index + 1}`}
                                aria-current={index === current}
                                tabIndex={index === current ? 0 : -1}
                                onClick={() => go(index)}
                                // A bar marks the current image.
                                // The dimming sits on the img: opacity on the button
                                // would fade its focus outline too.
                                className={
                                    'group block border-b-4 bg-ink ' +
                                    (index === current ? 'border-green' : 'border-transparent')
                                }
                            >
                                <img
                                    loading="lazy"
                                    src={stripSrc}
                                    alt=""
                                    width={96}
                                    height={64}
                                    className={
                                        'h-16 w-24 object-cover transition-opacity ' +
                                        (index === current
                                            ? ''
                                            : 'opacity-60 group-hover:opacity-100')
                                    }
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default PhotoCarousel;
