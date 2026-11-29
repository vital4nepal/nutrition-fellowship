import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { speakers } from '../data/speakers';
import { SectionTitle, SubTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Speakers';
const DESCRIPTION = 'The speakers of the D4N 2026 Learning Lab.';
const PREVIEW = 4;

function Photo({ photo, name, className }) {
    // No photo yet: a flat block holds the place so the grid keeps its shape.
    return photo ? (
        <img src={photo} alt={name} loading="lazy" className={`bg-line object-cover ${className}`} />
    ) : (
        <div aria-hidden="true" className={`bg-line ${className}`} />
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
                    <SubTitle as="h3">Speakers</SubTitle>
                    <span className="inline-flex min-h-11 items-center gap-2 font-semibold text-green underline-offset-4 group-hover:underline">
                        All {speakers.length} speakers
                        <ArrowRight size={18} aria-hidden="true" />
                    </span>
                </div>
                <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
                    {speakers.slice(0, PREVIEW).map(({ name, role, org, photo }) => (
                        <li key={name}>
                            <Photo photo={photo} name={name} className="aspect-[4/5] w-full" />
                            <p className="mt-3 font-serif text-[1.125rem] leading-snug text-ink">{name}</p>
                            <p className="mt-0.5 text-meta leading-snug text-muted">
                                {role}, {org}
                            </p>
                        </li>
                    ))}
                </ul>
            </Link>
        </div>
    );
}

/** /d4n-speakers. The keynote speakers large, then the other speakers in a grid. */
export default function SpeakersPage() {
    useDocumentTitle(TITLE, DESCRIPTION);
    const keynotes = speakers.filter((s) => s.keynote);
    const others = speakers.filter((s) => !s.keynote);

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

            <ul className="mt-10 grid gap-8 border-b border-line pb-12 md:grid-cols-2 md:gap-12">
                {keynotes.map(({ name, role, org, photo }) => (
                    <li key={name} className="grid grid-cols-[7.5rem_1fr] items-end gap-5 md:grid-cols-[11rem_1fr]">
                        <Photo photo={photo} name={name} className="aspect-[4/5] w-full" />
                        <div>
                            <p className="text-meta text-muted">Keynote</p>
                            <p className="font-serif text-title-sm text-ink">{name}</p>
                            <p className="mt-1 text-meta text-muted">
                                {role}, {org}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>

            <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6 md:gap-y-10">
                {others.map(({ name, role, org, photo }) => (
                    <li key={name}>
                        <Photo photo={photo} name={name} className="aspect-[4/5] w-full" />
                        <p className="mt-3 font-serif text-[1.125rem] leading-snug text-ink">{name}</p>
                        <p className="mt-0.5 text-meta leading-snug text-muted">
                            {role}, {org}
                        </p>
                    </li>
                ))}
            </ul>
        </>
    );
}
