import { t } from '../i18n/index.js';
import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { SLIDE_MS, arrowKeys, useSwipe } from './Slideshow';
import { prefersReducedMotion } from './ui';

const control =
    'flex h-11 w-11 items-center justify-center border border-line text-ink ' +
    'transition-colors hover:bg-ink hover:text-paper';

// Only the photo on show, its two neighbours and the one fading out are in the page.
// Photos show whole, so a collage or flyer is never cropped. A photo with `fill` covers the frame. The caption line keeps its height.
function PhotoCarousel({ label, photos }) {
    const [current, setCurrent] = useState(0);
    // Kept under the new photo until the fade covers it.
    const [previous, setPrevious] = useState(0);
    // Reduced motion starts stopped. The server cannot know the setting, so it is read after mount.
    const [stopped, setStopped] = useState(false);
    useEffect(() => {
        if (prefersReducedMotion()) {
            setStopped(true);
        }
    }, []);
    const total = photos.length;
    const hasCaptions = photos.some((photo) => photo.caption);
    // `detail` is a longer text under the caption.
    const hasDetails = photos.some((photo) => photo.detail);

    const show = (index) => {
        if (total < 2) {
            return;
        }
        setPrevious(current);
        setCurrent((index + total) % total);
    };

    // One timer, reset only when the photo changes or the slideshow starts or stops.
    useEffect(() => {
        if (stopped || total < 2) {
            return undefined;
        }
        const timer = setTimeout(() => show(current + 1), photos[current].duration ?? SLIDE_MS);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [current, stopped, total]);

    // A visitor's own step stops the slideshow, as on the home page.
    const move = (direction) => {
        setStopped(true);
        show(current + direction);
    };
    const swipe = useSwipe(move);

    const near = [previous, current - 1, current, current + 1].map(
        (index) => (index + total) % total
    );

    return (
        // Three Tab stops: Previous, Play or Pause, Next. Arrow keys work on any of them.
        <div
            role="group"
            aria-roledescription="carousel"
            aria-label={label}
            onKeyDown={arrowKeys(move)}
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
                        // No `alt` means a plain event photo. The count and caption give context.
                        alt={index === current ? photos[index].alt ?? '' : ''}
                        // The first photo is the largest paint of a folder page.
                        fetchPriority={index === 0 ? 'high' : undefined}
                        draggable={false}
                        // Same crossfade as the home page.
                        className={
                            'absolute inset-0 h-full w-full transition-opacity ' +
                            (photos[index].fill ? 'object-cover ' : 'object-contain ') +
                            'will-change-[opacity] motion-reduce:transition-none ' +
                            (index === current
                                ? 'z-10 opacity-100 duration-[900ms] ease-in-out'
                                : 'opacity-0 duration-0 delay-[900ms] motion-reduce:delay-0')
                        }
                    />
                ))}
            </div>

            {hasCaptions && (
                <div
                    key={current}
                    aria-live={stopped ? 'polite' : 'off'}
                    className={
                        'animate-[nf-rise_900ms_ease-in-out_both] text-meta text-muted ' +
                        (hasDetails
                            ? 'mt-3 min-h-[8rem] sm:min-h-[4.75rem]'
                            : 'mt-2 min-h-[2.8125rem] sm:min-h-[1.40625rem]')
                    }
                >
                    <p className={hasDetails ? 'text-body font-semibold text-ink' : undefined}>
                        {photos[current].caption}
                    </p>
                    {hasDetails && <p className="mt-1 max-w-[80ch]">{photos[current].detail}</p>}
                </div>
            )}

            {total > 1 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                    <button
                        type="button"
                        aria-label={t('previousImage')}
                        onClick={() => move(-1)}
                        className={control}
                    >
                        <ChevronLeft size={22} aria-hidden="true" />
                    </button>
                    <div className="flex items-center gap-3">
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
                        {/* Announced only after the visitor takes control, not on each autoplay turn. */}
                        <p
                            aria-live={stopped ? 'polite' : 'off'}
                            className="min-w-[4.5rem] text-center text-meta tabular-nums text-ink"
                        >
                            {current + 1} / {total}
                        </p>
                    </div>
                    <button
                        type="button"
                        aria-label={t('nextImage')}
                        onClick={() => move(1)}
                        className={control}
                    >
                        <ChevronRight size={22} aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );
}

export default PhotoCarousel;
