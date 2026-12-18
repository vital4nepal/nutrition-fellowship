import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SectionTitle, useDocumentTitle } from '../components/ui';
import { Program, button, dangerButton, input, link, secondaryButton } from './Calendar';
import { bs, ad, length, months, digits, today } from './dates';

let challengeScript;
function loadChallenge() {
    if (!challengeScript)
        challengeScript = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    return challengeScript;
}
function Challenge({ siteKey, onToken }) {
    const target = useRef(null);
    const [failed, fail] = useState(false);
    useEffect(() => {
        let widget,
            active = true;
        const render = () => {
            if (!active) return;
            widget = window.turnstile.render(target.current, {
                sitekey: siteKey,
                action: 'organizer',
                callback: onToken,
                'expired-callback': () => onToken(''),
                'error-callback': () => {
                    onToken('');
                    fail(true);
                },
            });
        };
        loadChallenge()
            .then(render)
            .catch(() => {
                if (active) fail(true);
            });
        return () => {
            active = false;
            if (widget !== undefined) window.turnstile.remove(widget);
        };
    }, [siteKey, onToken]);
    return (
        <>
            <div className="my-4" ref={target} />
            {failed ? 'Reload to retry the security check.' : null}
        </>
    );
}
function Login({ siteKey, run, busy }) {
    const [email, setEmail] = useState('');
    const [token, setToken] = useState('');
    const [id, setId] = useState('');
    const [attempt, retry] = useState(0);
    if (!siteKey) return <p>Organizer sign-in is currently unavailable.</p>;
    return (
        <form
            className="max-w-form space-y-4"
            onSubmit={async (e) => {
                e.preventDefault();
                if (id) await run({ action: 'verify', id, code: e.target.elements.code.value });
                else {
                    const result = await run({ action: 'send', email, token });
                    setToken('');
                    if (result) setId(result.id);
                    else retry((n) => n + 1);
                }
            }}
        >
            {id ? (
                <>
                    <label className="block">
                        Enter the six-digit code sent to {email}. It expires in ten minutes.
                        <input
                            className={input}
                            name="code"
                            required
                            autoComplete="one-time-code"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                        />
                    </label>
                    <div className="flex flex-wrap gap-3">
                        <button className={button} disabled={busy}>
                            Sign in
                        </button>
                        <button
                            type="button"
                            className={secondaryButton}
                            disabled={busy}
                            onClick={() => setId('')}
                        >
                            Start again
                        </button>
                    </div>
                </>
            ) : (
                <>
                    <p>
                        Sign in to submit programs and track their review. Only approved details appear
                        publicly. Your sign-in address stays private.
                    </p>
                    <label className="block">
                        Work email
                        <input
                            className={input}
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>
                    <Challenge siteKey={siteKey} key={attempt} onToken={setToken} />
                    <button disabled={!token || busy} className={button}>
                        Email me a code
                    </button>
                    <p className="text-meta text-muted">
                        Cloudflare handles security checks and Resend delivers your code.
                    </p>
                </>
            )}
        </form>
    );
}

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
                const event = { ...Object.fromEntries(new FormData(e.target)), start, end };
                if (await run({ action: 'submit', event, id: row?.id, revision: row?.revision })) {
                    close();
                    window.scrollTo(0, 0);
                }
            }}
        >
            <h2 className="font-serif text-sub">{row ? 'Revise program' : 'New program'}</h2>
            <p>
                These details will be public after review. Leave both times blank for an all-day program.
            </p>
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

export default function Organizer({ admin = false }) {
    const title = admin ? 'Review programs' : 'Submit an event';
    useDocumentTitle(title, 'Nutrition Fellowship program submissions');
    const [data, set] = useState(null),
        [busy, work] = useState(false),
        [error, warn] = useState(''),
        [row, edit] = useState(null);
    const [message, notify] = useState('');
    async function run(body) {
        work(true);
        warn('');
        notify('');
        try {
            const r = await fetch(
                admin ? '/api/admin/calendar' : '/api/organizer',
                body
                    ? {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(body),
                      }
                    : {},
            );
            const result = await r.json();
            if (!r.ok) throw Error(result.error);
            if (!body && !(admin ? Array.isArray(result) : result && typeof result === 'object'))
                throw Error('Unexpected response.');
            if (['verify', 'logout'].includes(body?.action)) return await run();
            if (body?.action !== 'send') set(result);
            if (body?.action === 'submit')
                notify('Submitted for review. Check back here for the decision.');
            return result;
        } catch (e) {
            document.getElementById('main')?.scrollIntoView();
            warn(e instanceof SyntaxError ? 'Sign-in service unavailable. Please reload.' : e.message);
        } finally {
            work(false);
        }
    }
    useEffect(() => {
        run();
    }, [admin]);
    const items = admin ? data : data?.items;
    return (
        <>
            <Link className={link} to="/calendar">
                ← Nepali calendar
            </Link>
            <SectionTitle as="h1" className="my-6">
                {title}
            </SectionTitle>
            {message && (
                <p role="status" className="mb-5 text-green">
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className="sticky top-4 bg-surface text-danger p-3 border border-danger">
                    {error}
                </p>
            )}
            {!data && busy && <p>Loading…</p>}
            {data && !admin && !data.email && <Login {...{ run, busy, siteKey: data.siteKey }} />}
            {items && (
                <div className={'grid gap-10 ' + (admin ? 'max-w-3xl' : 'lg:grid-cols-2')}>
                    {!admin && (
                        <div>
                            <div className="mb-4 flex flex-wrap justify-between items-center">
                                {data.email}
                                <button
                                    className={secondaryButton}
                                    onClick={() => {
                                        edit(null);
                                        run({ action: 'logout' });
                                    }}
                                    disabled={busy}
                                >
                                    Sign out
                                </button>
                            </div>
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
