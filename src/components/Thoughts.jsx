import { t } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { email, emailHref } from '../data/site';
import { Section, SectionTitle, primaryButton, textLink } from './ui';

const fields = [
    { name: 'name', get label() { return t('fullName'); }, type: 'text', autoComplete: 'name' },
    { name: 'email', get label() { return t('emailAddress'); }, type: 'email', autoComplete: 'email' },
    { name: 'message', get label() { return t('yourThoughts'); }, type: 'textarea' },
];

const inputClass =
    'w-full appearance-none rounded-none border border-line-strong bg-surface px-3 ' +
    'text-body focus:border-green';

const errorText = () => (
    <>
        {t('couldNotSendYourMessagePleaseEmail')}{' '}
        <a href={emailHref} className={`underline ${textLink}`}>
            {email}
        </a>
        .
    </>
);

// Posts to Web3Forms. `fields` has name, label, type, and `options` (select) or `maxLength` (textarea).
// `idPrefix` keeps ids unique when two forms share a page. `subject` is the mail title.
export function MessageForm({
    fields: formFields,
    idPrefix,
    subject,
    submitLabel = t('submit'),
    sentText = t('thankYouWeReceivedYourMessage'),
    className = '',
}) {
    const [status, setStatus] = useState('idle');
    const [counts, setCounts] = useState({});
    const messages = { sending: t('sendingYourMessage'), sent: sentText, error: errorText() };
    // The server sends the form before its script runs. A send in that moment would only load the page again.
    const [ready, setReady] = useState(false);
    useEffect(() => setReady(true), []);

    // On a phone the result sits under the button, often below the screen.
    const result = useRef(null);
    useEffect(() => {
        if (status === 'sent' || status === 'error') {
            result.current.scrollIntoView({ block: 'nearest' });
        }
    }, [status]);

    const onSubmit = async (event) => {
        event.preventDefault();
        // The button stays focusable while sending (aria-disabled), so this blocks a second send.
        if (status === 'sending') {
            return;
        }
        const form = event.target;
        const formData = new FormData(form);
        formData.append('access_key', '6649cfe5-e72b-4818-aa36-de58ef34225d');
        if (subject) {
            formData.append('subject', subject);
        }

        setStatus('sending');
        // AbortSignal.timeout is missing in Safari 15, which the browserslist still targets.
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 15000);
        try {
            const res = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(Object.fromEntries(formData)),
                signal: controller.signal,
            });
            const reply = res.ok ? await res.json() : null;
            if (!reply?.success) {
                throw new Error('web3forms rejected the message');
            }
            setStatus('sent');
            form.reset();
            setCounts({});
        } catch {
            setStatus('error');
        } finally {
            clearTimeout(timer);
        }
    };

    return (
        <form
            // Never GET: that puts the name, email and message in the address.
            method="post"
            onSubmit={onSubmit}
            onInput={() => status !== 'sending' && setStatus('idle')}
            className={`flex flex-col gap-5 ${className}`}
        >
            {formFields.map(({ name, label, type, autoComplete, options, maxLength, placeholder }) => {
                const id = `${idPrefix}-${name}`;
                return (
                    <div key={name}>
                        <label htmlFor={id} className="mb-2 block text-ui font-semibold text-ink">
                            {label}{' '}
                            <span aria-hidden="true" className="text-danger">
                                *
                            </span>
                        </label>
                        {type === 'textarea' && (
                            <textarea
                                id={id}
                                name={name}
                                required
                                // The text is already on its way, so an edit now would be lost.
                                readOnly={status === 'sending'}
                                maxLength={maxLength}
                                placeholder={placeholder}
                                aria-describedby={maxLength ? `${id}-count` : undefined}
                                onInput={(event) =>
                                    setCounts({ ...counts, [name]: event.target.value.length })
                                }
                                className={`${inputClass} min-h-[160px] resize-y py-3`}
                            />
                        )}
                        {type === 'textarea' && maxLength && (
                            <p
                                id={`${id}-count`}
                                className="mt-1 text-right text-meta tabular-nums text-muted"
                            >
                                {counts[name] ?? 0} / {maxLength}
                            </p>
                        )}
                        {type === 'select' && (
                            <select
                                id={id}
                                name={name}
                                required
                                defaultValue=""
                                className={`${inputClass} h-12`}
                            >
                                <option value="" disabled>
                                    {t('chooseOne')}
                                </option>
                                {options.map((option) => (
                                    <option key={option} value={option}>
                                        {{ Student: t('student'), Professional: t('professional'), Organization: t('organization') }[option]}
                                    </option>
                                ))}
                            </select>
                        )}
                        {type !== 'textarea' && type !== 'select' && (
                            <input
                                id={id}
                                name={name}
                                type={type}
                                autoComplete={autoComplete}
                                readOnly={status === 'sending'}
                                required
                                className={`${inputClass} h-12`}
                            />
                        )}
                    </div>
                );
            })}
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-5">
                <button
                    type="submit"
                    disabled={!ready}
                    aria-disabled={status === 'sending'}
                    className={`h-12 justify-center aria-disabled:opacity-60 ${primaryButton}`}
                >
                    {submitLabel}
                </button>
                <p
                    ref={result}
                    role="status"
                    className={`scroll-mb-4 ${status === 'error' ? 'text-ink' : 'text-green'}`}
                >
                    {messages[status]}
                </p>
            </div>
        </form>
    );
}

export function ThoughtsForm({ className = '' }) {
    return <MessageForm fields={fields} idPrefix="thoughts" className={className} />;
}

function Thoughts() {
    return (
        <Section name="thoughts" id="thoughts" className="grid gap-8 lg:grid-cols-12">
            <div
                className={
                    'lg:sticky lg:top-[calc(var(--nf-header-h)+32px)] lg:col-span-5 ' +
                    'lg:self-start'
                }
            >
                <SectionTitle>{t('placeYourThoughts')}</SectionTitle>
                <p className="mt-3 text-body text-muted">
                    {t('weWouldLoveToHearFeedbackAnd')}
                </p>
            </div>
            <ThoughtsForm
                className={'md:max-w-form lg:col-span-6 lg:col-start-7 lg:max-w-none'}
            />
        </Section>
    );
}

export default Thoughts;
