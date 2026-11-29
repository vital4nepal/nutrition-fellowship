import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { speakers } from '../data/speakers';
import { d4n } from '../data/site';
import { SectionTitle, SubTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Learning Lab Guest Speakers and Team';
const DESCRIPTION = 'The guest speakers and the team of the D4N 2026 Learning Lab.';
const PREVIEW = 3;

/** A round photo. `focus` moves the crop to the face, as an object-position value. */
function Photo({ photo, name, focus = '50% 15%', className = '' }) {
    return (
        <img
            src={photo}
            alt={name}
            loading="lazy"
            style={{ objectPosition: focus }}
            className={`mx-auto aspect-square w-full rounded-full border border-line bg-line object-cover ${className}`}
        />
    );
}

/** A short row of speakers on the home page. The whole block opens /d4n-speakers. */
export function SpeakersPreview() {
    const guests = speakers.filter((s) => !s.team);
    return (
        <div className="mt-16 border-t border-line pt-10">
            <Link
                to="/d4n-speakers"
                className={
                    'group block focus-visible:outline focus-visible:outline-2 ' +
                    'focus-visible:outline-offset-4 focus-visible:outline-green'
                }
            >
                <div className="flex items-baseline justify-between gap-4">
                    <SubTitle as="h3">{TITLE}</SubTitle>
                    <span
                        className={
                            'inline-flex min-h-11 shrink-0 items-center gap-2 font-semibold ' +
                            'text-green underline-offset-4 group-hover:underline'
                        }
                    >
                        All {speakers.length}
                        <ArrowRight size={18} aria-hidden="true" />
                    </span>
                </div>
                <ul className="mt-4 grid grid-cols-3 gap-3 text-center md:gap-6">
                    {guests.slice(0, PREVIEW).map(({ name, role, org, photo, focus }) => (
                        <li key={name}>
                            <Photo
                                photo={photo}
                                name={name}
                                focus={focus}
                                className="max-w-[12rem]"
                            />
                            <p className="mt-3 font-serif text-[1rem] leading-snug text-ink md:text-[1.125rem]">
                                {name}
                            </p>
                            <p className="mt-0.5 hidden text-meta leading-snug text-muted sm:block">
                                {role}, {org}
                            </p>
                        </li>
                    ))}
                </ul>
            </Link>
        </div>
    );
}

/** /d4n-speakers. A photo, a name and a role for each person: the speakers, then the team. */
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

            <Group title="Speakers" people={speakers.filter((s) => !s.team)} onOpen={setOpen} />
            <Group title="Team" people={speakers.filter((s) => s.team)} onOpen={setOpen} />
            <BioDialog person={open} onClose={() => setOpen(null)} />
        </>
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
                'm-auto max-h-[88vh] w-[min(42rem,calc(100vw-2rem))] animate-pop border ' +
                'border-line bg-surface p-0 text-ink backdrop:bg-ink/60'
            }
        >
            {person && (
                <div className="relative max-h-[88vh] overflow-y-auto p-6 md:p-8">
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className={
                            'absolute right-2 top-2 inline-flex h-11 w-11 items-center ' +
                            'justify-center text-ink transition-colors hover:text-green'
                        }
                    >
                        <X size={22} aria-hidden="true" />
                    </button>
                    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-center sm:text-left">
                        <Photo
                            photo={person.photo}
                            name={person.name}
                            focus={person.focus}
                            className="!mx-0 !w-32 shrink-0 sm:!w-36"
                        />
                        <div className="sm:pr-8">
                            <h2 id="bio-name" className="font-serif text-title-sm text-ink">
                                {person.name}
                            </h2>
                            <p className="mt-1 text-body leading-snug text-ink">{person.role}</p>
                            <p className="text-body leading-snug text-muted">{person.org}</p>
                        </div>
                    </div>
                    <div className="mt-6 max-w-[62ch] space-y-4 border-t border-line pt-6 text-body">
                        {person.bio.map((paragraph) => (
                            <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                        ))}
                    </div>
                </div>
            )}
        </dialog>
    );
}

function Group({ title, people, onOpen }) {
    return (
        <section className="mt-12 border-t border-line pt-8">
            <SubTitle as="h2">{title}</SubTitle>
            <ul
                className={
                    'mt-8 grid grid-cols-2 gap-x-4 gap-y-12 text-center md:grid-cols-3 ' +
                    'md:gap-x-6 lg:grid-cols-4'
                }
            >
                {people.map((person) => (
                    <li key={person.name}>
                        <button
                            type="button"
                            onClick={() => onOpen(person)}
                            className={
                                'group block w-full text-center focus-visible:outline ' +
                                'focus-visible:outline-2 focus-visible:outline-offset-4 ' +
                                'focus-visible:outline-green'
                            }
                        >
                            <Photo
                                photo={person.photo}
                                name={person.name}
                                focus={person.focus}
                                className="max-w-[11rem] transition-colors group-hover:border-green"
                            />
                            <h3 className="mt-4 font-serif text-[1.125rem] leading-snug text-ink md:text-[1.25rem]">
                                {person.name}
                            </h3>
                            <p className="mt-1 text-meta leading-snug text-ink">{person.role}</p>
                            <p className="text-meta leading-snug text-muted">{person.org}</p>
                            <span
                                className={
                                    'mt-2 inline-flex min-h-11 items-center gap-1 font-semibold ' +
                                    'text-green underline-offset-4 group-hover:underline'
                                }
                            >
                                Read bio
                                <ArrowRight size={16} aria-hidden="true" />
                            </span>
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}
