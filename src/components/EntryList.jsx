import { t } from '../i18n/index.js';
import { SubTitle } from './ui';

function EntryList({ heading, entries }) {
    return (
        <div>
            <SubTitle className="mb-4">{heading}</SubTitle>
            {entries.map(({ title, date, description }) => (
                <article key={title} className="border-t border-line py-5 last:border-b">
                    <h4 className="text-body font-semibold text-ink">{title}</h4>
                    <p className="mt-1 text-meta tabular-nums text-muted">{t('date')} {date}</p>
                    <p className="mt-2 max-w-[60ch] text-body text-ink">{description}</p>
                </article>
            ))}
        </div>
    );
}

export default EntryList;
