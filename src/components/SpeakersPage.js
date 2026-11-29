import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { speakers } from '../data/speakers';
import { d4n } from '../data/site';
import { SectionTitle, SubTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Learning Lab Guest Speakers and Teams';
const DESCRIPTION = 'The guest speakers and the team of the D4N 2026 Learning Lab.';

const guests = speakers.filter((s) => !s.team);
const team = speakers.filter((s) => s.team);

/**
 * A round photo with a thin ring. The photos have different framing, so `zoom` and `focus`
 * bring every face to a similar size inside the circle. The name is always in the text next
 * to the photo, so the photo itself has no alt text.
 */
function Photo({ person, className = '' }) {
    const { photo, focus = '50% 15%', zoom = 1 } = person;
    return (
        <span
            className={
                'block aspect-square overflow-hidden rounded-full bg-line ring-1 ring-line ' +
                `ring-offset-4 ring-offset-paper transition-shadow ${className}`
            }
        >
            <img
                src={photo}
                alt=""
                loading="lazy"
                style={{ objectPosition: focus, transform: `scale(${zoom})`, transformOrigin: focus }}
                className="h-full w-full object-cover"
            />
        </span>
    );
}

/** The speakers on the home page: one row on a wide screen, a swipe row on a small one. */
export function SpeakersPreview() {
    return (
        <div className="mt-16 border-t border-line pt-10">
            <div className="flex items-baseline justify-between gap-4">
                <SubTitle as="h3">{TITLE}</SubTitle>
                <Link
                    to="/d4n-speakers"
                    className={
                        'inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold ' +
                        'text-green underline-offset-4 hover:underline'
                    }
                >
                    See all {speakers.length}
                    <ArrowRight size={18} aria-hidden="true" />
                </Link>
            </div>
            <ul
                className={
                    'mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-1 pb-4 pt-1 ' +
                    'lg:grid lg:grid-cols-7 lg:gap-4 lg:overflow-visible lg:pb-0'
                }
            >
                {guests.map((person) => (
                    <li key={person.name} className="w-28 shrink-0 snap-start lg:w-auto">
                        <Link
                            to="/d4n-speakers"
                            className={
                                'group block text-center focus-visible:outline focus-visible:outline-2 ' +
                                'focus-visible:outline-offset-4 focus-visible:outline-green'
                            }
                        >
                            <Photo
                                person={person}
                                className="mx-auto w-24 group-hover:ring-green lg:w-28"
                            />
                            <span
                                className={
                                    'mt-3 block font-serif text-[0.9375rem] leading-snug ' +
                                    'text-ink text-balance'
                                }
                            >
                                {person.name}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

/** /d4n-speakers. The speakers of Learning Session 1C, then the team. */
export default function SpeakersPage() {
    useDocumentTitle(TITLE, DESCRIPTION);
    const [open, setOpen] = useState(null);

    return (
        <>
            <Link
                to="/#d4n"
                className={
                    'inline-flex min-h-11 items-center gap-2 font-semibold text-green ' + textLink
                }
            >
                <ArrowLeft size={18} aria-hidden="true" />
                Back to the D4N 2026 Learning Lab
            </Link>
            <SectionTitle as="h1" className="mt-4 animate-rise">
                {TITLE}
            </SectionTitle>
            <p className="mt-4 max-w-[60ch] animate-rise text-sub text-ink [animation-delay:100ms]">
                Learning Session 1C: {d4n.theme}
            </p>

            {/* Seven cards stagger as 3 over 4, like the session graphic. */}
            <Group
                title="Speakers"
                people={guests}
                start="md:[&:first-child]:col-start-2"
                onOpen={setOpen}
                first
            />
            <Group
                title="Team"
                people={team}
                start="md:[&:first-child]:col-start-3"
                onOpen={setOpen}
            />
            <BioDialog person={open} onClose={() => setOpen(null)} />
        </>
    );
}

function Group({ title, people, start, onOpen, first = false }) {
    return (
        <section className={first ? 'mt-14' : 'mb-8 mt-16 border-t border-line pt-10'}>
            <SubTitle as="h2">{title}</SubTitle>
            <ul
                className={
                    'nf-stagger mt-4 md:mt-10 md:grid md:grid-cols-8 md:gap-x-4 md:gap-y-14 ' +
                    'lg:gap-x-6'
                }
            >
                {people.map((person) => (
                    <li
                        key={person.name}
                        className={
                            'group relative flex items-center gap-4 border-b border-line py-4 ' +
                            'md:col-span-2 md:flex-col md:border-0 md:py-0 md:text-center ' +
                            start
                        }
                    >
                        <Photo
                            person={person}
                            className={
                                'w-20 shrink-0 group-hover:ring-green md:w-32 lg:w-44 ' +
                                'group-active:scale-[0.99]'
                            }
                        />
                        <div className="min-w-0 flex-1 md:mt-5 md:flex md:w-full md:flex-col md:items-center">
                            <h3 className="font-serif text-[1.125rem] font-semibold leading-snug text-ink text-balance md:text-[1.1875rem] lg:text-[1.25rem]">
                                {/* The button covers the whole card, so the card is one target. */}
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    onClick={() => onOpen(person)}
                                    className={
                                        'text-left after:absolute after:inset-0 md:text-center ' +
                                        'focus-visible:outline-none ' +
                                        '[&:focus-visible]:after:outline [&:focus-visible]:after:outline-2 ' +
                                        '[&:focus-visible]:after:outline-offset-4 ' +
                                        '[&:focus-visible]:after:outline-green'
                                    }
                                >
                                    {person.name}
                                </button>
                            </h3>
                            <p className="mt-1 max-w-[26ch] text-meta leading-snug text-ink text-balance">
                                {person.role}
                            </p>
                            <p className="mt-1.5 max-w-[26ch] text-meta leading-snug text-muted text-balance">
                                {person.org}
                            </p>
                            <span
                                aria-hidden="true"
                                className={
                                    'mt-2 inline-flex items-center gap-1 font-semibold text-green ' +
                                    'underline-offset-4 group-hover:underline md:mt-auto md:pt-4'
                                }
                            >
                                Read bio
                                <ArrowRight size={16} />
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/**
 * The window with the photo and the full bio. It uses the browser dialog, so the Escape key,
 * the focus trap and the return of focus to the card come from the browser.
 * A click on the dark area outside the window closes it too.
 */
function BioDialog({ person, onClose }) {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (person && !dialog.open) {
            dialog.showModal();
            // The page behind the window must not scroll.
            document.body.style.overflow = 'hidden';
        }
        if (!person && dialog.open) {
            dialog.close();
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [person]);

    return (
        <dialog
            ref={ref}
            aria-labelledby="bio-name"
            onClose={onClose}
            onClick={(event) => event.target === ref.current && onClose()}
            className={
                'm-auto max-h-[88dvh] w-[min(42rem,calc(100vw-2rem))] animate-pop flex-col ' +
                'border border-line bg-surface p-0 text-ink backdrop:bg-ink/60 open:flex'
            }
        >
            {person && (
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className={
                            'absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center ' +
                            'justify-center bg-surface text-ink transition-colors hover:text-green'
                        }
                    >
                        <X size={22} aria-hidden="true" />
                    </button>
                    <div className="min-h-0 flex-1 overflow-y-auto p-6 pb-16 md:p-8 md:pb-10">
                        {/* The photo and the name sit in the middle, above the bio. */}
                        <div className="flex flex-col items-center gap-5 text-center">
                            <Photo
                                person={person}
                                className="w-36 shrink-0 ring-offset-surface"
                            />
                            <div className="max-w-[40ch]">
                                <h2 id="bio-name" className="font-serif text-title-sm text-ink text-balance">
                                    {person.name}
                                </h2>
                                <p className="mt-1 text-body leading-snug text-ink text-balance">
                                    {person.role}
                                </p>
                                <p className="mt-1 text-body leading-snug text-muted text-balance">
                                    {person.org}
                                </p>
                            </div>
                        </div>
                        <div
                            className={
                                'mt-6 max-w-[62ch] space-y-4 border-t border-line pt-6 text-body ' +
                                '[&>p:first-child]:text-[1.125rem]'
                            }
                        >
                            {person.bio.map((paragraph, index) => (
                                // The list is fixed, so the index is a stable key.
                                <p key={index}>{paragraph}</p>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </dialog>
    );
}
