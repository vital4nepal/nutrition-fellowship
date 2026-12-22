import { useState, useSyncExternalStore } from 'react';
import { t } from '../i18n/index.js';
import { ad, bs, digits, today } from './dates';
import { wide } from './schedule';
import Dropdown from './Dropdown';
import './year.css';

// The same width as the phone layout in year.css.
const phoneWidth = () => window.matchMedia('(max-width: 1000px)');
const watchWidth = (update) => {
    const query = phoneWidth();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
};

const lanes = (phone) => [
    ['conference', t('conferences'), '#08645B', '#E3F1EB'],
    ['policy', phone ? t('planningPolicyAndAdvocacyEvents') : t('globalPolicyAndAdvocacyForums'), '#235681', '#E7EFF7'],
    ['national', t('nationalPlanningPolicyAndAdvocacyEvents'), '#235681', '#E7EFF7'],
    ['day', t('nutritionAndHealthDays'), '#844810', '#FAEEDB'],
    ['program', t('otherPrograms'), '#265728', '#EDF3E8'],
];

export default function YearSummary({ events: all, names, nepali, first, jump, details, filter, scope, inScope }) {
    // On a phone, each section has its own scope menu. Without a choice it follows the page.
    const [picked, setPicked] = useState({});
    const phone = useSyncExternalStore(watchWidth, () => phoneWidth().matches);
    const now = today();
    // A phone has one policy section, because its menu separates national from global. A wide screen has two rows.
    const lane = (e) => {
        if (e.holiday) return 'holiday';
        return !phone && e.category === 'policy' && inScope(e, 'National') ? 'national' : e.category || 'program';
    };
    const scopeOf = (key) => picked[key] || scope;
    const events = all.filter((e) => inScope(e, scopeOf(lane(e))));
    const next = events.find((e) => !e.holiday && !wide(e) && e.start >= now);
    const yearOf = (iso) => (nepali ? bs(iso).year : Number(iso.slice(0, 4)));
    // The number of months of this year that an undated event covers. Other events count as one.
    const months = (e) =>
        wide(e)
            ? (yearOf(e.end) === yearOf(first) ? month(e.end) : 11) - month(e.start < first ? first : e.start) + 1
            : 1;
    const monthStart = (i) => nepali
        ? ad(bs(first).year, i)
        : first.slice(0, 5) + String(i + 1).padStart(2, '0') + '-01';
    const month = (iso) => nepali ? bs(iso).month : Number(iso.slice(5, 7)) - 1;
    const name = (i) => nepali ? names[i] : names[i].slice(0, 3);
    const day = (iso) => nepali ? digits(bs(iso).date) : Number(iso.slice(8));
    function dates(e) {
        if (e.timeframe) return e.timeframe.replace('First Week of December', t('earlyDec')).replace(/ 2027$/, '');
        const end = day(e.end) + ' ' + name(month(e.end));
        if (e.start === e.end) return end;
        const suffix = month(e.start) === month(e.end) ? '' : ' ' + name(month(e.start));
        return day(e.start) + suffix + t('dateRangeTo') + end;
    }
    const card = (e) => (
        <button key={e.id} type="button" onClick={() => details(e)} aria-haspopup="dialog"
            className={'card' + (e.tentative ? ' pending' : '') + (e.featured ? ' featured' : '') + (e.webinar ? ' webinar' : '')}
            data-next={e === next || undefined}>
            <span>
                {dates(e)} {e.tentative && <b>{t('tbc')}</b>} {e === next && <b>{t('next')}</b>}
            </span>
            <strong>{e.title}</strong>
            {e.location && <small>{e.location}</small>}
        </button>
    );
    // [heading, events] pairs: single months first, then longer windows, then the whole year.
    function byMonth(list) {
        const groups = new Map();
        const span = (e) => (Date.parse(e.end) - Date.parse(e.start) > 300 * 86400000 ? 12 : wide(e) && months(e) > 1 ? 3 : 1);
        const from = (e) => month(e.start < first ? first : e.start);
        for (const e of [...list].sort((a, b) => span(a) - span(b) || from(a) - from(b) || wide(a) - wide(b))) {
            const i = from(e);
            const heading = {
                1: names[i],
                3: names[i] + t('dateRangeTo') + names[i + months(e) - 1],
                12: nepali ? digits(yearOf(first)) : String(yearOf(first)),
            }[span(e)];
            groups.set(heading, [...(groups.get(heading) || []), e]);
        }
        return [...groups];
    }

    return (
        <div className="year-map look-c">
            {events.some((e) => !e.holiday) && <p className="py-3 text-muted">{t('clickACardForDetails')}</p>}
            <nav aria-label={t('openMonth')}>
                <span className="font-serif">{nepali ? digits(bs(first).year) : first.slice(0, 4)}</span>
                <div>
                    {names.map((label, i) => {
                        const current = now.slice(0, 4) === first.slice(0, 4) && !nepali
                            ? month(now) === i
                            : nepali && bs(now).year === bs(first).year && month(now) === i;
                        return (
                            <button key={label} aria-label={label} aria-current={current ? 'date' : undefined}
                                onClick={() => jump(monthStart(i))}>
                                {name(i)}
                            </button>
                        );
                    })}
                </div>
            </nav>
            {lanes(phone).map(([key, title, color, tint]) => {
                const inLane = events.filter((e) => lane(e) === key);
                if (!inLane.length) return null;
                // Only the scopes with events in this section, so no choice empties it.
                const options = [['All', t('all')], ['National', t('national')], ['Global', t('global')]]
                    .filter(([value]) => all.some((e) => lane(e) === key && inScope(e, value)));
                const head = (
                    <div className="head">
                        <h3 className="font-serif">{title}</h3>
                        <Dropdown
                            small
                            className="min-[1001px]:hidden"
                            value={scopeOf(key)}
                            onChange={(value) => setPicked({ ...picked, [key]: value })}
                            label={title + ': ' + t('scope')}
                            options={options}
                        />
                    </div>
                );
                // On the timeline a full lane becomes a tower, so its cards sit side by side under each month.
                if (inLane.length > 12)
                    return (
                        <section key={key} style={{ '--lane': color, backgroundColor: tint }}>
                            {head}
                            <div className="by-month">
                                {byMonth(inLane).map(([heading, entries]) => (
                                    <div key={heading} style={{ '--span': Math.min(entries.length, 4) }}>
                                        <h4>{heading}</h4>
                                        {entries.map(card)}
                                    </div>
                                ))}
                            </div>
                        </section>
                    );
                return (
                    <section key={key} style={{ '--lane': color, backgroundColor: tint }}>
                        {head}
                        <ul>
                            {inLane.map((e, index) => {
                                const start = e.start < first ? first : e.start;
                                const i = month(start);
                                const following = inLane[index + 1];
                                const alignRight = i === 11 || (i > 0 && following && month(following.start) === i + 1);
                                const column = alignRight ? i : i + 1;
                                return (
                                    <li key={e.id} style={{ gridColumn: column + ' / span 2' }}>
                                        {card(e)}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                );
            })}
            {!all.some((e) => !e.holiday && inScope(e, scope)) && (
                <p className="p-5">
                    {filter === 'Holidays' ? t('holidaysShowInTheCalendarView') : t('noEventsListedForThisYear')}
                </p>
            )}
        </div>
    );
}
