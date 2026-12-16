import { Link } from 'react-router-dom';
import { ArrowRight, ChartColumn, Globe, GraduationCap, HeartHandshake, Route } from 'lucide-react';
import { goals, steps } from '../data/d4n';
import { speakers } from '../data/speakers';
import { Flyer, LabFacts, PartnerLogos } from './D4nParts';
import { Photo } from './SpeakersPage';
import SurveyCards from './SurveyCards';
import { SectionTitle, SubTitle, outlineButton } from './ui';

const block = 'mt-16 border-t border-line pt-12';
const guests = speakers.filter(({ team }) => !team);

// In the order of `goals`.
const goalIcons = [HeartHandshake, ChartColumn, Globe, Route];

/** The two cards beside the photos: the event, then why it matters. */
export function D4nAside({ summary }) {
    return (
        <div className="grid gap-4">
            <section className="border border-line bg-surface p-6">
                <SubTitle as="h2" tone="text-green">
                    About the event
                </SubTitle>
                <p className="mt-3 text-ui text-ink">{summary}</p>
                <LabFacts size="text-ui" />
            </section>
            <section className="bg-deep p-6 text-paper">
                <span className="mb-4 grid h-12 w-12 place-items-center bg-paper text-deep">
                    <GraduationCap size={26} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <SubTitle as="h2" tone="text-paper">
                    Better nutrition needs trained people
                </SubTitle>
                <p className="mt-3 text-ui text-paper/90">
                    Undernutrition is still a problem in South Asia. Somebody has to run the
                    programs, read the data and push for better policy.
                </p>
                <p className="mt-3 text-ui text-paper/90">
                    Today’s nutrition students will do that work. So we asked them what they need,
                    and took their answers to the people who can change things.
                </p>
            </section>
        </div>
    );
}

/** The lower part of the D4N 2026 event page, in plain words: the survey, what we did, the goals, the people. */
export default function D4nDetails() {
    return (
        <>
            <section className={block}>
                <SectionTitle>What nutrition students need</SectionTitle>
                <p className="mt-4 max-w-[64ch] text-body">
                    Before the lab, we asked nutrition students in South Asia what they want to
                    learn, what holds them back and how they see their future.
                </p>
                <SurveyCards />
            </section>

            <div className={`${block} grid gap-10 lg:grid-cols-12 lg:gap-12`}>
                <section className="lg:col-span-7">
                    <SectionTitle>From student needs to shared solutions</SectionTitle>
                    <p className="mt-4 max-w-[56ch] text-body">
                        The lab started with what students said, then looked at the skills the work
                        needs and at what partners can do together.
                    </p>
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
                <SectionTitle>Our goals for the nutrition workforce</SectionTitle>
                <p className="mt-4 max-w-[64ch] text-body">
                    One lab does not finish the job. These are the goals we work toward with our
                    partners, up to 2030 and after.
                </p>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                    {goals.map(({ title, text }, index) => {
                        const Icon = goalIcons[index];
                        return (
                            <li
                                key={title}
                                className="flex items-start gap-5 border border-line bg-surface p-6"
                            >
                                <span
                                    className={
                                        'grid h-12 w-12 shrink-0 place-items-center bg-green ' +
                                        'text-paper'
                                    }
                                >
                                    <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
                                </span>
                                <div>
                                    <SubTitle tone="text-green">{title}</SubTitle>
                                    <p className="mt-2 text-body">{text}</p>
                                </div>
                            </li>
                        );
                    })}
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
