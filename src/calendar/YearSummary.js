import { t } from '../i18n/index.js';
import { ad, bs, digits, today } from './dates';
import './year.css';

const lanes = () => [
    ['conference', t('conferences'), '#08645B', '#E3F1EB'],
    ['policy', t('globalPolicyAndAdvocacyForums'), '#235681', '#E7EFF7'],
    ['day', t('nutritionAndHealthDays'), '#844810', '#FAEEDB'],
    ['program', t('otherPrograms'), '#265728', '#EDF3E8'],
];

export default function YearSummary({ events, names, nepali, first, jump, filter }) {
    const now = today();
    const next = events.find((e) => !e.holiday && e.start >= now);
    const monthStart = (i) => nepali
        ? ad(bs(first).year, i)
        : first.slice(0, 5) + String(i + 1).padStart(2, '0') + '-01';
    const month = (iso) => nepali ? bs(iso).month : Number(iso.slice(5, 7)) - 1;
    const name = (i) => nepali ? names[i] : names[i].slice(0, 3);
    const day = (iso) => nepali ? digits(bs(iso).date) : Number(iso.slice(8));
    function dates(e) {
        if (e.tentative) return e.timeframe.replace('First Week of December', t('earlyDec')).replace(/ 2027$/, '');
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
                const entries = events.filter((e) => (e.holiday ? 'holiday' : e.category || 'program') === key);
                if (!entries.length) return null;
                return (
                    <section key={key} style={{ '--lane': color, backgroundColor: tint }}>
                        <h3 className="font-serif">{title}</h3>
                        <ul>
                            {entries.map((e, index) => {
                                const start = e.start < first ? first : e.start;
                                const i = month(start);
                                const following = entries[index + 1];
                                const alignRight = i === 11 || (i > 0 && following && month(following.start) === i + 1);
                                const column = alignRight ? i : i + 1;
                                // Place the dot and the date span to scale inside the two month box.
                                const at = (iso) => {
                                    const date = nepali ? bs(iso).date : Number(iso.slice(8));
                                    const x = month(iso) - (column - 1) + (date - 1) / 31;
                                    return Math.min(Math.max(x, 0), 2) * 50 + '%';
                                };
                                // A card opens the event's official page; without one it opens the month.
                                const href = e.url || e.links?.find((l) => !l.href.startsWith('/'))?.href;
                                const Card = href ? 'a' : 'button';
                                const action = href
                                    ? { href, target: '_blank', rel: 'noopener noreferrer' }
                                    : { type: 'button', onClick: () => jump(start) };
                                return (
                                    <li key={e.id} style={{ gridColumn: column + ' / span 2' }}>
                                        <Card {...action} className={'card' + (e.tentative ? ' pending' : '')}
                                            data-next={e === next || undefined}>
                                            <span style={{ '--dot': at(start), '--to': at(e.end) }}>
                                                {dates(e)} {e.tentative && <b>{t('tbc')}</b>} {e === next && <b>{t('next')}</b>}
                                            </span>
                                            <strong>{e.title}</strong>
                                            {e.location && <small>{e.location}</small>}
                                        </Card>
                                    </li>
                                );
                            })}
                        </ul>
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
