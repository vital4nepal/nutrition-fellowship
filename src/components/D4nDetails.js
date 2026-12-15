import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { findings, goals, steps } from '../data/d4n';
import { speakers } from '../data/speakers';
import { Flyer, PartnerLogos } from './D4nParts';
import { Photo } from './SpeakersPage';
import { SectionTitle, SubTitle, outlineButton } from './ui';

const block = 'mt-16 border-t border-line pt-12';
const guests = speakers.filter(({ team }) => !team);

/** The lower part of the D4N 2026 event page, in plain words: why, the findings, what we did, the goals, the people. */
export default function D4nDetails() {
    return (
        <>
            <section className={block}>
                <SectionTitle>Better nutrition needs trained people</SectionTitle>
                <div className="mt-6 max-w-[64ch] space-y-4 text-body">
                    <p>
                        Undernutrition is still a problem in South Asia, and diets and the climate
                        are changing too. Food alone does not fix this. Somebody has to run the
                        programs, read the data and push for better policy.
                    </p>
                    <p>
                        Today’s nutrition students will do that work. So we asked them if they feel
                        ready, and took their answers to the people who can change things.
                    </p>
                </div>
            </section>

            <section className={block}>
                <SectionTitle>What students told us</SectionTitle>
                <p className="mt-6 max-w-[64ch] text-body">
                    The South Asia Pulse Survey collected more than 500 student voices. Four answers
                    stood out.
                </p>
                <ul className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                    {findings.map(({ value, text }) => (
                        <li key={text} className="border-t-2 border-green pt-4">
                            <p
                                className={
                                    'font-serif text-display font-semibold leading-none ' +
                                    'tabular-nums text-green'
                                }
                            >
                                {value}
                            </p>
                            <p className="mt-3 max-w-[28ch] text-body text-ink">{text}</p>
                        </li>
                    ))}
                </ul>
                <Link to="/#dashboard" className={`mt-8 ${outlineButton}`}>
                    See the survey results
                    <ArrowRight size={18} aria-hidden="true" />
                </Link>
            </section>

            <div className={`${block} grid gap-10 lg:grid-cols-12 lg:gap-12`}>
                <section className="lg:col-span-7">
                    <SectionTitle>What we did</SectionTitle>
                    <ol className="mt-6">
                        {steps.map(({ title, text }, index) => (
                            <li key={title} className="flex gap-5 border-t border-line py-6">
                                <span
                                    aria-hidden="true"
                                    className={
                                        'w-6 shrink-0 font-serif text-title-sm font-semibold ' +
                                        'leading-none text-accent'
                                    }
                                >
                                    {index + 1}
                                </span>
                                <div>
                                    <SubTitle>{title}</SubTitle>
                                    <p className="mt-2 max-w-[56ch] text-body">{text}</p>
                                </div>
                            </li>
                        ))}
                    </ol>
                </section>
                <Flyer className="lg:col-span-5" />
            </div>

            <section className={block}>
                <SectionTitle>What we want to change</SectionTitle>
                <p className="mt-6 max-w-[64ch] text-body">
                    One lab does not finish the job. These are the goals we work toward with our
                    partners, up to 2030 and after.
                </p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                    {goals.map(({ title, text }) => (
                        <li key={title} className="border border-line bg-surface p-6">
                            <SubTitle tone="text-green">{title}</SubTitle>
                            <p className="mt-2 text-body">{text}</p>
                        </li>
                    ))}
                </ul>
            </section>

            <section className={block}>
                <SectionTitle>Speakers</SectionTitle>
                <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
                    {guests.map((person) => (
                        <li key={person.name} className="flex items-center gap-5">
                            <Photo person={person} className="ml-1 w-20 shrink-0" />
                            <div className="min-w-0">
                                <h3 className="text-body font-semibold text-ink">{person.name}</h3>
                                <p className="text-meta text-ink">{person.role}</p>
                                <p className="text-meta text-muted">{person.org}</p>
                            </div>
                        </li>
                    ))}
                </ul>
                <Link to="/d4n-speakers" className={`mt-8 ${outlineButton}`}>
                    Speaker bios and the team
                    <ArrowRight size={18} aria-hidden="true" />
                </Link>
            </section>

            <section className={block}>
                <SubTitle as="h2">Organized with</SubTitle>
                <PartnerLogos />
            </section>
        </>
    );
}
