import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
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

            <Group title="Speakers" people={speakers.filter((s) => !s.team)} />
            <Group title="Team" people={speakers.filter((s) => s.team)} />
        </>
    );
}

function Group({ title, people }) {
    return (
        <section className="mt-12 border-t border-line pt-8">
            <SubTitle as="h2">{title}</SubTitle>
            <ul
                className={
                    'mt-8 grid grid-cols-2 gap-x-4 gap-y-12 text-center md:grid-cols-3 ' +
                    'md:gap-x-6 lg:grid-cols-4'
                }
            >
                {people.map(({ name, role, org, photo, focus }) => (
                    <li key={name}>
                        <Photo photo={photo} name={name} focus={focus} className="max-w-[11rem]" />
                        <h3 className="mt-4 font-serif text-[1.125rem] leading-snug text-ink md:text-[1.25rem]">
                            {name}
                        </h3>
                        <p className="mt-1 text-meta leading-snug text-ink">{role}</p>
                        <p className="text-meta leading-snug text-muted">{org}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
}
