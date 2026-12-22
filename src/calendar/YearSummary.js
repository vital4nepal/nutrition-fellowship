import { t } from '../i18n/index.js';
import { ad, bs, digits, today } from './dates';
import { wide } from './schedule';
import './year.css';

const lanes = () => [
    ['conference', t('conferences'), '#08645B', '#E3F1EB'],
    ['national', t('planningPolicyAndAdvocacyEvents'), '#235681', '#E7EFF7'],
    ['policy', t('globalPolicyAndAdvocacyForums'), '#235681', '#E7EFF7'],
    ['day', t('nutritionAndHealthDays'), '#844810', '#FAEEDB'],
    ['program', t('otherPrograms'), '#265728', '#EDF3E8'],
];

export default function YearSummary({ events, names, nepali, first, jump, details, filter, national }) {
    const now = today();
    const next = events.find((e) => !e.holiday && !wide(e) && e.start >= now);
    const yearOf = (iso) => (nepali ? bs(iso).year : Number(iso.slice(0, 4)));
    const lane = (e) =>
        e.holiday ? 'holiday' : e.category === 'policy' && national(e) ? 'national' : e.category || 'program';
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

    return (
        <div className="year-map look-c">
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
            {lanes().map(([key, title, color, tint]) => {
                const inLane = events.filter((e) => lane(e) === key);
                if (!inLane.length) return null;
                // Wide cards are short, so a full lane does not become a tower.
                const width = inLane.length > 10 ? 4 : 2;
                // Whole-year events have no month, so they share a strip below the timeline.
                const wholeYear = (e) => wide(e) && Date.parse(e.end) - Date.parse(e.start) > 300 * 86400000;
                const groups = [
                    inLane.filter((e) => !wholeYear(e)).sort((a, b) => (months(a) > 2) - (months(b) > 2)),
                    inLane.filter(wholeYear),
                ].filter((group) => group.length);
                return (
                    <section key={key} style={{ '--lane': color, backgroundColor: tint }}>
                        <h3 className="font-serif">{title}</h3>
                        <div className="min-w-0">
                        {groups.map((entries) => (
                        <ul key={entries[0].id}>
                            {entries.map((e, index) => {
                                const start = e.start < first ? first : e.start;
                                const i = month(start);
                                const following = entries[index + 1];
                                const alignRight =
                                    width === 2 && i > 0 && following && month(following.start) === i + 1;
                                const span = Math.max(width, months(e));
                                const column = alignRight && span === 2 ? i : Math.min(i + 1, 13 - span);
                                const place = wholeYear(e) ? 'span 3' : column + ' / span ' + span;
                                return (
                                    <li key={e.id} style={{ gridColumn: place }}>
                                        <button type="button" onClick={() => details(e)} aria-haspopup="dialog"
                                            className={'card' + (e.tentative ? ' pending' : '')}
                                            data-next={e === next || undefined}>
                                            <span>
                                                {dates(e)} {e.tentative && <b>{t('tbc')}</b>} {e === next && <b>{t('next')}</b>}
                                            </span>
                                            <strong>{e.title}</strong>
                                            {e.location && <small>{e.location}</small>}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                        ))}
                        </div>
                    </section>
                );
            })}
            {!events.some((e) => !e.holiday) && (
                <p className="p-5">
                    {filter === 'Holidays' ? t('holidaysShowInTheCalendarView') : t('noEventsListedForThisYear')}
                </p>
            )}
        </div>
    );
}
