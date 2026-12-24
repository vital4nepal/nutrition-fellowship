import { t, useLanguage } from '../i18n/index.js';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Check, MessageCircle, Maximize2, Minimize2, SendHorizontal, X } from 'lucide-react';
import { email, emailHref } from '../data/site';
import { charts, NDHS_URL } from '../data/ndhs';
import { Link } from './page';
import { prefersReducedMotion, textLink } from './ui';

// One on growth, one on anemia, one on policy. The follow-ups offer more after each answer.
const starters = () => [
    t('howHasChildStuntingChangedSince1996'),
    t('whatAreTheStagesOfChildAnemia'),
    t('whichPoliciesAddressChildAnemia'),
];

/** A bar chart of one split. The longest bar is orange. Numbers are on the bars. */
function ChatChart({ id, waiting }) {
    const chart = charts[id];
    if (!chart) {
        return null;
    }
    const max = Math.max(...chart.rows.map((row) => row.value));
    return (
        <figure
            className={`max-w-full border border-line bg-surface p-3 ${waiting ? 'invisible' : 'animate-pop'}`}
        >
            <figcaption className="text-ui font-semibold text-ink">{chart.title}</figcaption>
            <ul className="mt-2 space-y-1.5">
                {chart.rows.map(({ label, value }) => (
                    <li key={label} className="grid grid-cols-[8.75rem_1fr] items-center gap-2">
                        <span className="text-meta text-muted">{label}</span>
                        <span className="flex items-center gap-2">
                            {/* The track keeps the bars to scale. Without it a long bar shrinks to fit its number. */}
                            <span aria-hidden="true" className="min-w-0 flex-1">
                                <span
                                    style={{ width: `${(value / max) * 100}%` }}
                                    className={`block h-4 ${value === max ? 'bg-chart-neg-strong' : 'bg-green'}`}
                                />
                            </span>
                            <span className="w-12 shrink-0 text-meta font-semibold text-ink">{value}%</span>
                        </span>
                    </li>
                ))}
            </ul>
            <p className="mt-2 text-meta text-muted">
                {chart.note}{' '}
                <a
                    href={NDHS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`underline ${textLink}`}
                >
                    NDHS 2022
                </a>
            </p>
        </figure>
    );
}

const greeting = () => t('helloAskMeAboutTheFellowshipOr');

const MAX_CHARS = 600;

/** Turn each http(s) URL in a reply into a link. The rest stays plain text. */
function withLinks(text) {
    return text.split(/(https?:\/\/[^\s<>"')]+)/g).map((part, index) =>
        index % 2 === 1 ? (
            <a
                key={index}
                href={part}
                target="_blank"
                rel="noopener noreferrer"
                className={`break-all underline ${textLink}`}
            >
                {part}
            </a>
        ) : (
            part
        ),
    );
}

const TYPE_MS = 16;
// The longest answer takes about 1.6 seconds to type.
const TYPE_STEPS = 100;

/**
 * One answer. A new one types out, then its charts appear. Reduced motion shows it at once.
 * The untyped text and the charts hold their space, so the scroll to the first line stays right.
 */
function Answer({ content, charts: chartIds, fresh, innerRef }) {
    const animate = fresh && !prefersReducedMotion();
    const [shown, setShown] = useState(animate ? 0 : content.length);

    useEffect(() => {
        if (shown >= content.length) {
            return undefined;
        }
        const step = Math.max(2, Math.ceil(content.length / TYPE_STEPS));
        const timer = setTimeout(() => setShown(shown + step), TYPE_MS);
        return () => clearTimeout(timer);
    }, [shown, content]);

    const typing = shown < content.length;

    return (
        <>
            <p
                ref={innerRef}
                className="max-w-[90%] scroll-mt-4 animate-pop self-start whitespace-pre-wrap border border-line bg-paper px-3 py-2 text-ink"
            >
                {/* A screen reader hears the whole answer once, then reads the typed text with its links. */}
                <span aria-hidden={typing || undefined} aria-live={animate ? 'off' : undefined}>
                    {withLinks(content.slice(0, shown))}
                    {typing && <span className="invisible">{content.slice(shown)}</span>}
                </span>
                {typing && <span className="sr-only">{content}</span>}
            </p>
            {chartIds.map((id) => (
                <ChatChart key={id} id={id} waiting={typing} />
            ))}
        </>
    );
}

/** The steps the function reports while it works. Done steps get a check, the last one pulses. */
function Steps({ steps }) {
    return (
        <ul className="flex flex-col gap-1 self-start text-meta text-muted" aria-live="polite">
            {steps.map((step, index) => {
                const current = index === steps.length - 1;
                return (
                    <li key={step} className="flex items-center gap-2">
                        {current ? (
                            <span
                                aria-hidden="true"
                                className="h-2 w-2 animate-pulse [border-radius:9999px] bg-accent"
                            />
                        ) : (
                            <Check size={14} aria-hidden="true" className="text-green" />
                        )}
                        <span className={current ? 'text-ink' : ''}>
                            {step}
                            {current ? '...' : ''}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

// Next questions under the last answer: two on a phone, three from sm up.
function Followups({ questions, onAsk }) {
    if (questions.length === 0) {
        return null;
    }
    return (
        <ul
            aria-label={t('askNext')}
            className="flex animate-pop flex-col gap-2 self-stretch sm:items-start [&>li:nth-child(3)]:hidden sm:[&>li:nth-child(3)]:block"
        >
            {questions.map((question) => (
                <li key={question}>
                    <button
                        type="button"
                        onClick={() => onAsk(question)}
                        className="min-h-11 w-full border border-green px-3 py-2 text-left text-ui font-semibold text-green transition-colors hover:bg-green hover:text-paper sm:w-auto"
                    >
                        {question}
                    </button>
                </li>
            ))}
        </ul>
    );
}

const failure = () => (
    <>
        {t('theChatIsNotAvailableNowPlease')}{' '}
        <Link to="/contact" className={`underline ${textLink}`}>
            {t('contactPage')}
        </Link>{' '}
        {t('orEmail')}{' '}
        <a href={emailHref} className={`underline ${textLink}`}>
            {email}
        </a>
        .
    </>
);

// The free Groq key allows only a few answers a minute for all visitors together.
const busyText = () => t('manyPeopleAreAskingRightNowPlease');

// Every page is its own document, so the chat lives in sessionStorage between pages.
const STORE = 'nf-chat';

/** The stored chat, or undefined when there is none or the storage is disabled. */
function readChat() {
    try {
        const { open = false, messages = [] } = JSON.parse(sessionStorage.getItem(STORE));
        // A restored answer does not type out again.
        return { open, messages: messages.map((message) => ({ ...message, fresh: false })) };
    } catch {
        return undefined;
    }
}

/** The chat button and panel. The function behind /api/chat holds the API key. */
function Chatbot() {
    useLanguage();
    const [saved] = useState(() => readChat() ?? { open: false, messages: [] });
    const [open, setOpen] = useState(saved.open);
    // Full screen: the panel covers the page and the text stays in a centered column.
    const [full, setFull] = useState(false);
    const [messages, setMessages] = useState(saved.messages);
    // A question with no answer was cut off by a page change, so it offers "Try again".
    const [failed, setFailed] = useState(saved.messages[saved.messages.length - 1]?.role === 'user');
    const [sending, setSending] = useState(false);
    // The steps of the answer being made, as the function reports them.
    const [steps, setSteps] = useState([]);
    const panelRef = useRef(null);
    const inputRef = useRef(null);
    const buttonRef = useRef(null);
    const endRef = useRef(null);
    const answerRef = useRef(null);

    // A panel restored open must not take the focus when the page loads.
    const restored = useRef(saved.open);
    useEffect(() => {
        if (open && !restored.current) {
            inputRef.current?.focus();
        }
        restored.current = false;
    }, [open]);

    useEffect(() => {
        try {
            sessionStorage.setItem(STORE, JSON.stringify({ open, messages }));
        } catch {
            // Storage may be disabled or full; the chat then lasts for this page.
        }
    }, [open, messages]);

    // The request of the answer being made.
    const request = useRef(null);

    // Back and Forward can bring back this page as it was, before the chat went on another page.
    useEffect(() => {
        const reload = (event) => {
            const chat = event.persisted && readChat();
            if (!chat) {
                return;
            }
            // Its answer belongs to the older chat.
            request.current?.abort();
            request.current = null;
            restored.current = chat.open;
            setOpen(chat.open);
            setFull((now) => now && chat.open);
            setMessages(chat.messages);
            setFailed(chat.messages[chat.messages.length - 1]?.role === 'user');
        };
        window.addEventListener('pageshow', reload);
        return () => window.removeEventListener('pageshow', reload);
    }, []);

    // Full screen covers the page, so Tab and a screen reader must not reach what is behind it.
    // The panel sits inside its island, so this walks up to the body and takes each level's siblings.
    useEffect(() => {
        if (!full) {
            return undefined;
        }
        const behind = [];
        for (let node = panelRef.current; node !== document.body; node = node.parentElement) {
            behind.push(
                ...[...node.parentElement.children].filter(
                    (element) => element !== node && !element.hasAttribute('inert'),
                ),
            );
        }
        behind.forEach((element) => element.setAttribute('inert', ''));
        return () => behind.forEach((element) => element.removeAttribute('inert'));
    }, [full]);

    // A new answer scrolls to its first line, so the reader starts at the text, not the charts.
    useEffect(() => {
        const last = messages[messages.length - 1];
        if (last?.role === 'assistant' && !failed) {
            answerRef.current?.scrollIntoView({ block: 'start' });
        } else {
            endRef.current?.scrollIntoView({ block: 'end' });
        }
    }, [messages, failed, open, steps]);

    // The text column in full screen: 52rem wide, centered.
    const column = full ? 'lg:px-[max(1rem,calc((100%-52rem)/2))]' : '';

    const close = () => {
        // Now, not at the next render: the button cannot take the focus while it is still inert.
        flushSync(() => {
            setOpen(false);
            setFull(false);
            // An answer types out once, not again each time the panel opens.
            setMessages((list) => list.map((message) => ({ ...message, fresh: false })));
        });
        buttonRef.current?.focus();
    };

    const send = (event) => {
        event.preventDefault();
        const text = inputRef.current.value.trim();
        if (text && !sending) {
            inputRef.current.value = '';
            ask(text);
        }
    };

    // A clicked question leaves the page, so the panel takes the focus and Escape keeps working.
    const askFromButton = (text, history) => {
        panelRef.current.focus();
        ask(text, history);
    };

    const ask = async (text, history = messages) => {
        if (sending) {
            return;
        }
        const next = [...history, { role: 'user', content: text }];
        setMessages(next);
        setFailed(false);
        setSteps([]);
        setSending(true);

        // AbortSignal.timeout is missing in Safari 15, which the browserslist still targets.
        // The limit covers a second try after a number did not match.
        const controller = new AbortController();
        request.current = controller;
        const timer = setTimeout(() => controller.abort(), 60000);
        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: next.map(({ role, content }) => ({ role, content })),
                }),
                signal: controller.signal,
            });
            if (!res.ok || !res.body) {
                throw new Error('chat failed');
            }
            // The reply is lines of JSON: `step` lines, then one line with the reply or an error.
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            let result = null;
            const handle = (line) => {
                if (!line.trim()) {
                    return;
                }
                const part = JSON.parse(line);
                if (part.step) {
                    setSteps((list) => [...list, part.step]);
                } else {
                    result = part;
                }
            };
            for (;;) {
                const { done, value } = await reader.read();
                buffer += decoder.decode(value, { stream: !done });
                const lines = buffer.split('\n');
                buffer = lines.pop();
                lines.forEach(handle);
                if (done) {
                    handle(buffer);
                    break;
                }
            }
            if (request.current !== controller) {
                return;
            }
            if (result?.error === 'busy') {
                setFailed('busy');
                return;
            }
            if (!result?.reply) {
                throw new Error('chat failed');
            }
            setMessages([
                ...next,
                {
                    role: 'assistant',
                    content: result.reply,
                    charts: result.charts ?? [],
                    followups: result.followups ?? [],
                    fresh: true,
                },
            ]);
        } catch {
            if (request.current === controller) {
                setFailed(true);
            }
        } finally {
            clearTimeout(timer);
            setSending(false);
            setSteps([]);
        }
    };

    return (
        <>
            {open && (
                <section
                    ref={panelRef}
                    tabIndex={-1}
                    aria-label={t('chatWithNutritionFellowship')}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            // Esc leaves full screen first, then closes the chat.
                            full ? setFull(false) : close();
                        }
                    }}
                    className={
                        (full
                            ? 'fixed inset-0 z-50 flex origin-center animate-chat flex-col bg-surface outline-none '
                            : 'fixed bottom-[calc(6rem+var(--nf-cookie-h,0px))] right-4 z-40 flex ' +
                              'h-[min(32rem,calc(100dvh-8rem-var(--nf-cookie-h,0px)))] ' +
                              'origin-bottom-right animate-chat outline-none ' +
                              'w-[min(26rem,calc(100vw-2rem))] flex-col border border-line-strong ' +
                              'bg-surface lg:right-8')
                    }
                >
                    <header
                        className={`flex items-center justify-between bg-green px-4 text-paper ${column}`}
                    >
                        <h2 className="py-3 font-serif text-body font-semibold">
                            {t('askNutritionFellowship')}
                        </h2>
                        <div className="flex">
                            <button
                                type="button"
                                onClick={() => setFull(!full)}
                                aria-label={full ? t('exitFullScreen') : t('fullScreen')}
                                aria-pressed={full}
                                className="grid h-11 w-11 place-items-center hover:bg-deep"
                            >
                                {full ? (
                                    <Minimize2 size={20} aria-hidden="true" />
                                ) : (
                                    <Maximize2 size={20} aria-hidden="true" />
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={close}
                                aria-label={t('closeChat')}
                                className="grid h-11 w-11 place-items-center hover:bg-deep"
                            >
                                <X size={20} aria-hidden="true" />
                            </button>
                        </div>
                    </header>

                    <div
                        role="log"
                        aria-live="polite"
                        className={`flex flex-1 flex-col gap-3 overflow-y-auto p-4 text-ui ${column}`}
                    >
                        <p className="max-w-[85%] animate-pop self-start border border-line bg-paper px-3 py-2 text-ink">
                            {greeting()}
                        </p>
                        {messages.length === 0 && (
                            <ul className="flex flex-col items-start gap-2">
                                {starters().map((question) => (
                                    <li key={question}>
                                        <button
                                            type="button"
                                            onClick={() => askFromButton(question)}
                                            aria-disabled={sending}
                                            className="border border-green px-3 py-2 text-left text-ui font-semibold text-green transition-colors hover:bg-green hover:text-paper"
                                        >
                                            {question}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {messages.map(({ role, content, charts: chartIds = [], fresh }, index) => {
                            const last = index === messages.length - 1;
                            return role === 'assistant' ? (
                                <Answer
                                    key={index}
                                    content={content}
                                    charts={chartIds}
                                    fresh={last && fresh}
                                    innerRef={last ? answerRef : null}
                                />
                            ) : (
                                <p
                                    key={index}
                                    ref={last ? answerRef : null}
                                    className="max-w-[90%] animate-pop self-end whitespace-pre-wrap bg-green px-3 py-2 text-paper"
                                >
                                    {content}
                                </p>
                            );
                        })}
                        {!sending && !failed && (
                            <Followups
                                questions={messages[messages.length - 1]?.followups ?? []}
                                onAsk={askFromButton}
                            />
                        )}
                        {sending && <Steps steps={steps.length ? steps : [t('thinking')]} />}
                        {failed && (
                            <div className="flex animate-pop flex-col items-start gap-2">
                                <p className="max-w-[85%] border border-line bg-paper px-3 py-2 text-ink">
                                    {failed === 'busy' ? busyText() : failure()}
                                </p>
                                <button
                                    type="button"
                                    onClick={() =>
                                        askFromButton(
                                            messages[messages.length - 1].content,
                                            messages.slice(0, -1),
                                        )
                                    }
                                    className="min-h-11 border border-green px-3 py-2 text-ui font-semibold text-green transition-colors hover:bg-green hover:text-paper"
                                >
                                    {t('tryAgain')}
                                </button>
                            </div>
                        )}
                        <div ref={endRef} />
                    </div>

                    {/* Full screen: the input is a boxed bar in the centered text column. */}
                    <form
                        onSubmit={send}
                        className={
                            full
                                ? 'mx-auto mb-4 flex w-[calc(100%-2rem)] max-w-[52rem] border border-line-strong'
                                : 'flex border-t border-line-strong'
                        }
                    >
                        <label htmlFor="chat-input" className="sr-only">
                            {t('yourQuestion')}
                        </label>
                        <input
                            id="chat-input"
                            ref={inputRef}
                            type="text"
                            maxLength={MAX_CHARS}
                            autoComplete="off"
                            placeholder={t('typeYourQuestion')}
                            className="h-12 min-w-0 flex-1 appearance-none rounded-none bg-surface px-3 text-body focus:outline-green focus:outline-offset-[-3px]"
                        />
                        <button
                            type="submit"
                            aria-disabled={sending}
                            aria-label={t('send')}
                            className="grid h-12 w-12 place-items-center bg-green text-paper hover:bg-deep aria-disabled:opacity-60"
                        >
                            <SendHorizontal size={20} aria-hidden="true" />
                        </button>
                    </form>
                </section>
            )}

            <button
                ref={buttonRef}
                type="button"
                onClick={() => (open ? close() : setOpen(true))}
                aria-expanded={open}
                aria-label={open ? t('closeChat') : t('openChat')}
                className={
                    'fixed bottom-[calc(1rem+var(--nf-cookie-h,0px))] right-4 z-40 grid h-14 w-14 place-items-center ' +
                    '[border-radius:9999px] bg-accent text-paper ' +
                    'shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition-transform ' +
                    'hover:scale-105 lg:right-8'
                }
            >
                <span key={open ? 'close' : 'open'} className="grid animate-swap">
                    {open ? (
                        <X size={26} aria-hidden="true" />
                    ) : (
                        <MessageCircle size={26} aria-hidden="true" />
                    )}
                </span>
            </button>
        </>
    );
}

export default Chatbot;
