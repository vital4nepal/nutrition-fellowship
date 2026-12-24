import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Download } from 'lucide-react';
import { Upcoming } from '../calendar/Calendar';
import { slashDate } from '../data/dates';
import { initiatives } from '../data/initiatives';
import { d4n, email, emailHref } from '../data/site';
import { localize, t, useLanguage } from '../i18n/index.js';
import About from './About';
import { Flyer, LabFacts, LabParts, PartnerLogos, SessionPlan } from './D4nParts';
import EntryList from './EntryList';
import Events from './Events';
import { JoinBand } from './Join';
import { Link } from './page';
import Slideshow, { SlideImage } from './Slideshow';
import SurveyCards from './SurveyCards';
import Thoughts from './Thoughts';
import {
    Section,
    SectionTitle,
    SiteLink,
    SubTitle,
    container,
    groupTitleLink,
    outlineButton,
    primaryButton,
    textLink,
} from './ui';

const D4N_HIGHLIGHTS = '/events/d4n-2026-learning-lab';

// Tile sizes below 1024px are thirds of the screen less 2rem. The first tile is the big one.
const BIG_TILE = '(min-width: 1024px) 540px, calc((100vw - 2rem) * 2 / 3)';
const SMALL_TILE = '(min-width: 1024px) 270px, calc((100vw - 2rem) / 3)';

// Staggers the four campaign photos as they load.
function Collage({ tiles, wanted, onSettle }) {
    const [loaded, setLoaded] = useState(() => new Set());
    // The slide counts as shown once every tile is in, so the next slide never races the tiles.
    const complete = loaded.size === tiles.length;
    useEffect(() => {
        if (complete) {
            onSettle();
        }
    }, [complete, onSettle]);

    return (
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 bg-ink">
            {tiles.map(({ src, srcSet, focus }, index) => {
                const done = () =>
                    setLoaded((set) => (set.has(index) ? set : new Set(set).add(index)));
                // The small tiles wait for the big one, so it gets the whole connection first.
                const load = wanted && (index === 0 || loaded.has(0));
                const area = index === 0 ? 'col-span-2 row-span-3' : '';
                return (
                    <SlideImage
                        key={src}
                        src={load ? src : undefined}
                        srcSet={load ? srcSet : undefined}
                        sizes={index === 0 ? BIG_TILE : SMALL_TILE}
                        alt=""
                        fetchPriority={index === 0 ? 'high' : 'low'}
                        onSettle={done}
                        style={{ objectPosition: focus, animationDelay: `${index * 140}ms` }}
                        // The big tile shows as soon as it paints, so it counts as the first photo.
                        className={
                            `h-full w-full object-cover ${area} ` +
                            (index === 0 ? '' : loaded.has(index) ? 'animate-tile' : 'opacity-0')
                        }
                    />
                );
            })}
        </div>
    );
}

/**
 * A muted clip that restarts each time its slide shows. `playable` is false under reduced motion.
 * The last source reports an error when neither format plays, so the slideshow never waits.
 */
function Clip({ poster, clip, visible, wanted, playable, onSettle, className }) {
    const video = useRef(null);
    useEffect(() => {
        const element = video.current;
        if (visible && playable) {
            element.currentTime = 0;
            element.play().catch(() => {});
        } else {
            element.pause();
        }
    }, [visible, playable]);
    // A video from the server HTML can load or fail before React is there.
    useEffect(() => {
        const { readyState, networkState, NETWORK_NO_SOURCE } = video.current;
        if (readyState >= 2 || networkState === NETWORK_NO_SOURCE) {
            onSettle();
        }
        // Only the load that React could not see.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <video
            ref={video}
            muted
            loop
            playsInline
            preload={wanted ? 'auto' : 'none'}
            poster={wanted ? poster : undefined}
            onLoadedData={onSettle}
            className={className}
        >
            {wanted && (
                <>
                    <source src={clip.webm} type="video/webm" />
                    <source src={clip.mp4} type="video/mp4" onError={onSettle} />
                </>
            )}
        </video>
    );
}

const cardLink =
    'inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 ' +
    'transition-colors hover:underline';

const getDocuments = (resources) => [
    {
        category: t('reports'),
        links: (resources.find(({ id }) => id === 'reports')?.documents ?? []).map(
            ({ title, file }) => ({ title, path: '/resources/reports', pdfUrl: file })
        ),
    },
    {
        category: t('policiesAndPlans'),
        links: [{ title: t('nutritionPolicy2025'), path: '/policy2025' }],
    },
    {
        category: t('blogs'),
        links: [
            { title: t('number2ndNutritionFellowshipForNepalMeet'), path: '/nfn2ndmeetblog' },
            { title: t('internshipAtNutritionRehabilitationCenter'), path: '/nrcinternblog' },
        ],
    },
    {
        category: t('research'),
        links: [{ title: t('aiInNutrition'), path: '/aiinnutrition' }],
    },
];

const rowClass = 'flex min-h-[56px] items-center justify-between border-b border-line';
const titleClass = 'block flex-1 py-3 pr-4 font-medium';
const slotClass = 'flex h-11 w-11 shrink-0 items-center justify-center';
const downloadSlot = `${slotClass} text-green transition-colors hover:bg-green hover:text-paper`;

/** The body of the home page. The CMS entries arrive as props. */
export default function HomePage({ slides, highlights, events, announcements, resources, programs }) {
    useLanguage();
    const shownSlides = slides.map(localize);

    return (
        <>
            <section data-section="hero" className={`${container} pb-12 pt-6 lg:pb-16 lg:pt-8`}>
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-8">
                        <SectionTitle as="h1" className="mb-6 animate-rise lg:mb-8">
                            Nutrition Fellowship
                        </SectionTitle>
                        <div className="animate-rise [animation-delay:120ms]">
                            {shownSlides.length > 0 && (
                                <Slideshow
                                    label={t('fellowshipHighlights')}
                                    slides={shownSlides}
                                    // One hero slide: a collage, a clip or a photo.
                                    renderSlide={(
                                        { name, src, srcSet, collage, clip, portrait, focus },
                                        { layer, visible, wanted, playable, settle }
                                    ) => {
                                        if (clip) {
                                            return (
                                                <Clip
                                                    key={name}
                                                    poster={src}
                                                    clip={clip}
                                                    visible={visible}
                                                    wanted={wanted}
                                                    playable={playable}
                                                    onSettle={settle}
                                                    className={`${layer} h-full w-full object-cover`}
                                                />
                                            );
                                        }
                                        if (collage) {
                                            return (
                                                <div key={name} className={layer}>
                                                    <Collage
                                                        tiles={collage}
                                                        wanted={wanted}
                                                        onSettle={settle}
                                                    />
                                                </div>
                                            );
                                        }
                                        return (
                                            <SlideImage
                                                key={name}
                                                src={wanted ? src : undefined}
                                                srcSet={wanted ? srcSet : undefined}
                                                sizes="(min-width: 1024px) 800px, 100vw"
                                                alt=""
                                                fetchPriority={
                                                    name === shownSlides[0].name ? 'high' : undefined
                                                }
                                                onSettle={settle}
                                                style={{ objectPosition: focus }}
                                                className={
                                                    `${layer} h-full w-full ` +
                                                    (portrait ? 'bg-ink object-contain' : 'object-cover')
                                                }
                                            />
                                        );
                                    }}
                                />
                            )}
                        </div>
                        <About />
                    </div>
                    <div
                        className={
                            'grid content-start gap-4 sm:grid-cols-2 ' +
                            'lg:col-span-4 lg:grid-cols-1 lg:border-l ' +
                            'lg:border-line lg:pl-8 [&>*]:animate-rise ' +
                            '[&>*:nth-child(2)]:[animation-delay:200ms] ' +
                            '[&>*:nth-child(3)]:[animation-delay:320ms] ' +
                            '[&>*:nth-child(1)]:[animation-delay:80ms]'
                        }
                    >
                        <article className="flex flex-col border border-line bg-surface p-6">
                            <h2 className="text-sub text-green">{t('studentPulseSurvey')}</h2>
                            <p className="mt-3 text-body">{t('voiceAndAppealsOfNutritionStudentsIn')}</p>
                            <a href="/#dashboard" className={`${cardLink} pt-2 text-green`}>
                                {t('seeTheResults')}
                                <ArrowDown size={18} aria-hidden="true" />
                            </a>
                            <p className="mt-auto pt-2 text-body">
                                {t('pulseSurveyToUnderstandAspirationsChallengesAnd')}
                            </p>
                        </article>
                        <article
                            className={
                                'flex flex-col bg-deep p-6 text-paper ' +
                                '[&_:focus-visible]:outline-paper'
                            }
                        >
                            <h2 className="text-sub">{t('d4n2026LearningLab')}</h2>
                            <p className="mt-3 text-body text-paper/90">{d4n.theme}</p>
                            <p className="mt-2 text-body text-paper/90">
                                {d4n.labDate}, {d4n.labTime}{t('hybridAtThe')} {d4n.venue}.
                            </p>
                            <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-4">
                                <a href="/#d4n" className={cardLink}>
                                    {t('details')}
                                    <ArrowDown size={18} aria-hidden="true" />
                                </a>
                            </div>
                        </article>
                        <div id="highlights" className="mt-4 sm:col-span-2 lg:col-span-1">
                            <SectionTitle size="sidebar">{t('keyHighlightsAlerts')}</SectionTitle>
                            <ul className="mt-4 border-t border-line">
                                {highlights.map(localize).map((highlight) => (
                                    <li key={highlight.id}>
                                        <SiteLink
                                            href={highlight.link}
                                            className="group flex min-h-[80px] gap-4 border-b border-line py-3"
                                        >
                                            <img
                                                loading="lazy"
                                                src={highlight.image}
                                                alt=""
                                                width={56}
                                                height={56}
                                                className="h-12 w-12 shrink-0 object-cover lg:h-14 lg:w-14"
                                            />
                                            <span className="min-w-0">
                                                <span
                                                    className={
                                                        'block text-body font-semibold text-ink ' +
                                                        groupTitleLink
                                                    }
                                                >
                                                    {highlight.topic}
                                                </span>
                                                <span
                                                    className={
                                                        'line-clamp-2 text-meta text-muted ' +
                                                        'lg:line-clamp-3'
                                                    }
                                                >
                                                    {highlight.description}
                                                </span>
                                            </span>
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <Section name="dashboard" id="dashboard">
                <SectionTitle>{t('southAsianStudentsAspirationsAndChallenges')}</SectionTitle>
                <p className="mt-3 max-w-[60ch] text-body">{t('inTheSouthAsiaPulseSurveyWe')}</p>
                <SurveyCards />
            </Section>

            <Section name="d4n" id="d4n">
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                    <div className="lg:col-span-7">
                        <SectionTitle>{t('d4n2026LearningLab')}</SectionTitle>
                        <p className="mt-4 max-w-[48ch] font-serif text-sub font-semibold text-ink">
                            {d4n.theme}
                        </p>
                        <p className="mt-3 max-w-[60ch] text-body">
                            {t('deliveringForNutritionConference2026')}
                            {d4n.conferenceDates}).
                        </p>

                        <LabParts />
                        <LabFacts />

                        <div className="mt-6 flex flex-wrap items-center gap-3">
                            <Link to={D4N_HIGHLIGHTS} className={primaryButton}>
                                {t('seeHighlights')}
                                <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                            <Link to="/d4n-speakers" className={outlineButton}>
                                {t('ourSpeakers')}
                                <ArrowRight size={18} aria-hidden="true" />
                            </Link>
                        </div>
                        <p className="mt-4 text-meta text-muted">
                            {t('forMoreInformationContactUsAt')}{' '}
                            <a href={emailHref} className={`font-semibold text-green ${textLink}`}>
                                {email}
                            </a>
                        </p>

                        <SubTitle className="mt-12">{t('sessionPlan')}</SubTitle>
                        <SessionPlan />

                        <SubTitle className="mt-12">{t('organizedWith')}</SubTitle>
                        <PartnerLogos />
                    </div>

                    <Flyer className="lg:col-span-5" />
                </div>
            </Section>

            <Section name="initiatives" id="initiatives">
                <SectionTitle>{t('projectsAndInitiatives')}</SectionTitle>
                <p className="mb-8 mt-3 max-w-[60ch] text-body">
                    {t('studentsResearchersAndPolicyLeadersWorkTogether')}
                </p>
                <ul className="nf-stagger grid border-t border-line lg:grid-cols-3 lg:gap-8">
                    {initiatives.map(({ id, title, img, width, height }) => {
                        const words = title.split(' ');
                        const last = words.pop();
                        return (
                            <li key={id}>
                                <Link
                                    to={`/initiatives/${id}`}
                                    className={
                                        'group flex min-h-[80px] items-center ' +
                                        'gap-4 border-b border-line py-3 ' +
                                        'lg:border-b-0 lg:py-5'
                                    }
                                >
                                    <img
                                        loading="lazy"
                                        src={img}
                                        alt=""
                                        width={width}
                                        height={height}
                                        className={
                                            'h-14 w-14 shrink-0 border border-line object-cover ' +
                                            'transition-transform duration-300 group-hover:scale-105 ' +
                                            'md:h-16 md:w-16'
                                        }
                                    />
                                    <span className={`text-body font-semibold ${groupTitleLink}`}>
                                        {words.join(' ')}{' '}
                                        {/* The last word and the arrow share one nowrap span, so the arrow never wraps alone. */}
                                        <span className="whitespace-nowrap">
                                            {last}
                                            <ArrowRight
                                                size={18}
                                                aria-hidden="true"
                                                className={
                                                    'ml-1 inline-block align-text-bottom ' +
                                                    'transition-transform group-hover:translate-x-1'
                                                }
                                            />
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </Section>

            <JoinBand />

            <Section name="resources" id="documents">
                <SectionTitle className="mb-8">{t('resourcesAndPublications')}</SectionTitle>
                <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
                    {getDocuments(resources.map(localize)).map(({ category, links }) => (
                        <div key={category} className="border-t border-ink pt-4">
                            <SubTitle>{category}</SubTitle>
                            <ul className="mt-2">
                                {/* Every row ends in the same 44px slot. A PDF row has two links: title and download. */}
                                {links.map(({ title, path, pdfUrl }) =>
                                    pdfUrl ? (
                                        <li key={title} className={rowClass}>
                                            <Link to={path} className={`${titleClass} ${textLink}`}>
                                                {title}
                                            </Link>
                                            <a
                                                href={pdfUrl}
                                                download
                                                aria-label={`${t('download')} ${title}`}
                                                className={downloadSlot}
                                            >
                                                <Download size={20} aria-hidden="true" />
                                            </a>
                                        </li>
                                    ) : (
                                        <li key={title}>
                                            <Link to={path} className={`group ${rowClass}`}>
                                                <span className={`${titleClass} ${groupTitleLink}`}>
                                                    {title}
                                                </span>
                                                <span
                                                    aria-hidden="true"
                                                    className={
                                                        `${slotClass} text-muted transition-colors ` +
                                                        'group-hover:text-green'
                                                    }
                                                >
                                                    <ArrowRight size={20} />
                                                </span>
                                            </Link>
                                        </li>
                                    )
                                )}
                            </ul>
                        </div>
                    ))}
                </div>
            </Section>

            <Events events={events} />
            <Section
                name="updates"
                bordered={false}
                padding="pb-12 lg:pb-16"
                className="grid gap-10 md:grid-cols-2 md:gap-8"
            >
                <Upcoming programs={programs} />
                <EntryList
                    heading={t('announcements')}
                    entries={announcements
                        .map(localize)
                        .map((entry) => ({ ...entry, date: slashDate(entry.date) }))}
                />
            </Section>
            <Thoughts />
        </>
    );
}
