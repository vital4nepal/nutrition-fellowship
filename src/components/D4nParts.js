import { t } from '../i18n/index.js';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { parts, partners, schedule } from '../data/d4n';
import { d4n } from '../data/site';

// The blocks of the D4N section on the home page. The D4N event page shows some of them too.

const facts = () => [
    { icon: CalendarDays, text: d4n.labDate },
    { icon: Clock, text: d4n.labTime },
    { icon: MapPin, text: `${t('hybrid')}, ${d4n.venue}` },
];

/** The date, the time and the place. */
export function LabFacts({ size = 'text-body' }) {
    return (
        <ul className={`mt-6 space-y-2 ${size}`}>
            {facts().map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3">
                    <Icon size={20} aria-hidden="true" className="shrink-0 text-green" />
                    {text}
                </li>
            ))}
        </ul>
    );
}

export function LabParts() {
    return (
        <div className="mt-4 max-w-[60ch] space-y-4 text-body">
            {parts.map(({ lead, text }) => (
                <p key={lead}>
                    <span className="font-semibold text-ink">{lead}</span> {text}
                </p>
            ))}
        </div>
    );
}

/** A bar with one block for each part of the session, then the list with the minutes. */
export function SessionPlan() {
    return (
        <>
            <div aria-hidden="true" className="mt-4 flex h-2 gap-0.5">
                {schedule.map(({ title, minutes, fill }) => (
                    <div
                        key={title}
                        className={fill}
                        style={{ flexGrow: minutes, flexBasis: 0 }}
                    />
                ))}
            </div>
            <ol className="nf-stagger mt-1">
                {schedule.map(({ title, minutes, fill }) => (
                    <li
                        key={title}
                        className="flex items-center gap-3 border-b border-line py-3 text-body"
                    >
                        <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 ${fill}`} />
                        <span className="font-semibold text-ink">{title}</span>
                        <span
                            className={
                                'ml-auto whitespace-nowrap text-meta tabular-nums text-muted'
                            }
                        >
                            {minutes} {t('min')}
                        </span>
                    </li>
                ))}
            </ol>
        </>
    );
}

/** One height for every logo, a thin rule between them as on the flyer. On a phone: three a row. */
export function PartnerLogos() {
    return (
        <ul className="mt-4 grid grid-cols-3 items-center gap-y-5 sm:flex sm:flex-wrap">
            {partners.map(({ name, src }) => (
                <li
                    key={name}
                    className={
                        'flex justify-center border-r border-line px-2 ' +
                        '[&:nth-child(3n)]:border-r-0 ' +
                        'sm:justify-start sm:px-3.5 sm:first:pl-0 ' +
                        'sm:[&:nth-child(3n)]:border-r ' +
                        'sm:last:border-r-0 sm:last:pr-0'
                    }
                >
                    <img
                        src={src}
                        alt={name}
                        loading="lazy"
                        className="h-11 w-auto max-w-full object-contain sm:h-14"
                    />
                </li>
            ))}
        </ul>
    );
}

/** The flyer. A click opens the full picture. */
export function Flyer({ className = '' }) {
    return (
        <figure className={`mx-auto w-full max-w-md lg:max-w-none ${className}`}>
            <a
                href="/d4n-2026-learning-lab.webp"
                target="_blank"
                rel="noopener noreferrer"
                className="group block"
            >
                <img
                    src="/d4n-2026-learning-lab.webp"
                    alt={
                        'D4N 2026 Learning Lab flyer: ' +
                        `${d4n.labDate}, ${d4n.labTime}, ${d4n.venue}.`
                    }
                    width={800}
                    height={1000}
                    loading="lazy"
                    className={
                        'w-full border border-line transition-transform duration-500 ' +
                        'group-hover:scale-[1.01]'
                    }
                />
            </a>
        </figure>
    );
}
