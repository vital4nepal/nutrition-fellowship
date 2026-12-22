import { t, useLanguage } from './i18n/index.js';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ArrowDown, ArrowRight, Download } from 'lucide-react';
import About from './components/About';
import CookieBanner, { openCookieSettings } from './components/CookieBanner';
import { Flyer, LabFacts, LabParts, PartnerLogos, SessionPlan } from './components/D4nParts';
import Navbar from './components/Navbar';
import Slideshow from './components/Slideshow';
import SurveyCards from './components/SurveyCards';
import Events from './components/Events';
import EntryList from './components/EntryList';
import { JoinBand } from './components/Join';
import Thoughts from './components/Thoughts';
import ScrollToHash from './components/ScrollToHash';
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
    underlineLink,
} from './components/ui';
import { initiatives } from './data/initiatives';
import { resources } from './data/resources';
import { d4n, email, emailHref, maintenance, socials } from './data/site';

// Charts, spreadsheet and PDF code load only when a visitor opens /nutrition-dashboard.
const Dashboard = lazy(() => import('./dashboard'));

// The calendar code loads only when a visitor reaches the home page list or a calendar page.
const Calendar = lazy(() => import('./calendar/Calendar'));
const Upcoming = lazy(() => import('./calendar/Calendar').then((m) => ({ default: m.Upcoming })));
const Organizer = lazy(() => import('./calendar/Organizer'));

// The chat button loads after the page, so its code and chart data stay out of the main script.
const Chatbot = lazy(() => import('./components/Chatbot'));

// Every page except the home page loads on demand, so the home page ships less script.
const ChapterPage = lazy(() => import('./components/ChapterPage'));
const ComingSoon = lazy(() => import('./components/ComingSoon'));
const ContactPage = lazy(() => import('./components/ContactPage'));
const JoinPage = lazy(() => import('./components/JoinPage'));
const PrivacyPage = lazy(() => import('./components/PrivacyPage'));
const NotFound = lazy(() => import('./components/NotFound'));
const ResourcesPage = lazy(() => import('./components/ResourcesPage'));
const SpeakersPage = lazy(() => import('./components/SpeakersPage'));
const InitiativePage = lazy(() =>
    import('./components/InitiativePage').then((m) => ({ default: m.InitiativePage })),
);
const EventPage = lazy(() =>
    import('./components/ContentPage').then((m) => ({ default: m.EventPage })),
);
const ResourcePage = lazy(() =>
    import('./components/ContentPage').then((m) => ({ default: m.ResourcePage })),
);

const innerPages = [
    { path: '/profile', get title() { return t('nutritionProfile'); } },
    { path: '/policy2025', get title() { return t('nutritionPolicy2025'); } },
    { path: '/aiinnutrition', get title() { return t('researchOnAIInNutrition'); } },
    { path: '/nfn2ndmeetblog', get title() { return t('number2ndNutritionFellowshipForNepalMeetBlog'); } },
    { path: '/nrcinternblog', get title() { return t('internshipAtNutritionRehabilitationCenter'); } },
];

const announcements = [
    {
        get title() { return t('number2ndNutritionFellowshipForNepalMeet'); },
        date: '01/17/2025',
        get description() { return t('weAreExcitedForTheGatheringOf'); },
    },
];

const usefulLinks = [
    { href: '/nutrition-dashboard', get label() { return t('nutritionDashboard'); } },
    { href: '/resources', get label() { return t('resources'); } },
    { href: 'http://www.nnfsp.gov.np/', get label() { return t('nepalNutritionAndFoodSecurityPortal'); } },
];

const D4N_HIGHLIGHTS = '/events/d4n-2026-learning-lab';

// Newest first. A `clip` slide is a muted 5 second video (`.webm`, `.mp4`) with a same-name poster.
// `focus` keeps the faces inside the crop. Tile sizes below 1024px are thirds of the screen less 2rem.
const BIG_TILE = '(min-width: 1024px) 540px, calc((100vw - 2rem) * 2 / 3)';
const SMALL_TILE = '(min-width: 1024px) 270px, calc((100vw - 2rem) / 3)';
const slides = [
    {
        name: 'd4n-2026-session',
        get caption() { return `${t('colomboLab')}, ${d4n.labDate}, ${d4n.labTime}`; },
        action: { get label() { return t('seeHighlights'); }, href: D4N_HIGHLIGHTS },
        focus: '10% 50%',
        width: 1280,
        duration: 8000,
    },
    {
        name: 'vitamin-a',
        get caption() { return t('nationalVitaminASupplementationMonitoringByStudents'); },
        collage: [
            { name: 'vita-2', focus: '55% 45%', area: 'col-span-2 row-span-3', sizes: BIG_TILE },
            { name: 'vita-1', focus: '50% 40%', area: '', sizes: SMALL_TILE },
            { name: 'vita-5', focus: '50% 45%', area: '', sizes: SMALL_TILE },
            { name: 'vita-6', focus: '45% 55%', area: '', sizes: SMALL_TILE },
        ],
    },
    {
        name: 'strategy-meeting',
        get caption() { return t('strategyMeetingWithJPGSPHBRACUniversity'); },
        focus: '50% 25%',
        width: 1280,
    },
    {
        name: 'computer-lab-session',
        get caption() { return t('dataCampDietaryAssessmentSindhUniversityPakistan'); },
        focus: '50% 55%',
    },
    {
        name: 'brac-bangladesh-camp',
        get caption() { return t('whaAssessmentCampInBangladeshUniversityOf'); },
        clip: true,
    },
    {
        name: 'second-meet',
        get caption() { return t('number2ndNutritionFellowshipForNepalMeetJanuary'); },
        focus: '50% 40%',
    },
    { name: 'canva-workshop', get caption() { return t('canvaWorkshopFebruary2025'); }, focus: '50% 50%' },
    {
        name: 'primeasia-bia-training',
        get caption() { return t('studentsWereTrainedOnBioelectricalImpedanceAnalysis'); },
        portrait: true,
    },
];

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

    // The big photo, darkened to the slide colour, sits behind the tiles. It makes slide 0 full size,
    // so Chrome does not count each later slide as a new, later Largest Contentful Paint.
    const backdrop = wanted
        ? `linear-gradient(rgb(29 36 32 / 0.97), rgb(29 36 32 / 0.97)), url(/hero/${tiles[0].name}.webp)`
        : undefined;

    return (
        <div
            style={{ backgroundImage: backdrop }}
            className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 bg-ink bg-cover bg-center"
        >
            {tiles.map(({ name, focus, area, sizes }, index) => {
                const done = () =>
                    setLoaded((set) => (set.has(index) ? set : new Set(set).add(index)));
                // The small tiles wait for the big one, so it gets the whole connection first.
                const load = wanted && (index === 0 || loaded.has(0));
                return (
                    <img
                        key={name}
                        src={load ? `/hero/${name}.webp` : undefined}
                        srcSet={
                            load
                                ? `/hero/${name}-500.webp 500w, /hero/${name}.webp 1000w`
                                : undefined
                        }
                        sizes={sizes}
                        alt=""
                        fetchpriority={index === 0 ? 'high' : 'low'}
                        onLoad={done}
                        onError={done}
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
function Clip({ name, visible, wanted, playable, onSettle, className }) {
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

    return (
        <video
            ref={video}
            muted
            loop
            playsInline
            preload={wanted ? 'auto' : 'none'}
            poster={wanted ? `/hero/${name}.webp` : undefined}
            onLoadedData={onSettle}
            className={className}
        >
            {wanted && (
                <>
                    <source src={`/hero/${name}.webm`} type="video/webm" />
                    <source src={`/hero/${name}.mp4`} type="video/mp4" onError={onSettle} />
                </>
            )}
        </video>
    );
}

const highlights = [
    {
        image: '/KeyHighlights/thumbs/D4N 2026 Learning Lab-128.webp',
        get topic() { return t('d4n2026LearningLab'); },
        get description() { return t('highlightsFromTheSessionInColomboSri'); },
        link: D4N_HIGHLIGHTS,
    },
];

const cardLink =
    'inline-flex min-h-11 items-center gap-2 font-semibold underline-offset-4 ' +
    'transition-colors hover:underline';

const getDocuments = () => [
    {
        get category() { return t('reports'); },
        links: resources
            .find(({ id }) => id === 'reports')
            .documents.map(({ title, file }) => ({
                title,
                path: '/resources/reports',
                pdfUrl: file,
            })),
    },
    {
        get category() { return t('policiesAndPlans'); },
        links: [{ get title() { return t('nutritionPolicy2025'); }, path: '/policy2025' }],
    },
    {
        get category() { return t('blogs'); },
        links: [
            { get title() { return t('number2ndNutritionFellowshipForNepalMeet'); }, path: '/nfn2ndmeetblog' },
            { get title() { return t('internshipAtNutritionRehabilitationCenter'); }, path: '/nrcinternblog' },
        ],
    },
    {
        get category() { return t('research'); },
        links: [{ get title() { return t('aiInNutrition'); }, path: '/aiinnutrition' }],
    },
];

const rowClass = 'flex min-h-[56px] items-center justify-between border-b border-line';
const titleClass = 'block flex-1 py-3 pr-4 font-medium';
const slotClass = 'flex h-11 w-11 shrink-0 items-center justify-center';
const downloadSlot = `${slotClass} text-green transition-colors hover:bg-green hover:text-paper`;

// The body of every page except the home page. The skip link jumps to its id.
const Page = ({ padding = 'lg:py-16', children }) => (
    <main id="main" tabIndex={-1} className={`${container} py-12 outline-none ${padding}`}>
        {children}
    </main>
);

// Shown while a page script loads. It is one screen tall, so the footer stays below the fold.
const pageFallback = <main id="main" tabIndex={-1} className="min-h-[100svh] outline-none" />;

// The whole site while `maintenance` in src/data/site.js is true. Text and the contact email only.
// The server answers 200 here, so the noindex meta keeps a crawler from listing the placeholder.
function Maintenance() {
    useEffect(() => {
        const robots = document.createElement('meta');
        robots.name = 'robots';
        robots.content = 'noindex';
        document.head.append(robots);
        return () => robots.remove();
    }, []);

    return (
        <main id="main" className="grid min-h-screen place-items-center bg-paper px-4 text-center">
            <div>
                <h1 className="font-serif text-display font-semibold text-green">
                    {t('underMaintenance')}
                </h1>
                <p className="mt-4 text-body text-muted">
                    {t('weAreUpdatingTheSitePleaseCheck')}
                </p>
                <p className="mt-2 text-body text-muted">
                    {t('ifYouHaveAnyQueriesPleaseContact')}{' '}
                    <a
                        href={emailHref}
                        className={
                            'font-semibold text-green underline underline-offset-4 ' +
                            'decoration-green/40 transition-colors hover:decoration-green'
                        }
                    >
                        {email}
                    </a>
                    .
                </p>
            </div>
        </main>
    );
}

/**
 * After a page change, focus moves to main and a live region reads the title.
 * It renders after Routes, so its effect runs after the page sets document.title.
 */
function RouteFocus() {
    const { pathname, hash } = useLocation();
    const previous = useRef(pathname);
    const announcer = useRef(null);

    useEffect(() => {
        if (previous.current === pathname) {
            return;
        }
        previous.current = pathname;
        if (!hash) {
            document.getElementById('main')?.focus({ preventScroll: true });
        }
        announcer.current.textContent = document.title;
    }, [pathname, hash]);

    return <div ref={announcer} role="status" className="sr-only" />;
}

function App() {
    // Re-render the route tree in place, preserving forms and navigation state.
    useLanguage();
    if (maintenance) {
        return <Maintenance />;
    }

    return (
        <Router>
            <ScrollToHash />
            <a
                href="#main"
                className={
                    'sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] ' +
                    'focus:bg-green focus:px-4 focus:py-3 focus:font-semibold focus:text-paper'
                }
            >
                {t('skipToContent')}
            </a>
            <header
                data-section="topbar"
                className="sticky top-0 z-50 h-16 lg:h-[72px] bg-paper border-b border-line"
            >
                <div className={`${container} flex h-full items-center gap-4`}>
                    <a
                        href="/"
                        className="group flex min-h-11 min-w-11 shrink-0 items-center gap-3"
                    >
                        <img
                            src="/nf-logo-128.png"
                            width="128"
                            height="128"
                            alt=""
                            className="h-11 lg:h-12 w-auto"
                        />
                        <span
                            className={
                                'hidden font-serif text-body font-semibold text-green ' +
                                `sm:block ${groupTitleLink}`
                            }
                        >
                            Nutrition Fellowship
                        </span>
                        <span className="sr-only sm:hidden">Nutrition Fellowship</span>
                    </a>

                    <Navbar />
                </div>
            </header>

            <Suspense fallback={pageFallback}>
            <Routes>
                <Route
                    path="/"
                    element={
                        <main id="main" tabIndex={-1} className="outline-none">
                            <section
                                data-section="hero"
                                className={`${container} pb-12 pt-6 lg:pb-16 lg:pt-8`}
                            >
                                <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
                                    <div className="lg:col-span-8">
                                        <SectionTitle
                                            as="h1"
                                            className="mb-6 animate-rise lg:mb-8"
                                        >
                                            Nutrition Fellowship
                                        </SectionTitle>
                                        <div className="animate-rise [animation-delay:120ms]">
                                            <Slideshow
                                                label={t('fellowshipHighlights')}
                                                slides={slides}
                                                // One hero slide: a collage, a clip or a photo.
                                                renderSlide={(
                                                    {
                                                        name,
                                                        collage,
                                                        clip,
                                                        portrait,
                                                        focus,
                                                        width = 1600,
                                                    },
                                                    { layer, visible, wanted, playable, settle }
                                                ) => {
                                                    if (clip) {
                                                        return (
                                                            <Clip
                                                                key={name}
                                                                name={name}
                                                                visible={visible}
                                                                wanted={wanted}
                                                                playable={playable}
                                                                onSettle={settle}
                                                                className={
                                                                    `${layer} ` +
                                                                    'h-full w-full object-cover'
                                                                }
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
                                                        <img
                                                            key={name}
                                                            src={
                                                                wanted
                                                                    ? `/hero/${name}.webp`
                                                                    : undefined
                                                            }
                                                            srcSet={
                                                                wanted && !portrait
                                                                    ? `/hero/${name}-800.webp ` +
                                                                        `800w, /hero/${name}.webp ` +
                                                                        `${width}w`
                                                                    : undefined
                                                            }
                                                            sizes="(min-width: 1024px) 800px, 100vw"
                                                            alt=""
                                                            fetchpriority={
                                                                name === slides[0].name
                                                                    ? 'high'
                                                                    : undefined
                                                            }
                                                            onLoad={settle}
                                                            onError={settle}
                                                            style={{ objectPosition: focus }}
                                                            className={
                                                                `${layer} h-full w-full ` +
                                                                (portrait
                                                                    ? 'bg-ink object-contain'
                                                                    : 'object-cover')
                                                            }
                                                        />
                                                    );
                                                }}
                                            />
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
                                        <article
                                            className={
                                                'flex flex-col border border-line bg-surface p-6'
                                            }
                                        >
                                            <h2 className="text-sub text-green">
                                                {t('studentPulseSurvey')}
                                            </h2>
                                            <p className="mt-3 text-body">
                                                {t('voiceAndAppealsOfNutritionStudentsIn')}
                                            </p>
                                            <a
                                                href="/#dashboard"
                                                className={`${cardLink} pt-2 text-green`}
                                            >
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
                                            <p className="mt-3 text-body text-paper/90">
                                                {d4n.theme}
                                            </p>
                                            <p className="mt-2 text-body text-paper/90">
                                                {d4n.labDate}, {d4n.labTime}{t('hybridAtThe')} {d4n.venue}.
                                            </p>
                                            <div
                                                className={
                                                    'mt-auto flex flex-wrap items-center gap-x-6 ' +
                                                    'gap-y-2 pt-4'
                                                }
                                            >
                                                <a href="/#d4n" className={cardLink}>
                                                    {t('details')}
                                                    <ArrowDown size={18} aria-hidden="true" />
                                                </a>
                                            </div>
                                        </article>
                                        <div
                                            id="highlights"
                                            className="mt-4 sm:col-span-2 lg:col-span-1"
                                        >
                                            <SectionTitle size="sidebar">
                                                {t('keyHighlightsAlerts')}
                                            </SectionTitle>
                                            <ul className="mt-4 border-t border-line">
                                                {highlights.map((highlight) => (
                                                    <li key={highlight.topic}>
                                                        <SiteLink
                                                            href={highlight.link}
                                                            className={
                                                                'group flex min-h-[80px] gap-4 ' +
                                                                'border-b border-line py-3'
                                                            }
                                                        >
                                                            <img
                                                                loading="lazy"
                                                                src={highlight.image}
                                                                alt=""
                                                                width={56}
                                                                height={56}
                                                                className={
                                                                    'h-12 w-12 shrink-0 ' +
                                                                    'object-cover lg:h-14 lg:w-14'
                                                                }
                                                            />
                                                            <span className="min-w-0">
                                                                <span
                                                                    className={
                                                                        'block text-body ' +
                                                                        'font-semibold text-ink ' +
                                                                        groupTitleLink
                                                                    }
                                                                >
                                                                    {highlight.topic}
                                                                </span>
                                                                <span
                                                                    className={
                                                                        'line-clamp-2 text-meta ' +
                                                                        'text-muted ' +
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
                                <SectionTitle>
                                    {t('southAsianStudentsAspirationsAndChallenges')}
                                </SectionTitle>
                                <p className="mt-3 max-w-[60ch] text-body">
                                    {t('inTheSouthAsiaPulseSurveyWe')}
                                </p>
                                <SurveyCards />
                            </Section>

                            <Section name="d4n" id="d4n">
                                <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                                    <div className="lg:col-span-7">
                                        <SectionTitle>{t('d4n2026LearningLab')}</SectionTitle>
                                        <p
                                            className={
                                                'mt-4 max-w-[48ch] font-serif text-sub ' +
                                                'font-semibold text-ink'
                                            }
                                        >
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
                                            <a
                                                href={emailHref}
                                                className={`font-semibold text-green ${textLink}`}
                                            >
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
                                <ul
                                    className={
                                        'nf-stagger grid border-t border-line lg:grid-cols-3 ' +
                                        'lg:gap-8'
                                    }
                                >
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
                                                            'h-14 w-14 shrink-0 border ' +
                                                            'border-line object-cover ' +
                                                            'transition-transform ' +
                                                            'duration-300 group-hover:scale-105 ' +
                                                            'md:h-16 md:w-16'
                                                        }
                                                    />
                                                    <span
                                                        className={
                                                            'text-body font-semibold ' +
                                                            groupTitleLink
                                                        }
                                                    >
                                                        {words.join(' ')}{' '}
                                                        {/* The last word and the arrow share one nowrap span, so the arrow never wraps alone. */}
                                                        <span className="whitespace-nowrap">
                                                            {last}
                                                            <ArrowRight
                                                                size={18}
                                                                aria-hidden="true"
                                                                className={
                                                                    'ml-1 inline-block ' +
                                                                    'align-text-bottom ' +
                                                                    'transition-transform ' +
                                                                    'group-hover:translate-x-1'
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
                                <SectionTitle className="mb-8">
                                    {t('resourcesAndPublications')}
                                </SectionTitle>
                                <div className="grid gap-8 md:grid-cols-2 xl:grid-cols-4">
                                    {getDocuments().map(({ category, links }) => (
                                        <div key={category} className="border-t border-ink pt-4">
                                            <SubTitle>{category}</SubTitle>
                                            <ul className="mt-2">
                                                {/* Every row ends in the same 44px slot. A PDF row has two links: title and download. */}
                                                {links.map(({ title, path, pdfUrl }) =>
                                                    pdfUrl ? (
                                                        <li key={title} className={rowClass}>
                                                            <Link
                                                                to={path}
                                                                className={
                                                                    `${titleClass} ` + textLink
                                                                }
                                                            >
                                                                {title}
                                                            </Link>
                                                            <a
                                                                href={pdfUrl}
                                                                download
                                                                aria-label={`${t('download')} ${title}`}
                                                                className={downloadSlot}
                                                            >
                                                                <Download
                                                                    size={20}
                                                                    aria-hidden="true"
                                                                />
                                                            </a>
                                                        </li>
                                                    ) : (
                                                        <li key={title}>
                                                            <Link
                                                                to={path}
                                                                className={`group ${rowClass}`}
                                                            >
                                                                <span
                                                                    className={
                                                                        `${titleClass} ` +
                                                                        groupTitleLink
                                                                    }
                                                                >
                                                                    {title}
                                                                </span>
                                                                <span
                                                                    aria-hidden="true"
                                                                    className={
                                                                        `${slotClass} text-muted ` +
                                                                        'transition-colors ' +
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

                            <Events />
                            <Section
                                name="updates"
                                bordered={false}
                                padding="pb-12 lg:pb-16"
                                className="grid gap-10 md:grid-cols-2 md:gap-8"
                            >
                                <Suspense fallback={null}><Upcoming /></Suspense>
                                <EntryList heading={t('announcements')} entries={announcements} />
                            </Section>
                            <Thoughts />
                        </main>
                    }
                />
                <Route
                    path="/initiatives/:id"
                    element={
                        <Page>
                            <InitiativePage />
                        </Page>
                    }
                />
                <Route
                    path="/chapters/:id"
                    element={
                        <Page>
                            <ChapterPage />
                        </Page>
                    }
                />
                <Route
                    path="/join"
                    element={
                        <Page>
                            <JoinPage />
                        </Page>
                    }
                />
                <Route
                    path="/contact"
                    element={
                        <Page>
                            <ContactPage />
                        </Page>
                    }
                />
                <Route
                    path="/privacy"
                    element={
                        <Page>
                            <PrivacyPage />
                        </Page>
                    }
                />
                <Route
                    path="/d4n-speakers"
                    element={
                        <Page>
                            <SpeakersPage />
                        </Page>
                    }
                />
                <Route
                    path="/resources"
                    element={
                        <Page>
                            <ResourcesPage />
                        </Page>
                    }
                />
                <Route
                    path="/resources/:id"
                    element={
                        <Page>
                            <ResourcePage />
                        </Page>
                    }
                />
                <Route path="/calendar" element={<Page><Calendar /></Page>} />
                <Route path="/calendar/submit" element={<Page><Organizer /></Page>} />
                <Route path="/admin/calendar" element={<Page><Organizer admin /></Page>} />
                <Route
                    path="/events/:id"
                    element={
                        <Page>
                            <EventPage />
                        </Page>
                    }
                />
                <Route
                    path="/nutrition-dashboard/*"
                    element={
                        <main id="main" tabIndex={-1} className="outline-none">
                            <Suspense
                                fallback={
                                    <p
                                        role="status"
                                        className={`${container} py-12 text-body text-muted`}
                                    >
                                        {t('loadingTheDashboard')}
                                    </p>
                                }
                            >
                                <Dashboard />
                            </Suspense>
                        </main>
                    }
                />
                {innerPages.map(({ path, title }) => (
                    <Route
                        key={path}
                        path={path}
                        element={
                            <Page>
                                <ComingSoon title={title} />
                            </Page>
                        }
                    />
                ))}
                <Route
                    path="*"
                    element={
                        <Page padding="lg:py-24">
                            <NotFound />
                        </Page>
                    }
                />
            </Routes>
            </Suspense>
            <RouteFocus />
            <Suspense fallback={null}>
                <Chatbot />
            </Suspense>
            <CookieBanner />

            <footer
                data-section="footer"
                className="bg-deep text-paper [--nf-green:theme(colors.paper)]"
            >
                <div className={`${container} py-14`}>
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-y-10">
                        <div className="md:col-span-2 lg:col-span-5">
                            <img
                                src="/nf-logo-128.png"
                                width="128"
                                height="128"
                                alt="Nutrition Fellowship"
                                className="h-16 w-auto"
                            />
                            <p className="mt-4 max-w-[60ch] text-ui">
                                {t('boundByPurposeUnitedForNutrition')}
                                <br />{t('aFellowshipToNourishGenerations')}
                            </p>
                        </div>

                        <div className="lg:col-span-3 lg:col-start-7">
                            <SubTitle as="h2" tone="text-inherit">
                                {t('usefulLinks')}
                            </SubTitle>
                            <ul className="mt-2">
                                {usefulLinks.map((link) => (
                                    <li key={link.href}>
                                        <SiteLink
                                            href={link.href}
                                            className={
                                                'flex min-h-11 items-center text-meta ' +
                                                underlineLink
                                            }
                                        >
                                            {link.label}
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="lg:col-span-3">
                            <SubTitle as="h2" tone="text-inherit">
                                {t('getInTouch')}
                            </SubTitle>
                            <div className="flex items-center mt-2 gap-3">
                                {socials.map((social) => (
                                    <a
                                        key={social.name}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.name}
                                        className={
                                            'flex h-11 w-11 items-center justify-center ' +
                                            'transition-colors border border-paper/30 ' +
                                            'hover:border-paper'
                                        }
                                    >
                                        <svg
                                            viewBox={social.viewBox}
                                            fill="currentColor"
                                            aria-hidden="true"
                                            className="h-[18px] overflow-visible"
                                        >
                                            <path d={social.path} />
                                        </svg>
                                    </a>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div
                        className={
                            'mt-10 flex flex-col gap-2 border-t border-paper/20 pt-6 text-meta ' +
                            'md:flex-row md:items-center md:justify-between md:gap-8'
                        }
                    >
                        <p className="flex flex-wrap items-center gap-x-1">
                            {t('questionsEmailUsAt')}
                            <a
                                href={emailHref}
                                className={`flex min-h-11 items-center ${underlineLink}`}
                            >
                                {email}
                            </a>
                        </p>
                        <div className="flex flex-col gap-2 md:items-end md:text-right">
                            <div className="flex flex-wrap gap-x-6 md:justify-end">
                                <Link to="/privacy" className={`flex min-h-11 items-center ${underlineLink}`}>
                                    {t('privacyPolicy')}
                                </Link>
                                <button
                                    type="button"
                                    onClick={openCookieSettings}
                                    className={`flex min-h-11 items-center ${underlineLink}`}
                                >
                                    {t('cookieSettings')}
                                </button>
                            </div>
                            <p>
                                {t('copyright')} {new Date().getFullYear()} SidArt Foundation.
                                <br />
                                {t('allRightsReserved')}
                            </p>
                        </div>
                    </div>
                </div>
            </footer>
        </Router>
    );
}

export default App;
