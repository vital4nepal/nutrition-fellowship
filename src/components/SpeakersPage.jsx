import { localize, t, useLanguage } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { d4n } from '../data/site';
import { BackLink, SectionTitle, SubTitle, useDocumentTitle } from './ui';


/** A round photo. `zoom` and `focus` even out the framing. The name sits beside it, so alt is empty. */
export function Photo({ person, className = '' }) {
    const { photo, photoSrcSet, focus = '50% 15%', zoom = 1 } = person;
    return (
        <span
            className={
                'block aspect-square overflow-hidden rounded-full bg-line ring-1 ring-line ' +
                `ring-offset-4 ring-offset-paper transition-shadow ${className}`
            }
        >
            <img
                src={photo}
                srcSet={photoSrcSet}
                // The widest circle is 176px, and a zoomed face needs that much more.
                sizes={photoSrcSet && `${Math.round(176 * zoom)}px`}
                alt=""
                loading="lazy"
                style={{ objectPosition: focus, transform: `scale(${zoom})`, transformOrigin: focus }}
                className="h-full w-full object-cover"
            />
        </span>
    );
}

/** /d4n-speakers. The speakers of Learning Session 1C, then the team. */
export default function SpeakersPage({ speakers }) {
    useLanguage();
    useDocumentTitle(t('learningLabGuestSpeakersAndTeams'), t('theGuestSpeakersAndTheTeamOf'));
    const [open, setOpen] = useState(null);
    const people = speakers.map(localize);

    return (
        <>
            <BackLink to="/#d4n">{t('backToTheD4N2026LearningLab')}</BackLink>
            <SectionTitle as="h1" className="mt-4 animate-rise">
                {t('learningLabGuestSpeakersAndTeams')}
            </SectionTitle>
            <p className="mt-4 max-w-[60ch] animate-rise text-sub text-ink [animation-delay:100ms]">
                {t('learningSession1C')} {d4n.theme}
            </p>

            {/* Four cards on a row. A short last row is centered. */}
            <Group title={t('speakers')} people={people.filter((s) => !s.team)} onOpen={setOpen} first />
            <Group title={t('team')} people={people.filter((s) => s.team)} onOpen={setOpen} />
            <BioDialog person={open} onClose={() => setOpen(null)} />
        </>
    );
}

function Group({ title, people, onOpen, first = false }) {
    return (
        <section className={first ? 'mt-14' : 'mb-8 mt-16 border-t border-line pt-10'}>
            <SubTitle as="h2">{title}</SubTitle>
            <ul
                className={
                    'nf-stagger mt-4 md:mt-10 md:flex md:flex-wrap md:justify-center md:gap-x-4 md:gap-y-14 ' +
                    'lg:gap-x-6'
                }
            >
                {people.map((person) => (
                    <li
                        key={person.id}
                        className={
                            'group relative flex items-center gap-4 border-b border-line py-4 ' +
                            'md:w-[calc((100%-3rem)/4)] md:flex-col md:border-0 md:py-0 ' +
                            'md:text-center lg:w-[calc((100%-4.5rem)/4)]'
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
                            <h3 className="font-serif text-body font-semibold leading-snug text-ink text-balance lg:text-sub">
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
                                {t('readBio')}
                                <ArrowRight size={16} />
                            </span>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** The bio window. The browser dialog gives Escape, the focus trap and focus return. */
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
                'm-auto max-h-[88dvh] w-[min(52rem,calc(100vw-2rem))] animate-pop flex-col ' +
                'border border-line bg-surface p-0 text-ink backdrop:bg-ink/60 open:flex'
            }
        >
            {person && (
                <>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('close')}
                        className={
                            'absolute right-2 top-2 z-10 inline-flex h-11 w-11 items-center ' +
                            'justify-center bg-surface text-ink transition-colors hover:text-green'
                        }
                    >
                        <X size={22} aria-hidden="true" />
                    </button>
                    <div className="min-h-0 flex-1 overflow-y-auto px-7 pb-20 pt-12 md:px-16 md:pb-16 md:pt-14">
                        {/* The photo and the name sit in the middle, above the bio. */}
                        <div className="flex flex-col items-center gap-7 text-center">
                            <Photo
                                person={person}
                                className="w-36 shrink-0 ring-offset-surface"
                            />
                            <div className="max-w-[36ch]">
                                <h2 id="bio-name" className="font-serif text-title-sm text-ink text-balance">
                                    {person.name}
                                </h2>
                                <p className="mt-2 text-body leading-snug text-ink text-balance">
                                    {person.role}
                                </p>
                                <p className="mt-1 text-ui leading-snug text-muted text-balance">
                                    {person.org}
                                </p>
                            </div>
                        </div>
                        {/* One size for every paragraph, with a long line height to read easily. */}
                        <div
                            className={
                                'mx-auto mt-10 max-w-[64ch] space-y-6 border-t border-line pt-10 ' +
                                'text-body leading-[1.8] text-ink'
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
