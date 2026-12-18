import { t } from '../i18n/index.js';
import { useState } from 'react';
import { Globe, MessageSquareText, UserRound, Users } from 'lucide-react';
import { tickTo, useTicker } from './Ticker';
import { SectionTitle } from './ui';

const ICON_SIZE = 28;

// The figures come from the owner's website updates document.
const facts = [
    {
        value: '800+',
        get label() { return t('nationalAndGlobalNutritionStakeholders'); },
        icon: <Users size={ICON_SIZE} strokeWidth={1.75} aria-hidden="true" />,
    },
    {
        value: '5+',
        get label() { return t('countries'); },
        icon: <Globe size={ICON_SIZE} strokeWidth={1.75} aria-hidden="true" />,
    },
    {
        get value() { return t('number2OutOf3'); },
        get label() { return t('membersAreStudentsOrEmergingProfessionals'); },
        // Three people, two filled: the real share.
        icon: (
            <span className="flex gap-1.5">
                {[true, true, false].map((filled, index) => (
                    <UserRound
                        key={index}
                        size={ICON_SIZE}
                        strokeWidth={1.75}
                        className={filled ? 'fill-green text-green' : 'text-line'}
                        aria-hidden="true"
                    />
                ))}
            </span>
        ),
    },
    {
        value: '500+',
        get label() { return t('studentsHaveSharedTheirAspirationsChallengesAnd'); },
        icon: <MessageSquareText size={ICON_SIZE} strokeWidth={1.75} aria-hidden="true" />,
    },
];

const tabs = [
    {
        id: 'vision',
        get label() { return t('ourVision'); },
        get panel() { return (
            <div className="space-y-3">
                <p className="max-w-[65ch] font-serif text-sub font-semibold text-green">
                    {t('noChildOrWomanIsDeprivedOf')}
                </p>
                <p className="max-w-[65ch] text-body text-muted">
                    {t('boundByPurposeUnitedForNutritionAlt')}
                </p>
            </div>
        ); },
    },
    {
        id: 'value',
        get label() { return t('valueProposition'); },
        get panel() { return (
            <div className="space-y-3 text-body text-ink">
                <p className="max-w-[65ch]">
                    {t('theFellowshipBringsTogetherStakeholdersToStrengthen')}
                </p>
                <p className="max-w-[65ch]">
                    {t('theFellowshipAlsoGivesThemAPlatform')}
                </p>
            </div>
        ); },
    },
];

/** The arrow keys, Home and End move between the tabs. */
const About = () => {
    const [activeTab, setActiveTab] = useState(tabs[0].id);
    const [reachRef, progress] = useTicker();

    const onTabKeyDown = (event) => {
        const current = tabs.findIndex((tab) => tab.id === activeTab);
        const targets = {
            ArrowLeft: (current + tabs.length - 1) % tabs.length,
            ArrowRight: (current + 1) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        };
        if (!(event.key in targets)) {
            return;
        }
        event.preventDefault();
        const next = tabs[targets[event.key]].id;
        setActiveTab(next);
        document.getElementById(`about-tab-${next}`).focus();
    };

    return (
        <div id="aboutus" className="mt-6">
            <div
                role="tablist"
                aria-label={t('aboutUs')}
                onKeyDown={onTabKeyDown}
                className="flex flex-wrap gap-x-6 border-b border-line"
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`about-tab-${tab.id}`}
                        aria-selected={tab.id === activeTab}
                        aria-controls={`about-panel-${tab.id}`}
                        tabIndex={tab.id === activeTab ? 0 : -1}
                        onClick={() => setActiveTab(tab.id)}
                        className={
                            '-mb-px h-11 border-b-2 text-ui font-semibold transition-colors ' +
                            'hover:text-green ' +
                            (tab.id === activeTab
                                ? 'border-accent text-ink'
                                : 'border-transparent text-muted')
                        }
                    >
                        {tab.label}
                    </button>
                ))}
            </div>
            <div className="min-h-[140px] pt-4">
                {tabs.map((tab) => (
                    <div
                        key={tab.id}
                        role="tabpanel"
                        id={`about-panel-${tab.id}`}
                        aria-labelledby={`about-tab-${tab.id}`}
                        hidden={tab.id !== activeTab}
                    >
                        {tab.panel}
                    </div>
                ))}
            </div>

            <section className="mt-8 space-y-3">
                <SectionTitle as="h2" size="sidebar">
                    {t('ourReach')}
                </SectionTitle>
                <p className="max-w-[65ch] text-body text-ink">
                    {t('theFellowshipHasExpandedBeyondNepalWith')}
                </p>
                <dl
                    ref={reachRef}
                    className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4"
                >
                    {facts.map(({ value, label, icon }) => {
                        // A figure like "500+" counts up. Any other figure shows as it is.
                        const match = /^(\d+)(\+?)$/.exec(value);
                        return (
                            <div
                                key={label}
                                className="flex flex-col-reverse justify-end bg-paper p-4"
                            >
                                <dt className="mt-1 text-meta text-muted">{label}</dt>
                                <dd
                                    className={
                                        'font-serif text-title-sm font-semibold tabular-nums ' +
                                        'text-green'
                                    }
                                >
                                    <span className="mb-3 flex h-7 items-center">{icon}</span>
                                    {match ? (
                                        <>
                                            <span aria-hidden="true">
                                                {tickTo(Number(match[1]), progress)}
                                                {match[2]}
                                            </span>
                                            <span className="sr-only">{value}</span>
                                        </>
                                    ) : (
                                        value
                                    )}
                                </dd>
                            </div>
                        );
                    })}
                </dl>
            </section>
        </div>
    );
};

export default About;
