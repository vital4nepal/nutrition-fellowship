import { t } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import * as Select from '@radix-ui/react-select';
import { Building2, Calendar as CalendarIcon, Check, ChevronDown, Clock, ExternalLink, MapPin, X } from 'lucide-react';
import { SectionTitle, SubTitle, useDocumentTitle } from '../components/ui';
import { months, digits, today, bs, ad, length, label, range } from './dates';
import { holidays } from './holidays';
import { scheduledPrograms, tentativePrograms, wide } from './schedule';

import { AddEvent } from './CalendarActions';
import YearSummary from './YearSummary';
import { useLanguage } from '../components/language';

// National events take place in Nepal; holidays count as national. Everything else is global.
const national = (e) => !!e.holiday || /nepal/i.test(e.location || '');

function preference(key, fallback) {
    try {
        return localStorage.getItem(key) || fallback;
    } catch {
        return fallback;
    }
}

function remember(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Storage may be disabled.
    }
}

export const button =
    'inline-flex items-center justify-center px-4 min-h-11 bg-green text-surface font-semibold hover:bg-deep disabled:opacity-50';
export const secondaryButton =
    'inline-flex items-center justify-center px-4 min-h-11 border border-green text-green font-semibold transition-colors hover:bg-green hover:text-surface disabled:opacity-50';
export const dangerButton =
    'inline-flex items-center justify-center px-4 min-h-11 border border-danger text-danger font-semibold transition-colors hover:bg-danger hover:text-surface disabled:opacity-50';
export const link = 'inline-flex items-center min-h-11 text-green underline underline-offset-4 font-semibold';
export const input = 'block w-full min-h-11 border border-line-strong bg-surface p-2 mt-1 text-ink';
export function Program({ event: e, publicEvent = false }) {
    return (
        <article className="border-t border-line py-4 break-words">
            <h3 className={'font-semibold text-body ' + (e.holiday ? 'text-danger' : 'text-green')}>
                {e.title}
            </h3>
            <p className="my-1">{e.tentative ? e.timeframe + ' · dates to be confirmed' : range(e)}</p>
            <p className="text-meta text-muted">
                {!e.tentative && e.start + (e.start !== e.end ? t('dateRangeTo') + e.end : '') + ' · '}
                {[e.organization, e.location].filter(Boolean).join(' · ')}
            </p>
            {e.description && <p className="mt-2 whitespace-pre-line">{e.description}</p>}
            {e.url && (
                <a className={link} href={e.url} target="_blank" rel="noopener noreferrer nofollow">
                    {t('registrationAndDetails')}
                </a>
            )}
            {publicEvent && <AddEvent event={e} />}
        </article>
    );
}
const enMonths =
    'January February March April May June July August September October November December'.split(' ');
const addDays = (iso, n) => new Date(Date.parse(iso) + n * 86400000).toISOString().slice(0, 10);
const weekday = (iso) => new Date(iso + 'T00:00:00Z').getUTCDay();
const enLabel = (iso) =>
    Number(iso.slice(8)) + ' ' + enMonths[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4);
const enRange = (e) => {
    if (e.start === e.end) return enLabel(e.start);
    const sameYear = e.start.slice(0, 4) === e.end.slice(0, 4);
    const sameMonth = sameYear && e.start.slice(5, 7) === e.end.slice(5, 7);
    const startPart = sameMonth
        ? String(Number(e.start.slice(8)))
        : sameYear
          ? Number(e.start.slice(8)) + ' ' + enMonths[Number(e.start.slice(5, 7)) - 1]
          : enLabel(e.start);
    return startPart + t('dateRangeTo') + enLabel(e.end);
};
const bsRange = (e) => (e.start === e.end ? label(e.start) : label(e.start) + t('dateRangeTo') + label(e.end));

// One compact row in the calendar page list: the day on the left (BS or AD by mode), the details on the right.
function EventRow({ event: e, mode = 'bs' }) {
    const { date, month } = bs(e.start);
    const tone = e.holiday ? 'text-danger' : 'text-green';
    const meta = (
        e.tentative
            ? [e.timeframe, 'dates to be confirmed']
            : [
                  e.end !== e.start && 'to ' + (mode === 'ad' ? enLabel(e.end) : label(e.end)),
                  e.from && e.from + '-' + e.to + ' NPT',
                  mode === 'ad' ? label(e.start) : e.start,
                  e.status,
              ]
    )
        .concat([e.organization, e.location])
        .filter(Boolean);
    return (
        <li className="grid grid-cols-[3.5rem_1fr] gap-4 border-t border-line py-4 break-inside-avoid break-words">
            <div className={'text-center ' + tone}>
                <div className="text-2xl font-semibold leading-tight">
                    {e.tentative ? t('tbc') : mode === 'ad' ? Number(e.start.slice(8)) : digits(date)}
                </div>
                <div className="text-meta">
                    {mode === 'ad' ? enMonths[Number(e.start.slice(5, 7)) - 1].slice(0, 3) : months[month]}
                </div>
            </div>
            <div className="min-w-0">
                <h3 className={'font-semibold text-body leading-snug ' + tone}>{e.title}</h3>
                <p className="text-meta text-muted mt-1">{meta.join(' · ')}</p>
                {e.description && (
                    <p className="text-meta mt-2 leading-relaxed text-ink/90 whitespace-pre-line">
                        {e.description}
                    </p>
                )}
                {e.url && (
                    <a
                        className={button + ' gap-2 mt-3.5 text-meta'}
                        href={e.url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                    >
                        {t('officialWebsite')}
                        <ExternalLink size={16} aria-hidden="true" />
                    </a>
                )}
                <AddEvent event={e} />
            </div>
        </li>
    );
}
// Event details block inside the dialog, without repeating the day column.
function DialogEvent({ event: e, mode, standalone }) {
    const tone = e.holiday ? 'text-danger' : 'text-green';
    const primaryDate = e.timeframe
        ? e.timeframe
        : mode === 'ad'
          ? enRange(e)
          : bsRange(e);
    const secondaryDate = e.timeframe
        ? null
        : mode === 'ad'
          ? bsRange(e)
          : enRange(e);
    const extraLinks = (e.links || []).filter((l) => l.href !== e.url);
    return (
        <article className={standalone ? '' : 'border-t border-line pt-5 mt-5 first:border-t-0 first:pt-0 first:mt-0'}>
            {standalone ? (
                <div className="mb-4">
                    <p className={'inline-flex items-center gap-1.5 text-meta font-semibold ' + tone}>
                        <CalendarIcon size={15} aria-hidden="true" className="shrink-0" />
                        <span>{primaryDate}</span>
                    </p>
                    {secondaryDate && (
                        <p className="text-meta text-muted mt-0.5 pl-[21px]">{secondaryDate}</p>
                    )}
                </div>
            ) : (
                <h3 className={'font-serif text-sub leading-snug ' + tone}>{e.title}</h3>
            )}
            {(e.location || e.organization || e.from || e.status) && (
                <dl className="mt-4 space-y-2 text-meta text-ink/90">
                    {e.location && (
                        <div className="flex items-start gap-2.5">
                            <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
                            <dd>{e.location}</dd>
                        </div>
                    )}
                    {e.organization && (
                        <div className="flex items-start gap-2.5">
                            <Building2 size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
                            <dd>{e.organization}</dd>
                        </div>
                    )}
                    {e.from && (
                        <div className="flex items-start gap-2.5">
                            <Clock size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-muted" />
                            <dd>
                                {e.from}–{e.to} NPT
                            </dd>
                        </div>
                    )}
                    {e.status && <dd className="text-muted">{e.status}</dd>}
                </dl>
            )}
            {e.logos?.length > 0 && (
                <div className="flex flex-wrap items-center gap-5 mt-5">
                    {e.logos.map((l) => (
                        <img key={l.src} src={l.src} alt={l.alt} className="h-8 w-auto" />
                    ))}
                </div>
            )}
            {e.description && (
                <p className="mt-5 text-body leading-relaxed text-ink whitespace-pre-line">
                    {e.description}
                </p>
            )}
            {(e.url || extraLinks.length > 0) && (
                <div className="mt-6 pt-5 border-t border-line flex flex-wrap items-center gap-3">
                    {e.url && (
                        <a
                            className={button + ' gap-2 text-meta'}
                            href={e.url}
                            target="_blank"
                            rel="noopener noreferrer nofollow"
                        >
                            {t('officialWebsite')}
                            <ExternalLink size={16} aria-hidden="true" />
                        </a>
                    )}
                    {extraLinks.map((l) =>
                        l.href.startsWith('/') ? (
                            <Link
                                key={l.href}
                                className={secondaryButton + ' gap-2 text-meta'}
                                to={l.href}
                            >
                                {l.label} →
                            </Link>
                        ) : (
                            <a
                                key={l.href}
                                className={secondaryButton + ' gap-2 text-meta'}
                                href={l.href}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                            >
                                {l.label}
                                <ExternalLink size={16} aria-hidden="true" />
                            </a>
                        ),
                    )}
                </div>
            )}
            <AddEvent event={e} />
        </article>
    );
}
// Full details for one event (from the summary) or one day (from the calendar grid).
function DayDialog({ iso, events, single, mode, onClose }) {
    const ref = useRef(null);
    useEffect(() => {
        const dialog = ref.current;
        if (iso && !dialog.open) dialog.showModal();
        if (!iso && dialog.open) dialog.close();
    }, [iso]);
    const tone = single?.holiday ? 'text-danger' : 'text-green';
    return (
        <dialog
            ref={ref}
            onClose={onClose}
            onClick={(e) => e.target === ref.current && ref.current.close()}
            aria-labelledby="day-dialog-title"
            className="w-[min(36rem,calc(100vw-2rem))] max-h-[85vh] border border-line-strong border-t-4 border-t-green bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50"
        >
            {iso && (
                <div className="p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            {single ? (
                                <h2
                                    id="day-dialog-title"
                                    className={'font-serif text-title-sm leading-snug ' + tone}
                                >
                                    {single.title}
                                </h2>
                            ) : (
                                <>
                                    <h2
                                        id="day-dialog-title"
                                        className="font-serif text-title-sm text-green leading-snug"
                                    >
                                        {mode === 'ad' ? enLabel(iso) : label(iso)}
                                    </h2>
                                    <p className="text-meta text-muted mt-1">
                                        {mode === 'ad' ? label(iso) : iso}
                                    </p>
                                </>
                            )}
                        </div>
                        <button
                            aria-label={t('close')}
                            onClick={() => ref.current.close()}
                            className="inline-flex shrink-0 items-center justify-center min-h-11 min-w-11 border border-line text-muted transition-colors hover:border-green hover:text-green"
                        >
                            <X size={18} aria-hidden="true" />
                        </button>
                    </div>
                    <div className={single ? 'mt-3' : 'mt-5 border-t border-line pt-5'}>
                        {single ? (
                            <DialogEvent event={single} mode={mode} standalone />
                        ) : (
                            events.map((e) => <DialogEvent key={e.id} event={e} mode={mode} />)
                        )}
                    </div>
                </div>
            )}
        </dialog>
    );
}
function mergePrograms(items) {
    const byId = new Map([...scheduledPrograms, ...tentativePrograms].map((e) => [e.id, e]));
    for (const e of items || []) byId.set(e.id, e);
    return [...byId.values()].sort((a, b) => a.start.localeCompare(b.start));
}
function usePrograms() {
    const [items, set] = useState(null);
    useEffect(() => {
        fetch('/api/calendar')
            .then((r) => (r.ok ? r.json() : false))
            .then((data) => set(Array.isArray(data) ? data : false))
            .catch(() => set(false));
    }, []);
    return items;
}
function Status({ items }) {
    const known = scheduledPrograms.length + tentativePrograms.length;
    if (items === false && !known) return <p role="alert">{t('programsAreTemporarilyUnavailable')}</p>;
    if (!items && !known) return <p>{t('loadingPrograms')}</p>;
    return null;
}
export function Upcoming() {
    const items = usePrograms();
    const upcoming = mergePrograms(items)
        .filter((e) => e.end >= today() && !wide(e))
        .slice(0, 3);
    return (
        <div className="min-w-0">
            <SubTitle className="mb-4">{t('upcomingEvents')}</SubTitle>
            <Status items={items} />
            {items && !upcoming.length && <p>{t('noUpcomingProgramsAnnouncedYet')}</p>}
            {upcoming.map((e) => (
                <Program key={e.id} event={e} publicEvent />
            ))}
            <div className="flex flex-wrap gap-3 mt-3">
                <Link className={button} to="/calendar">
                    {t('eventCalendar')}
                </Link>
                <Link className={secondaryButton} to="/calendar/submit">
                    {t('submitAnEvent')}
                </Link>
            </div>
        </div>
    );
}
export default function Calendar() {
    useDocumentTitle(t('eventCalendarAlt'), t('upcomingProgramsAndMajorHolidaysInNepal'));
    const items = usePrograms();
    const now = today();
    // anchor is any AD date inside the month on screen; both views read their month from it.
    const [summary, setSummary] = useState(() => preference('calendar-view') !== 'Calendar');
    const [picked, setAnchor] = useState('');
    const programs = mergePrograms(items);
    const anchor = picked || (summary && programs.find((e) => e.end >= now && !wide(e))?.start) || now;
    const show = (view, iso = anchor) => {
        setSummary(view === 'Summary');
        remember('calendar-view', view);
        setAnchor(iso);
        select('');
    };
    // English is the default. The navbar switch sets नेपाली.
    const mode = useLanguage();
    const [day, select] = useState('');
    const [filter, change] = useState('All');
    const [scope, setScope] = useState('All');
    const [opened, open] = useState('');
    // One event from the year summary, shown alone in the dialog.
    const [single, setSingle] = useState(null);
    let first, count, monthName, title, subtitle;
    if (mode === 'bs') {
        const { year, month } = bs(anchor);
        first = ad(year, month);
        count = length(year, month);
        monthName = months[month];
        title = monthName + ' ' + digits(year);
    } else {
        const [y, m] = anchor.split('-').map(Number);
        first = anchor.slice(0, 8) + '01';
        count = new Date(Date.UTC(y, m, 0)).getUTCDate();
        monthName = enMonths[m - 1];
        title = monthName + ' ' + y;
    }
    const last = addDays(first, count - 1);
    subtitle = mode === 'bs' ? first + t('dateRangeTo') + last : label(first) + t('dateRangeTo') + label(last);
    const days = Array.from({ length: count }, (_, i) => addDays(first, i));
    // Blank cells before day 1. The Nepali week starts on Sunday, the English week on Monday.
    const lead = mode === 'bs' ? weekday(first) : (weekday(first) + 6) % 7;
    const nepali = mode === 'bs';
    const year = nepali ? bs(anchor).year : Number(anchor.slice(0, 4));
    const yearStart = (y) => (nepali ? ad(y, 0) : y + '-01-01');
    const inScope = (e, value = scope) => value === 'All' || (value === 'National') === national(e);
    const list = [...programs, ...holidays]
        .filter(
            (e) =>
                (summary
                    ? e.start < yearStart(year + 1) && e.end >= yearStart(year)
                    : e.start <= last && e.end >= first && !wide(e)) &&
                (filter === 'All' || (filter === 'Holidays') === !!e.holiday) &&
                (summary || inScope(e)),
        )
        .sort((a, b) => a.start.localeCompare(b.start));
    const onDay = (iso) => list.filter((e) => e.start <= iso && e.end >= iso);
    // Events of this month with no exact day, latest start first. Whole-year windows stay in the undated list.
    const loose = programs
        .filter(
            (e) =>
                wide(e) &&
                Date.parse(e.end) - Date.parse(e.start) < 300 * 86400000 &&
                e.start <= last &&
                e.end >= first &&
                filter !== 'Holidays' &&
                inScope(e),
        )
        .sort((a, b) => b.start.localeCompare(a.start));
    const agenda = day ? onDay(day) : [...list, ...loose];
    const undated = tentativePrograms.filter((e) => inScope(e) && !agenda.some((shown) => shown.id === e.id));
    const move = (delta) => {
        if (delta === 0) setAnchor(now);
        else if (summary) setAnchor(yearStart(year + delta));
        else if (mode === 'bs') {
            const { year, month } = bs(first);
            setAnchor(ad(year + Math.floor((month + delta) / 12), (month + delta + 12) % 12));
        } else {
            const [y, m] = first.split('-').map(Number);
            setAnchor(new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 10));
        }
        select('');
    };
    // When the language changes, keep the picked day, else today when it was on screen, else the
    // middle of the month that was on screen.
    const shown = useRef({ mode, first, last });
    useEffect(() => {
        const before = shown.current;
        shown.current = { mode, first, last };
        if (before.mode === mode || summary) return;
        setAnchor(day || (now >= before.first && now <= before.last ? now : addDays(before.first, 14)));
        select('');
        // Only a language change moves the anchor.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode]);
    useEffect(() => {
        if (shown.current.mode === mode) shown.current = { mode, first, last };
    });
    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4">
                <SectionTitle as="h1">{t('eventCalendarAlt')}</SectionTitle>
                <Link className={button} to="/calendar/submit">
                    {t('submitOrManageEvents')}
                </Link>
            </div>
            <div className="mt-8">
                <div className="min-w-0">
                    {/* One row: view switch and the year or month on the left, filter, calendar type and paging on the right. */}
                    <div className="flex flex-wrap gap-x-6 gap-y-3 justify-between items-center mb-5">
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <div role="group" aria-label={t('view')} className="flex">
                                {['Summary', 'Calendar'].map((view) => (
                                    <button
                                        key={view}
                                        aria-pressed={summary === (view === 'Summary')}
                                        className={
                                            'flex-1 border border-green ' +
                                            (summary === (view === 'Summary') ? button : secondaryButton)
                                        }
                                        onClick={() => show(view)}
                                    >
                                        {view === 'Summary' ? t('summary') : t('calendar')}
                                    </button>
                                ))}
                            </div>
                            {/* Below this width the summary sections have their own scope menus. */}
                            <div role="group" aria-label={t('scope')} className="hidden min-[1001px]:flex border border-green">
                                {['All', 'National', 'Global'].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={scope === value}
                                        onClick={() => setScope(value)}
                                        className={
                                            'min-h-11 px-4 font-semibold ' +
                                            (scope === value ? 'bg-green text-surface' : 'text-green hover:bg-paper')
                                        }
                                    >
                                        {{ All: t('all'), National: t('national'), Global: t('global') }[value]}
                                    </button>
                                ))}
                            </div>
                            <div aria-live="polite">
                                <h2 className="font-serif text-3xl text-green">
                                    {summary ? (nepali ? digits(year) + ' BS' : year + ' AD') : title}
                                </h2>
                                {!summary && <p className="text-meta text-muted">{subtitle}</p>}
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Select.Root value={filter} onValueChange={change}>
                                <Select.Trigger
                                    aria-label={t('showOnTheCalendar')}
                                    className="inline-flex min-h-11 min-w-36 items-center justify-between gap-3 border border-green bg-surface px-4 font-semibold text-green outline-none hover:bg-paper focus-visible:ring-2 focus-visible:ring-green"
                                >
                                    <Select.Value />
                                    <Select.Icon>
                                        <ChevronDown size={16} aria-hidden="true" />
                                    </Select.Icon>
                                </Select.Trigger>
                                <Select.Portal>
                                    <Select.Content
                                        position="popper"
                                        sideOffset={4}
                                        className="z-50 min-w-[var(--radix-select-trigger-width)] border border-green bg-surface"
                                    >
                                        <Select.Viewport>
                                            {[
                                                ['All', t('allEvents'), ''],
                                                ['Programs', t('programs'), 'bg-green'],
                                                ['Holidays', t('holidays'), 'bg-danger'],
                                            ].map(([value, text, dot]) => (
                                                <Select.Item
                                                    key={value}
                                                    value={value}
                                                    className="relative flex min-h-11 cursor-pointer items-center gap-2 pl-9 pr-4 outline-none data-[highlighted]:bg-paper data-[state=checked]:font-semibold data-[state=checked]:text-green"
                                                >
                                                    <Select.ItemIndicator className="absolute left-3">
                                                        <Check size={16} aria-hidden="true" />
                                                    </Select.ItemIndicator>
                                                    {dot && (
                                                        <span className={'w-2 h-2 rounded-full ' + dot} />
                                                    )}
                                                    <Select.ItemText>{text}</Select.ItemText>
                                                </Select.Item>
                                            ))}
                                        </Select.Viewport>
                                    </Select.Content>
                                </Select.Portal>
                            </Select.Root>
                            <div className="flex gap-1">
                                <button
                                    className={button}
                                    aria-label={summary ? t('previousYear') : t('previousMonth')}
                                    disabled={summary ? year <= (nepali ? 2082 : 2025) : first <= ad(2082, 0)}
                                    onClick={() => move(-1)}
                                >
                                    ‹
                                </button>
                                <button className={button} onClick={() => move(0)}>
                                    {t('today')}
                                </button>
                                <button
                                    className={button}
                                    aria-label={summary ? t('nextYear') : t('nextMonth')}
                                    disabled={summary ? year >= (nepali ? 2089 : 2033) : last >= ad(2089, 11)}
                                    onClick={() => move(1)}
                                >
                                    ›
                                </button>
                            </div>
                        </div>
                    </div>
                    {summary ? (
                        <YearSummary
                            events={list}
                            names={nepali ? months : enMonths}
                            nepali={nepali}
                            first={yearStart(year)}
                            filter={filter}
                            key={scope}
                            scope={scope}
                            inScope={inScope}
                            details={setSingle}
                            jump={(iso) => {
                                show('Calendar', iso);
                                window.scrollTo(0, 0);
                            }}
                        />
                    ) : (
                        <>
                            {loose.length > 0 && (
                                <div className="grid gap-2 mb-3 sm:grid-cols-2">
                                    {loose.map((e) => (
                                        <button
                                            key={e.id}
                                            type="button"
                                            aria-haspopup="dialog"
                                            onClick={() => setSingle(e)}
                                            className="min-h-11 border border-dashed border-green bg-surface px-3 py-2 text-left text-meta font-semibold text-deep hover:bg-paper"
                                        >
                                            {t('tbc')} · {e.title}
                                        </button>
                                    ))}
                                </div>
                            )}
                            <div className="grid grid-cols-7 gap-px bg-line border-2 border-green">
                                {(mode === 'bs'
                                    ? 'आइत सोम मंगल बुध बिही शुक्र शनि'
                                    : 'Mon Tue Wed Thu Fri Sat Sun'
                                )
                                    .split(' ')
                                    .map((d) => (
                                        <div
                                            key={d}
                                            className={
                                                'text-center py-3 text-ui font-semibold text-surface ' +
                                                (d === 'शनि' || d === 'Sat' ? 'bg-danger' : 'bg-green')
                                            }
                                        >
                                            {d}
                                        </div>
                                    ))}
                                {Array.from({ length: lead }, (_, i) => (
                                    <div key={i} className="bg-paper" />
                                ))}
                                {days.map((iso) => {
                                    const events = onDay(iso),
                                        nepali = bs(iso);
                                    const holiday = events.find((e) => e.holiday),
                                        // The phone indicator prioritizes confirmed programs.
                                        program =
                                            events.find((e) => !e.holiday && !e.tentative) ||
                                            events.find((e) => !e.holiday);
                                    return (
                                        <button
                                            key={iso}
                                            onClick={() => {
                                                if (events.length) {
                                                    select(iso);
                                                    open(iso);
                                                } else select(day === iso ? '' : iso);
                                            }}
                                            aria-haspopup={events.length ? 'dialog' : undefined}
                                            aria-pressed={day === iso}
                                            aria-current={now === iso ? 'date' : undefined}
                                            aria-label={
                                                range({ start: iso, end: iso }) +
                                                ' ' +
                                                iso +
                                                ' ' +
                                                events.map((e) => e.title).join(', ')
                                            }
                                            className={
                                                'min-w-0 flex flex-col items-center py-2 min-h-[84px] sm:min-h-28 lg:min-h-32 hover:bg-paper ' +
                                                (holiday ? 'bg-[#FBECEA]' : 'bg-surface') +
                                                (now === iso ? ' ring-[3px] ring-inset ring-green' : '')
                                            }
                                        >
                                            <span
                                                className={
                                                    'text-2xl sm:text-[1.75rem] leading-tight font-semibold ' +
                                                    (holiday || weekday(iso) === 6 ? 'text-danger' : '')
                                                }
                                            >
                                                {mode === 'bs' ? digits(nepali.date) : Number(iso.slice(8))}
                                            </span>
                                            <span className="text-xs text-muted">
                                                {mode === 'bs'
                                                    ? iso.slice(8)
                                                    : digits(nepali.date) +
                                                      (nepali.date === 1 ? ' ' + months[nepali.month] : '')}
                                            </span>
                                            {/* Phone: dots, the cells are too narrow for text. Wider: a tinted bar per event. */}
                                            <span className="flex gap-1 mt-1 sm:hidden">
                                                {holiday && (
                                                    <span className="w-2 h-2 rounded-full bg-danger" />
                                                )}
                                                {program && (
                                                    <span
                                                        className={
                                                            'w-2 h-2 rounded-full ' +
                                                            (program.tentative
                                                                ? 'border-2 border-green'
                                                                : program.featured
                                                                  ? 'bg-accent'
                                                                  : 'bg-green')
                                                        }
                                                    />
                                                )}
                                            </span>
                                            <span className="hidden sm:flex flex-col gap-1 w-full px-1.5 mt-2">
                                                {events.map((e) => (
                                                    <span
                                                        key={e.id}
                                                        className={
                                                            'block truncate border-l-4 px-2 py-1 text-left text-[0.8125rem] font-semibold ' +
                                                            (e.holiday
                                                                ? 'border-danger bg-[#FBE3E0] text-danger'
                                                                : e.tentative
                                                                  ? 'border border-dashed border-green bg-surface text-deep'
                                                                  : e.featured
                                                                    ? 'border-accent bg-accent text-surface'
                                                                    : 'border-green bg-[#E2EEDA] text-deep')
                                                        }
                                                    >
                                                        {e.holiday
                                                            ? e.title.split(' · ')[0]
                                                            : (e.tentative ? 'TBC · ' : '') +
                                                              (e.short || e.title)}
                                                    </span>
                                                ))}
                                            </span>
                                        </button>
                                    );
                                })}
                                {Array.from({ length: (7 - ((lead + count) % 7)) % 7 }, (_, i) => (
                                    <div key={'end' + i} className="bg-paper" />
                                ))}
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-meta">
                                <span className="text-green">{t('program')}</span>
                                <span className="text-green">{t('dateToBeConfirmed')}</span>
                                {scope !== 'Global' && (
                                    <>
                                        <span className="text-danger">{t('holiday')}</span>
                                        <span>{t('nepalTime')}</span>
                                    </>
                                )}
                            </div>
                            {scope !== 'Global' && filter !== 'Programs' && bs(first).year !== 2083 && bs(last).year !== 2083 && (
                                <p className="mt-3">
                                    {t('holidayDatesAreAvailableForOnlyFuture')}
                                </p>
                            )}
                        </>
                    )}
                </div>
                {!summary && (
                    <>
                        <div className="min-w-0 mt-12">
                            <div className="flex flex-wrap items-center gap-3 mb-4">
                                <h2 className="font-serif text-title-sm mr-auto">
                                    {day
                                        ? t('eventsOn') +
                                          (mode === 'bs'
                                              ? digits(bs(day).date) + ' ' + months[bs(day).month]
                                              : enLabel(day).replace(/ \d{4}$/, ''))
                                        : t('eventsIn') + title}
                                </h2>
                                {day && (
                                    <button className={secondaryButton} onClick={() => select('')}>
                                        {t('showFullMonth')}
                                    </button>
                                )}
                            </div>
                            <Status items={items} />
                            <ul className="lg:columns-2 gap-x-12">
                                {agenda.map((e) => (
                                    <EventRow key={e.id} event={e} mode={mode} />
                                ))}
                            </ul>
                            {!agenda.length && items !== null && <p>{t('noMatchingEntries')}</p>}
                        </div>
                        {filter !== 'Holidays' && undated.length > 0 && (
                            <div className="min-w-0 mt-12">
                                <h2 className="font-serif text-title-sm mb-4">
                                    {t('upcomingDatesToBeConfirmed')}
                                </h2>
                                <ul className="grid gap-6 lg:grid-cols-2">
                                    {undated.map((e) => (
                                        <li
                                            key={e.id}
                                            className="flex flex-col border-2 border-line bg-surface p-5 sm:p-6 break-words"
                                        >
                                            {e.logos?.length > 0 && (
                                                <div className="flex flex-wrap items-center gap-4 mb-4">
                                                    {e.logos.map((l) => (
                                                        <img
                                                            key={l.src}
                                                            src={l.src}
                                                            alt={l.alt}
                                                            className="h-10 w-auto"
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                            <p className="text-meta font-semibold text-green">
                                                {e.timeframe}
                                                {e.status ? ' · ' + e.status : ''}
                                            </p>
                                            <h3 className="font-serif text-sub text-ink mt-1">{e.title}</h3>
                                            <p className="text-meta text-muted mt-1">
                                                {[e.organization, e.location].filter(Boolean).join(' · ')}
                                            </p>
                                            {e.description && (
                                                <p className="text-meta mt-3">{e.description}</p>
                                            )}
                                            {e.links?.length > 0 && (
                                                <p className="flex flex-wrap gap-3 mt-auto pt-5">
                                                    {e.links.map((l, i) =>
                                                        l.href.startsWith('/') ? (
                                                            <Link
                                                                key={l.href}
                                                                to={l.href}
                                                                className={
                                                                    (i ? secondaryButton : button) +
                                                                    ' text-meta'
                                                                }
                                                            >
                                                                {l.label} →
                                                            </Link>
                                                        ) : (
                                                            <a
                                                                key={l.href}
                                                                href={l.href}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className={
                                                                    (i ? secondaryButton : button) +
                                                                    ' gap-2 text-meta'
                                                                }
                                                            >
                                                                {l.label}
                                                                <ExternalLink
                                                                    aria-hidden="true"
                                                                    className="w-4 h-4"
                                                                />
                                                            </a>
                                                        ),
                                                    )}
                                                    {e.start && (
                                                        <button
                                                            className={secondaryButton + ' text-meta'}
                                                            onClick={() => {
                                                                setAnchor(e.start);
                                                                select('');
                                                                window.scrollTo({
                                                                    top: 0,
                                                                    behavior: 'smooth',
                                                                });
                                                            }}
                                                        >
                                                            {t('showOnCalendar')}
                                                        </button>
                                                    )}
                                                </p>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </>
                )}
            </div>
            <DayDialog
                iso={single ? single.start : opened}
                events={single ? [single] : opened ? onDay(opened) : []}
                single={single}
                mode={mode}
                onClose={() => {
                    open('');
                    setSingle(null);
                }}
            />
        </>
    );
}
