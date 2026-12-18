import { ad, bs, digits, today } from './dates';
import './year.css';

const lanes = [
    ['conference', 'Conferences', '#08645B', '#E3F1EB'],
    ['policy', 'Global policy and advocacy forums', '#235681', '#E7EFF7'],
    ['day', 'Nutrition and health days', '#844810', '#FAEEDB'],
    ['program', 'Other programs', '#265728', '#EDF3E8'],
];

export default function YearSummary({ events, names, nepali, first, jump, filter }) {
    const now = today();
    const holidays = events.filter((e) => e.holiday);
    const next = events.find((e) => !e.holiday && e.start >= now);
    const monthStart = (i) => nepali
        ? ad(bs(first).year, i)
        : first.slice(0, 5) + String(i + 1).padStart(2, '0') + '-01';
    const month = (iso) => nepali ? bs(iso).month : Number(iso.slice(5, 7)) - 1;
    const name = (i) => nepali ? names[i] : names[i].slice(0, 3);
    const day = (iso) => nepali ? digits(bs(iso).date) : Number(iso.slice(8));
    function dates(e) {
        if (e.tentative) return e.timeframe.replace('First Week of December', 'Early Dec').replace(/ 2027$/, '');
        const end = day(e.end) + ' ' + name(month(e.end));
        if (e.start === e.end) return end;
        const suffix = month(e.start) === month(e.end) ? '' : ' ' + name(month(e.start));
        return day(e.start) + suffix + ' to ' + end;
    }

    return (
        <div className={'year-map look-' + (new URLSearchParams(window.location.search).get('look') || 'base')}>
            <nav aria-label="Open month">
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
            {lanes.map(([key, title, color, tint]) => {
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
                                return (
                                    <li key={e.id} style={{ gridColumn: column + ' / span 2' }}>
                                        <button onClick={() => jump(start)} className={e.tentative ? 'pending' : ''}
                                            data-next={e === next || undefined}>
                                            <span style={{ '--dot': at(start), '--to': at(e.end) }}>
                                                {dates(e)} {e.tentative && <b>TBC</b>} {e === next && <b>Next</b>}
                                            </span>
                                            <strong>{e.title}</strong>
                                            {e.location && <small>{e.location}</small>}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                );
            })}
            {!!holidays.length && (
                <details key={filter} open={filter === 'Holidays'} className="border-y border-line mt-3 py-3">
                    <summary className="cursor-pointer font-semibold text-danger">
                        Nepal holidays ({nepali ? digits(holidays.length) : holidays.length})
                    </summary>
                    <ol className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                        {holidays.map((e) => (
                            <li key={e.id}>
                                <button className="hover:underline" onClick={() => jump(e.start)}>
                                    <strong>{dates(e)}</strong> {e.title}
                                </button>
                            </li>
                        ))}
                    </ol>
                </details>
            )}
            {!events.length && <p className="p-5">No {filter === 'All' ? 'events' : filter.toLowerCase()} listed for this year.</p>}
            {events.some((e) => e.tentative) && (
                <p className="text-meta text-muted py-3">TBC means dates are still to be confirmed. {nepali && 'Planning windows use Gregorian months.'}</p>
            )}
        </div>
    );
}
