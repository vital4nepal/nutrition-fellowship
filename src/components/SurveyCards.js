import { t } from '../i18n/index.js';
import {
    BarChart3,
    Clock,
    GraduationCap,
    Languages,
    Microscope,
    Presentation,
    Search,
    Users,
    Wallet,
} from 'lucide-react';
import { countries, skills, themes } from '../data/pulseSurvey';
import { tickTo, useTicker } from './Ticker';
import { SubTitle } from './ui';

const TOP_ROWS = 4;
const total = countries.reduce((sum, { respondents }) => sum + respondents, 0);

// One icon for each skill that can make the top four, by id.
const skillIcons = {
    research: Search,
    'data-analysis': BarChart3,
    'public-speaking': Presentation,
    leadership: Users,
};

/** The most frequent skills. Equal counts keep the data file order. */
const getTopSkills = () => skills
    .map((row) => {
        const count = row.counts.reduce((sum, value) => sum + value, 0);
        return {
            ...row,
            count,
            share: Math.round((count / total) * 100),
            icon: skillIcons[row.id],
        };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_ROWS);

const card = 'flex flex-col border border-t-2 border-line bg-surface p-5';

// Greens for what students want and know, orange for what holds them back.
const hues = {
    skills: { rule: 'border-t-green', text: 'text-green' },
    challenges: { rule: 'border-t-accent', text: 'text-accent' },
    policy: { rule: 'border-t-deep', text: 'text-deep', wedge: 'fill-deep' },
    // `numbers`: large type, not pies.
    career: { rule: 'border-t-accent', text: 'text-accent', numbers: true },
};

// The owner's figure, the same "500+" as Our Reach on the About page.
// The skill shares below are shares of the pulse survey respondents only.
const VOICES = 500;

/** The students heard, then the top skills. Figures count up on first view; screen readers get the finals. */
const SkillStats = ({ hue }) => {
    const [ref, progress] = useTicker();
    return (
        <div ref={ref}>
            <p className="flex items-center gap-3 border-b border-line pb-4">
                <span
                    className={
                        'inline-grid shrink-0 font-serif text-display font-semibold leading-none ' +
                        `tabular-nums ${hue.text}`
                    }
                    aria-hidden="true"
                >
                    {/* The final figure holds the width, so the text beside it never wraps anew. */}
                    <span className="invisible col-start-1 row-start-1">{VOICES}+</span>
                    <span className="col-start-1 row-start-1">{tickTo(VOICES, progress)}+</span>
                </span>
                <span className="sr-only">{VOICES}+</span>
                <span className="text-meta text-ink">
                    {t('studentsHaveSharedTheirAspirationsChallengesAndAlt')}
                </span>
            </p>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4">
                {getTopSkills().map(({ id, label, share, icon: Icon }) => (
                    <li key={id} className="flex flex-col">
                        <span className="flex items-center gap-2.5" aria-hidden="true">
                            <span className={`shrink-0 ${hue.text}`}>
                                <Icon size={24} strokeWidth={1.75} />
                            </span>
                            <span
                                className={
                                    'font-serif text-title-sm font-semibold leading-none ' +
                                    `tabular-nums ${hue.text}`
                                }
                            >
                                {tickTo(share, progress)}%
                            </span>
                        </span>
                        <span className="sr-only">
                            {share}{t('want')} {label}
                        </span>
                        <span className="mt-1 text-ui font-semibold text-ink" aria-hidden="true">
                            {label}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

// One icon for each challenge, in the order of `items` in the data.
const challengeIcons = [GraduationCap, Clock, Microscope, Languages, Wallet];

const ChallengeList = ({ items, note, hue }) => (
    <>
        <ul className="space-y-3">
            {items.map((item, index) => {
                const Icon = challengeIcons[index];
                return (
                    <li key={item} className="flex items-start gap-3 text-ui text-ink">
                        <span className={`shrink-0 ${hue.text}`}>
                            <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        {/* Odd parts are bold. */}
                        <span>
                            {item.split('**').map((part, at) =>
                                at % 2 ? (
                                    <strong key={part} className="font-semibold">
                                        {part}
                                    </strong>
                                ) : (
                                    part
                                )
                            )}
                        </span>
                    </li>
                );
            })}
        </ul>
        <p className="mt-4 text-ui text-ink">{note}</p>
    </>
);

const PIE_SIZE = 80;
const PIE_RADIUS = PIE_SIZE / 2 - 1;

/** A pie slice from 12 o'clock, clockwise. `share` is `[filled, total]` and never reaches 1. */
const Pie = ({ share, hue }) => {
    const centre = PIE_SIZE / 2;
    const fraction = share[0] / share[1];
    const angle = fraction * 2 * Math.PI;
    const x = centre + PIE_RADIUS * Math.sin(angle);
    const y = centre - PIE_RADIUS * Math.cos(angle);
    return (
        <svg
            width={PIE_SIZE}
            height={PIE_SIZE}
            viewBox={`0 0 ${PIE_SIZE} ${PIE_SIZE}`}
            aria-hidden="true"
            className="shrink-0"
        >
            <circle cx={centre} cy={centre} r={PIE_RADIUS} fill="#FFFFFF" />
            <path
                d={
                    `M ${centre} ${centre} L ${centre} ${centre - PIE_RADIUS} ` +
                    `A ${PIE_RADIUS} ${PIE_RADIUS} 0 ${fraction > 0.5 ? 1 : 0} 1 ${x} ${y} Z`
                }
                className={hue.wedge}
            />
            <circle
                cx={centre}
                cy={centre}
                r={PIE_RADIUS}
                fill="none"
                stroke="#8A877E"
                strokeWidth="1.5"
            />
        </svg>
    );
};

/** A card with `numbers` shows large figures. The other draws a pie. */
const StatList = ({ stats, hue }) => (
    <ul className={hue.numbers ? 'space-y-6' : 'space-y-5'}>
        {stats.map(({ id, value, share, text }) =>
            hue.numbers ? (
                <li key={id}>
                    <p
                        className={
                            'font-serif text-title font-semibold leading-tight ' +
                            `tabular-nums ${hue.text}`
                        }
                    >
                        {value}
                    </p>
                    <p className="mt-1 text-ui text-ink">{text}</p>
                </li>
            ) : (
                <li key={id} className="flex items-center gap-4">
                    {Array.isArray(share) && <Pie share={share} hue={hue} />}
                    <p className="text-ui text-ink">
                        <strong className={`font-semibold ${hue.text}`}>{value}</strong> {text}
                    </p>
                </li>
            )
        )}
    </ul>
);

/**
 * The four cards of the Student Pulse Survey, on the home page and on the D4N event page.
 * On a wide screen the Challenges card (longest lines) gets more width, so the four cards match in height.
 */
export default function SurveyCards() {
    return (
        <div
            className={
                'nf-stagger mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.05fr_1.2fr_1fr_0.9fr]'
            }
        >
            {themes.map(({ id, title, kind, items, note, stats }) => {
                const hue = hues[id];
                return (
                    <article key={id} className={`${card} ${hue.rule}`}>
                        <SubTitle as="h3" tone={hue.text} className="mb-5 xl:min-h-[3.6rem]">
                            {title}
                        </SubTitle>
                        {kind === 'bars' && <SkillStats hue={hue} />}
                        {kind === 'list' && <ChallengeList items={items} note={note} hue={hue} />}
                        {kind === 'stats' && <StatList stats={stats} hue={hue} />}
                    </article>
                );
            })}
        </div>
    );
}
