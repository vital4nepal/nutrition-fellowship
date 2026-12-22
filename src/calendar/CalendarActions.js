import { CalendarPlus, Download, ExternalLink } from 'lucide-react';
import { t } from '../i18n/index.js';
import { calendarFile, googleEvent } from './export';

const action =
    'inline-flex items-center gap-2 min-h-11 text-meta font-semibold text-green underline underline-offset-4';

function downloadEvent(event) {
    const file = new Blob([calendarFile([event], event.title)], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = event.id + '.ics';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function AddEvent({ event }) {
    if (event.cancelled || event.tentative) return null;
    return (
        <details className="mt-2">
            <summary className="cursor-pointer text-green font-semibold text-meta py-3">
                <CalendarPlus size={17} className="inline mr-2" aria-hidden="true" />
                {t('addToCalendar')}
            </summary>
            <p className="text-meta text-muted">
                {event.timeframe ? t('saveDateWindow') : t('saveSingleEvent')}
            </p>
            <div className="flex flex-wrap gap-x-5">
                <a
                    className={action}
                    href={googleEvent(event)}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {t('googleCalendar')} <ExternalLink size={16} aria-hidden="true" />
                </a>
                <button className={action} type="button" onClick={() => downloadEvent(event)}>
                    <Download size={16} aria-hidden="true" /> {t('downloadEvent')}
                </button>
            </div>
        </details>
    );
}
