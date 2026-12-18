import { t } from '../i18n/index.js';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClerkProvider, SignIn, useAuth, useUser } from '@clerk/react';
import { SectionTitle, useDocumentTitle } from '../components/ui';
import { Program, button, dangerButton, input, link, secondaryButton } from './Calendar';
import { bs, ad, length, months, digits, today } from './dates';

function DatePicker({ title, value, change }) {
    const { year, month, date } = bs(value);
    const update = (y, m, d) => change(ad(y, m, Math.min(d, length(y, m))));
    return (
        <fieldset>
            <legend>{title} {t('bsLabel')}</legend>
            <div className="grid grid-cols-3 gap-2">
                <select
                    className={input}
                    aria-label={title + ' year'}
                    value={year}
                    onChange={(e) => update(+e.target.value, month, date)}
                >
                    {Array.from({ length: 8 }, (_, i) => 2082 + i).map((y) => (
                        <option key={y} value={y}>
                            {digits(y)}
                        </option>
                    ))}
                </select>
                <select
                    className={input}
                    aria-label={title + ' month'}
                    value={month}
                    onChange={(e) => update(year, +e.target.value, date)}
                >
                    {months.map((m, i) => (
                        <option key={m} value={i}>
                            {m}
                        </option>
                    ))}
                </select>
                <select
                    className={input}
                    aria-label={title + ' day'}
                    value={date}
                    onChange={(e) => update(year, month, +e.target.value)}
                >
                    {Array.from({ length: length(year, month) }, (_, i) => (
                        <option key={i} value={i + 1}>
                            {digits(i + 1)}
                        </option>
                    ))}
                </select>
            </div>
            <p className="mt-1 text-muted text-meta">
                {value} {t('adLabel')}{year > 2083 ? t('provisional') : ''}
            </p>
        </fieldset>
    );
}

function Submission({ row, run, busy, close }) {
    const data = row?.event || {};
    const [start, setStart] = useState(data.start || today());
    const [end, setEnd] = useState(data.end || today());
    return (
        <form
            className="space-y-4"
            onSubmit={async (e) => {
                e.preventDefault();
                const event = {
                    ...Object.fromEntries(new FormData(e.target)),
                    start,
                    end,
                };
                if (
                    await run({
                        action: 'submit',
                        event,
                        id: row?.id,
                        revision: row?.revision,
                    })
                ) {
                    close();
                    window.scrollTo(0, 0);
                }
            }}
        >
            <h2 className="font-serif text-sub">{row ? t('reviseProgram') : t('newProgram')}</h2>
            <p>{t('publicNotice')}</p>
            {['organization', 'title', 'location'].map((name, i) => (
                <label className="block" key={name}>
                    {[t('organizationName'), t('programName'), t('venueOrOnlinePlatform')][i]}
                    <input
                        className={input}
                        name={name}
                        defaultValue={data[name]}
                        required
                        maxLength={i === 2 ? 200 : 150}
                    />
                </label>
            ))}
            <DatePicker
                title={t('start')}
                value={start}
                change={(v) => {
                    setStart(v);
                    if (end === start || end < v) setEnd(v);
                }}
            />
            <DatePicker title={t('end')} value={end} change={setEnd} />
            <div className="grid grid-cols-2 gap-3">
                {['from', 'to'].map((name) => (
                    <label key={name}>
                        {name === 'from' ? t('start') : t('end')} {t('timeNPT')}
                        <input type="time" name={name} defaultValue={data[name]} className={input} />
                    </label>
                ))}
            </div>
            <label className="block">
                {t('descriptionOptional')}
                <textarea
                    name="description"
                    rows={4}
                    maxLength={1500}
                    defaultValue={data.description}
                    className={input}
                />
            </label>
            <label className="block">
                {t('registrationLinkOptional')}
                <input
                    name="url"
                    type="url"
                    placeholder="https://"
                    defaultValue={data.url}
                    className={input}
                    maxLength={500}
                />
            </label>
            <div className="flex flex-wrap gap-3">
                <button disabled={busy} className={button}>
                    {t('submitForReview')}
                </button>
                {row && (
                    <button type="button" className={secondaryButton} onClick={close}>
                        {t('discardEdits')}
                    </button>
                )}
            </div>
        </form>
    );
}

const statusText = {
    get pending() { return t('pending'); },
    get approved() { return t('published'); },
    get rejected() { return t('changesRequested'); },
    get cancelled() { return t('cancelled'); },
};

function Workspace({ admin }) {
    const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
    const { user } = useUser();
    const [data, set] = useState(null);
    const [busy, work] = useState(false);
    const [error, warn] = useState('');
    const [row, edit] = useState(null);
    const [message, notify] = useState('');

    const run = useCallback(
        async (body) => {
            work(true);
            warn('');
            notify('');
            try {
                const token = await getToken();
                if (!token) throw Error(t('sessionExpiredPleaseSignInAgain'));
                const headers = { Authorization: 'Bearer ' + token };
                if (body) headers['Content-Type'] = 'application/json';
                const r = await fetch(
                    admin ? '/api/admin/calendar' : '/api/organizer',
                    body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers },
                );
                const result = await r.json();
                if (!r.ok) throw Error(result.error);
                if (!body && !(admin ? Array.isArray(result) : result && typeof result === 'object'))
                    throw Error(t('unexpectedResponse'));
                set(result);
                if (body?.action === 'submit')
                    notify(t('submittedForReviewCheckBackHereFor'));
                return result;
            } catch (e) {
                document.getElementById('main')?.scrollIntoView();
                warn(e instanceof SyntaxError ? t('calendarServiceUnavailablePleaseReload') : e.message);
            } finally {
                work(false);
            }
        },
        [admin, getToken],
    );

    useEffect(() => {
        if (isLoaded && isSignedIn) {
            run();
        } else if (isLoaded && !isSignedIn) {
            set(null);
            warn('');
            notify('');
            edit(null);
        }
    }, [isLoaded, isSignedIn, run]);

    if (!isLoaded) return <p>{t('loading')}</p>;

    if (!isSignedIn) {
        const steps = admin
            ? [
                  t('signInWithAReviewerEmail'),
                  t('openEachSubmissionInTheReviewQueue'),
                  t('approveItToPublishOrRejectIt'),
              ]
            : [
                  t('signInWithGoogleOrYourEmail'),
                  t('submitYourProgramWithItsDatePlace'),
                  t('aReviewerChecksItApprovedProgramsAppear'),
              ];
        return (
            // Phone order: intro, sign-in, steps. Desktop: intro and steps left, sign-in right.
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0 items-start">
                <p className="max-w-form lg:col-start-1 lg:row-start-1">
                    {admin
                        ? t('reviewerLogin')
                        : t('submitterLogin')}
                </p>
                <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
                    <SignIn
                        routing="virtual"
                        appearance={{
                            variables: {
                                colorPrimary: '#265728',
                                colorForeground: '#1D2420',
                                colorMutedForeground: '#545B55',
                                colorBackground: '#FCFBF8',
                                fontFamily: 'inherit',
                                borderRadius: '0px',
                            },
                            elements: {
                                rootBox: 'w-full',
                                cardBox: 'w-full max-w-none shadow-none border-2 border-green',
                                card: 'shadow-none',
                            },
                        }}
                    />
                </div>
                <div className="lg:col-start-1 lg:row-start-2 lg:mt-8">
                    <h2 className="font-serif text-sub text-green mb-2">{t('howItWorks')}</h2>
                    <ol>
                        {steps.map((step, i) => (
                            <li
                                key={step}
                                className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-line py-3"
                            >
                                <span className="font-serif text-sub text-green leading-none">{i + 1}</span>
                                <span>{step}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        );
    }

    const email = data?.email || user?.primaryEmailAddress?.emailAddress || '';
    const items = admin ? data : data?.items;

    return (
        <>
            {message && (
                <p role="status" className="mb-5 text-green">
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className="mb-5 sticky top-4 bg-surface text-danger p-3 border border-danger">
                    {error}
                </p>
            )}
            <div className="mb-6 flex flex-wrap justify-between items-center gap-3 max-w-3xl">
                <span className="text-meta text-muted">{t('signedInAs')} {email}</span>
                <button
                    className={secondaryButton}
                    onClick={() => {
                        edit(null);
                        signOut();
                    }}
                    disabled={busy}
                >
                    {t('signOut')}
                </button>
            </div>
            {!data && busy && <p>{t('loading')}</p>}
            {items && (
                <div className={'grid gap-10 ' + (admin ? 'max-w-3xl' : 'lg:grid-cols-2')}>
                    {!admin && (
                        <div>
                            <Submission
                                key={row?.id || items.length}
                                {...{ run, busy, row }}
                                close={() => edit(null)}
                            />
                        </div>
                    )}
                    <div className="min-w-0">
                        <h2 className="font-serif text-sub mb-4">
                            {admin ? t('reviewQueue') : t('mySubmissions')}
                        </h2>
                        {!items.length && <p>{t('noSubmissionsYet')}</p>}
                        {items.map((item) => (
                            <section key={item.id + item.revision} className="mb-4 break-words">
                                <Program event={item.event} />
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                    <p className="text-meta text-muted">
                                        {t('status')} {statusText[item.status]}
                                        {item.live && ['pending', 'rejected'].includes(item.status)
                                            ? t('previousVersion')
                                            : '.'}
                                    </p>
                                    {!admin && item.status !== 'cancelled' && (
                                        <button
                                            className="inline-flex items-center min-h-11 px-3 border border-line text-meta font-semibold text-green hover:border-green"
                                            onClick={() => {
                                                edit(item);
                                                window.scrollTo(0, 0);
                                            }}
                                        >
                                            {t('edit')}
                                        </button>
                                    )}
                                </div>
                                {item.note && <p className="mb-3">{t('reviewerFeedback')} {item.note}</p>}
                                {admin && (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const action = e.nativeEvent.submitter.value;
                                            if (
                                                action === 'cancelled' &&
                                                !window.confirm(t('cancelThisPublicProgram'))
                                            )
                                                return;
                                            run({
                                                action,
                                                id: item.id,
                                                revision: item.revision,
                                                note: e.target.elements.note?.value,
                                            });
                                        }}
                                    >
                                        <p className="mb-2">{t('submittedBy')} {item.email}</p>
                                        {item.event.url && (
                                            <p className="mb-3">
                                                {t('checkTheLinkDestination')} {item.event.url}
                                            </p>
                                        )}
                                        {item.live && item.status !== 'approved' && (
                                            <details>
                                                <summary>{t('lastPublishedVersion')}</summary>
                                                <Program event={item.live} />
                                            </details>
                                        )}
                                        {item.status === 'pending' && (
                                            <label>
                                                {t('feedbackRequiredForRejection')}
                                                <input name="note" className={input} maxLength={500} />
                                            </label>
                                        )}
                                        <div className="flex gap-4 flex-wrap mt-3">
                                            {item.status === 'pending' && (
                                                <>
                                                    <button
                                                        disabled={busy}
                                                        className={button}
                                                        value="approved"
                                                    >
                                                        {t('approveAndPublish')}
                                                    </button>
                                                    <button
                                                        disabled={busy}
                                                        className={dangerButton}
                                                        value="rejected"
                                                    >
                                                        {t('reject')}
                                                    </button>
                                                </>
                                            )}
                                            {item.live && item.status !== 'cancelled' && (
                                                <button
                                                    disabled={busy}
                                                    value="cancelled"
                                                    className={dangerButton}
                                                >
                                                    {t('cancelPublication')}
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                )}
                            </section>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}

export default function Organizer({ admin = false }) {
    const title = admin ? t('reviewPrograms') : t('submitAnEvent');
    useDocumentTitle(title, t('nutritionFellowshipProgramSubmissions'));
    const [publishableKey, setKey] = useState(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || null);
    const [error, warn] = useState('');

    useEffect(() => {
        if (publishableKey) return;
        fetch('/api/organizer')
            .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
            .then(({ ok, d }) => {
                if (!ok) throw Error(d.error || t('calendarServiceUnavailable'));
                setKey(d.publishableKey || '');
            })
            .catch((e) => warn(e.message || t('calendarServiceUnavailable')));
    }, [publishableKey]);

    return (
        <>
            <Link className={link} to="/calendar">
                {t('eventCalendarAltAlt')}
            </Link>
            <SectionTitle as="h1" className="my-6">
                {title}
            </SectionTitle>
            {error && (
                <p role="alert" className="bg-surface text-danger p-3 border border-danger">
                    {error}
                </p>
            )}
            {!error && publishableKey === null && <p>{t('loading')}</p>}
            {!error && publishableKey === '' && <p>{t('signInIsNotConfiguredYetPlease')}</p>}
            {publishableKey && (
                <ClerkProvider publishableKey={publishableKey}>
                    <Workspace admin={admin} />
                </ClerkProvider>
            )}
        </>
    );
}
