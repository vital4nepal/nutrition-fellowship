import { useRef, useState } from 'react';
import { CalendarPlus, Copy, Download, ExternalLink } from 'lucide-react';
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

function Subscription({ type }) {
    const [notice, setNotice] = useState('');
    const input = useRef(null);
    const url = window.location.origin + '/api/calendar?feed=' + type;
    const webcal = url.replace(/^https?:/, 'webcal:');
    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setNotice('addressCopied');
        } catch {
            input.current.focus();
            input.current.select();
            setNotice('copyManually');
        }
    }
    return (
        <div className="min-w-0">
            <label className="block font-semibold">
                {type === 'all' ? t('programsAndHolidays') : t('programsOnly')}
                <input
                    ref={input}
                    readOnly
                    value={url}
                    onFocus={(e) => e.target.select()}
                    className="mt-2 block w-full min-h-11 border border-line-strong bg-surface px-3 text-meta font-normal"
                />
            </label>
            <div className="flex flex-wrap gap-x-4">
                <a
                    className={action}
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                        'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(webcal)
                    }
                >
                    {t('googleCalendar')} <ExternalLink size={16} aria-hidden="true" />
                </a>
                <a className={action} href={webcal}>
                    {t('openCalendarApp')}
                </a>
                <button type="button" className={action} onClick={copy}>
                    <Copy size={16} aria-hidden="true" /> {t('copyAddress')}
                </button>
            </div>
            <p role="status" className="text-meta text-green">
                {notice && t(notice)}
            </p>
        </div>
    );
}

export function Subscribe() {
    return (
        <details className="mt-4 border-y border-line">
            <summary className="cursor-pointer py-3 font-semibold text-green">
                <CalendarPlus className="inline mr-2" size={19} aria-hidden="true" />
                {t('subscribeCalendar')}
            </summary>
            <p className="max-w-[80ch] text-meta text-muted">{t('subscriptionHelp')}</p>
            <div className="grid gap-5 my-4 lg:grid-cols-2">
                <Subscription type="events" />
                <Subscription type="all" />
            </div>
        </details>
    );
}
