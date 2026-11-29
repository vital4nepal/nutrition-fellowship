import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import { speakers } from '../data/speakers';
import { SectionTitle, SubTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Learning Lab Guest Speakers and Team';
const DESCRIPTION = 'The guest speakers and the team of the D4N 2026 Learning Lab.';
const PREVIEW = 3;

function Photo({ photo, name, className }) {
    return (
        <img
            src={photo}
            alt={name}
            loading="lazy"
            className={`bg-line object-cover object-top ${className}`}
        />
    );
}

/** A short row of speakers on the home page. The whole block opens /d4n-speakers. */
export function SpeakersPreview() {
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
                            'inline-flex min-h-11 items-center gap-2 font-semibold text-green ' +
                            'underline-offset-4 group-hover:underline'
                        }
                    >
                        All {speakers.length} profiles
                        <ArrowRight size={18} aria-hidden="true" />
                    </span>
                </div>
                <ul className="mt-4 grid grid-cols-3 gap-3 md:gap-6">
                    {speakers.slice(0, PREVIEW).map(({ name, role, org, photo }) => (
                        <li key={name}>
                            <Photo photo={photo} name={name} className="aspect-[4/5] w-full" />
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

/**
 * /d4n-speakers. A photo, a name and a role for each speaker.
 * The long bio stays closed until the visitor opens it.
 */
export default function SpeakersPage() {
    useDocumentTitle(TITLE, DESCRIPTION);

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
                {DESCRIPTION}
            </p>

            <Group title="Guest speakers" people={speakers.filter((s) => !s.team)} />
            <Group title="Team" people={speakers.filter((s) => s.team)} />
        </>
    );
}

function Group({ title, people }) {
    return (
        <section className="mt-12 border-t border-line pt-8">
            <SubTitle as="h2">{title}</SubTitle>
            <ul className="mt-6 grid items-start gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
                {people.map(({ name, role, org, photo, bio }) => (
                    <li
                        key={name}
                        className="grid grid-cols-[6.5rem_1fr] gap-x-4 gap-y-4 md:block"
                    >
                        <Photo photo={photo} name={name} className="aspect-[4/5] w-full" />
                        <div className="md:mt-4">
                            <h3 className="font-serif text-[1.25rem] leading-snug text-ink">
                                {name}
                            </h3>
                            <p className="mt-1 text-meta leading-snug text-ink">{role}</p>
                            <p className="text-meta leading-snug text-muted">{org}</p>
                        </div>
                        <details className="group col-span-2 border-t border-line pt-3 md:mt-4">
                            <summary
                                className={
                                    'flex min-h-11 cursor-pointer list-none items-center gap-2 ' +
                                    'font-semibold text-green [&::-webkit-details-marker]:hidden'
                                }
                            >
                                <span className="group-open:hidden">Read bio</span>
                                <span className="hidden group-open:inline">Hide bio</span>
                                <ChevronDown
                                    size={18}
                                    aria-hidden="true"
                                    className="transition-transform group-open:rotate-180"
                                />
                            </summary>
                            <div className="mt-2 space-y-3 text-meta text-ink">
                                {bio.map((paragraph) => (
                                    <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                                ))}
                            </div>
                        </details>
                    </li>
                ))}
            </ul>
        </section>
    );
}
