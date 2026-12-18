import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClerkProvider, SignIn, useAuth, useUser } from '@clerk/clerk-react';
import { SectionTitle, useDocumentTitle } from '../components/ui';
import { Program, button, dangerButton, input, link, secondaryButton } from './Calendar';
import { bs, ad, length, months, digits, today } from './dates';

function DatePicker({ title, value, change }) {
    const { year, month, date } = bs(value);
    const update = (y, m, d) => change(ad(y, m, Math.min(d, length(y, m))));
    return (
        <fieldset>
            <legend>{title} · BS</legend>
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
                {value} AD{year > 2083 ? ' · Provisional' : ''}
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
            <h2 className="font-serif text-sub">{row ? 'Revise program' : 'New program'}</h2>
            <p>These details will be public after review. Leave both times blank for an all-day program.</p>
            {['organization', 'title', 'location'].map((name, i) => (
                <label className="block" key={name}>
                    {['Organization name', 'Program name', 'Venue or online platform'][i]}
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
                title="Start"
                value={start}
                change={(v) => {
                    setStart(v);
                    if (end === start || end < v) setEnd(v);
                }}
            />
            <DatePicker title="End" value={end} change={setEnd} />
            <div className="grid grid-cols-2 gap-3">
                {['from', 'to'].map((name) => (
                    <label key={name}>
                        {name === 'from' ? 'Start' : 'End'} time · NPT
                        <input type="time" name={name} defaultValue={data[name]} className={input} />
                    </label>
                ))}
            </div>
            <label className="block">
                Description (optional)
                <textarea
                    name="description"
                    rows={4}
                    maxLength={1500}
                    defaultValue={data.description}
                    className={input}
                />
            </label>
            <label className="block">
                Registration link (optional)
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
                    Submit for review
                </button>
                {row && (
                    <button type="button" className={secondaryButton} onClick={close}>
                        Discard edits
                    </button>
                )}
            </div>
        </form>
    );
}

const statusText = {
    pending: 'awaiting review',
    approved: 'published',
    rejected: 'changes requested',
    cancelled: 'cancelled',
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
                if (!token) throw Error('Session expired. Please sign in again.');
                const headers = { Authorization: 'Bearer ' + token };
                if (body) headers['Content-Type'] = 'application/json';
                const r = await fetch(
                    admin ? '/api/admin/calendar' : '/api/organizer',
                    body ? { method: 'POST', headers, body: JSON.stringify(body) } : { headers },
                );
                const result = await r.json();
                if (!r.ok) throw Error(result.error);
                if (!body && !(admin ? Array.isArray(result) : result && typeof result === 'object'))
                    throw Error('Unexpected response.');
                set(result);
                if (body?.action === 'submit')
                    notify('Submitted for review. Check back here for the decision.');
                return result;
            } catch (e) {
                document.getElementById('main')?.scrollIntoView();
                warn(e instanceof SyntaxError ? 'Calendar service unavailable. Please reload.' : e.message);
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

    if (!isLoaded) return <p>Loading…</p>;

    if (!isSignedIn) {
        const steps = admin
            ? [
                  'Sign in with a reviewer email.',
                  'Open each submission in the review queue.',
                  'Approve it to publish, or reject it with feedback for the organizer.',
              ]
            : [
                  'Sign in with Google or your email address.',
                  'Submit your program with its date, place and details.',
                  'A reviewer checks it. Approved programs appear on the calendar.',
              ];
        return (
            // Phone order: intro, sign-in, steps. Desktop: intro and steps left, sign-in right.
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-0 items-start">
                <p className="max-w-form lg:col-start-1 lg:row-start-1">
                    {admin
                        ? 'Sign in with a reviewer account to approve or reject submitted programs.'
                        : 'Sign in to submit programs and track their review. Only approved details appear publicly. Your email address stays private.'}
                </p>
                <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
                    <SignIn
                        routing="virtual"
                        appearance={{
                            variables: {
                                colorPrimary: '#265728',
                                colorText: '#1D2420',
                                colorTextSecondary: '#545B55',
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
                    <h2 className="font-serif text-sub text-green mb-2">How it works</h2>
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
                <span className="text-meta text-muted">Signed in as {email}</span>
                <button
                    className={secondaryButton}
                    onClick={() => {
                        edit(null);
                        signOut();
                    }}
                    disabled={busy}
                >
                    Sign out
                </button>
            </div>
            {!data && busy && <p>Loading…</p>}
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
                            {admin ? 'Review queue' : 'My submissions'}
                        </h2>
                        {!items.length && <p>No submissions yet.</p>}
                        {items.map((item) => (
                            <section key={item.id + item.revision} className="mb-4 break-words">
                                <Program event={item.event} />
                                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                                    <p className="text-meta text-muted">
                                        Status: {statusText[item.status]}
                                        {item.live && ['pending', 'rejected'].includes(item.status)
                                            ? '. The previous version stays public.'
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
                                            Edit
                                        </button>
                                    )}
                                </div>
                                {item.note && <p className="mb-3">Reviewer feedback: {item.note}</p>}
                                {admin && (
                                    <form
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const action = e.nativeEvent.submitter.value;
                                            if (
                                                action === 'cancelled' &&
                                                !window.confirm('Cancel this public program?')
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
                                        <p className="mb-2">Submitted by {item.email}</p>
                                        {item.event.url && (
                                            <p className="mb-3">
                                                Check the link destination: {item.event.url}
                                            </p>
                                        )}
                                        {item.live && item.status !== 'approved' && (
                                            <details>
                                                <summary>Last published version</summary>
                                                <Program event={item.live} />
                                            </details>
                                        )}
                                        {item.status === 'pending' && (
                                            <label>
                                                Feedback (required for rejection)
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
                                                        Approve and publish
                                                    </button>
                                                    <button
                                                        disabled={busy}
                                                        className={dangerButton}
                                                        value="rejected"
                                                    >
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {item.live && item.status !== 'cancelled' && (
                                                <button
                                                    disabled={busy}
                                                    value="cancelled"
                                                    className={dangerButton}
                                                >
                                                    Cancel publication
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
    const title = admin ? 'Review programs' : 'Submit an event';
    useDocumentTitle(title, 'Nutrition Fellowship program submissions');
    const [publishableKey, setKey] = useState(import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || null);
    const [error, warn] = useState('');

    useEffect(() => {
        if (publishableKey) return;
        fetch('/api/organizer')
            .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
            .then(({ ok, d }) => {
                if (!ok) throw Error(d.error || 'Calendar service unavailable.');
                setKey(d.publishableKey || '');
            })
            .catch((e) => warn(e.message || 'Calendar service unavailable.'));
    }, [publishableKey]);

    return (
        <>
            <Link className={link} to="/calendar">
                ← Nutrition Fellowship Calendar
            </Link>
            <SectionTitle as="h1" className="my-6">
                {title}
            </SectionTitle>
            {error && (
                <p role="alert" className="bg-surface text-danger p-3 border border-danger">
                    {error}
                </p>
            )}
            {!error && publishableKey === null && <p>Loading…</p>}
            {!error && publishableKey === '' && <p>Sign-in is not configured yet. Please check back soon.</p>}
            {publishableKey && (
                <ClerkProvider publishableKey={publishableKey}>
                    <Workspace admin={admin} />
                </ClerkProvider>
            )}
        </>
    );
}
