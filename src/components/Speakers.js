import { speakers } from '../data/speakers';
import { SubTitle } from './ui';

function Photo({ photo, name, className }) {
    // No photo yet: a flat block holds the place so the grid keeps its shape.
    return photo ? (
        <img src={photo} alt={name} loading="lazy" className={`bg-line object-cover ${className}`} />
    ) : (
        <div aria-hidden="true" className={`bg-line ${className}`} />
    );
}

/** The keynote speakers large, then the other speakers in a grid. */
export default function Speakers() {
    const keynotes = speakers.filter((s) => s.keynote);
    const others = speakers.filter((s) => !s.keynote);

    return (
        <div className="mt-16 border-t border-line pt-10">
            <SubTitle as="h3">Speakers</SubTitle>

            <ul className="mt-8 grid gap-8 border-b border-line pb-12 md:grid-cols-2 md:gap-12">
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
        </div>
    );
}
