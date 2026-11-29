import { Fragment, useEffect, useRef, useState } from 'react';
import { MessageCircle, Maximize2, Minimize2, SendHorizontal, X } from 'lucide-react';
import { email, emailHref } from '../data/site';
import { charts, NDHS_URL } from '../data/ndhs';
import { textLink } from './ui';

const STARTERS = [
    'What are the stages of child anemia in Nepal?',
    'Which children have the most anemia?',
    'Which policies address child anemia?',
    'How has child stunting changed since 1996?',
    'Where is child wasting highest?',
    'How common is anemia in women?',
];

/** A bar chart of one split. The longest bar is orange. Numbers are on the bars. */
function ChatChart({ id }) {
    const chart = charts[id];
    if (!chart) {
        return null;
    }
    const max = Math.max(...chart.rows.map((row) => row.value));
    return (
        <figure className="max-w-full animate-pop border border-line bg-surface p-3">
            <figcaption className="text-ui font-semibold text-ink">{chart.title}</figcaption>
            <ul className="mt-2 space-y-1.5">
                {chart.rows.map(({ label, value }) => (
                    <li key={label} className="grid grid-cols-[8.75rem_1fr] items-center gap-2">
                        <span className="text-meta text-muted">{label}</span>
                        <span className="flex items-center gap-2">
                            <span
                                aria-hidden="true"
                                style={{ width: `${(value / max) * 100}%` }}
                                className={`h-4 ${value === max ? 'bg-chart-neg-strong' : 'bg-green'}`}
                            />
                            <span className="text-meta font-semibold text-ink">{value}%</span>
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

const GREETING =
    'Hello. Ask me about the Fellowship, or about child growth and anemia in Nepal. ' +
    'I give no medical advice.';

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

const failure = (
    <>
        The chat is not available now. Please use the{' '}
        <a href="/contact" className={`underline ${textLink}`}>
            contact page
        </a>{' '}
        or email{' '}
        <a href={emailHref} className={`underline ${textLink}`}>
            {email}
        </a>
        .
    </>
);

/** The chat button and panel. The function in functions/api/chat.js holds the API key. */
function Chatbot() {
    const [open, setOpen] = useState(false);
    // Full screen: the panel covers the page and the text stays in a centered column.
    const [full, setFull] = useState(false);
    const [messages, setMessages] = useState([]);
    const [failed, setFailed] = useState(false);
    const [sending, setSending] = useState(false);
    const inputRef = useRef(null);
    const buttonRef = useRef(null);
    const endRef = useRef(null);
    const answerRef = useRef(null);

    useEffect(() => {
        if (open) {
            inputRef.current?.focus();
        }
    }, [open]);

    // A new answer scrolls to its first line, so the reader starts at the text, not the charts.
    useEffect(() => {
        const last = messages[messages.length - 1];
        if (last?.role === 'assistant' && !failed) {
            answerRef.current?.scrollIntoView({ block: 'start' });
        } else {
            endRef.current?.scrollIntoView({ block: 'end' });
        }
    }, [messages, failed, open]);

    // The text column in full screen: 52rem wide, centered.
    const column = full ? 'lg:px-[max(1rem,calc((100%-52rem)/2))]' : '';

    const close = () => {
        setOpen(false);
        setFull(false);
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

    const ask = async (text) => {
        if (sending) {
            return;
        }
        const next = [...messages, { role: 'user', content: text }];
        setMessages(next);
        setFailed(false);
        setSending(true);

        // AbortSignal.timeout is missing in Safari 15, which the browserslist still targets.
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 25000);
        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: next }),
                signal: controller.signal,
            });
            const result = res.ok ? await res.json() : null;
            if (!result?.reply) {
                throw new Error('chat failed');
            }
            setMessages([
                ...next,
                { role: 'assistant', content: result.reply, charts: result.charts ?? [] },
            ]);
        } catch {
            setFailed(true);
        } finally {
            clearTimeout(timer);
            setSending(false);
        }
    };

    return (
        <>
            {open && (
                <section
                    aria-label="Chat with Nutrition Fellowship"
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                            // Esc leaves full screen first, then closes the chat.
                            full ? setFull(false) : close();
                        }
                    }}
                    className={
                        (full
                            ? 'fixed inset-0 z-50 flex origin-center animate-chat flex-col bg-surface '
                            : 'fixed bottom-24 right-4 z-40 flex h-[min(32rem,calc(100dvh-8rem))] ' +
                              'origin-bottom-right animate-chat ' +
                              'w-[min(26rem,calc(100vw-2rem))] flex-col border border-line-strong ' +
                              'bg-surface lg:right-8')
                    }
                >
                    <header
                        className={`flex items-center justify-between bg-green px-4 text-paper ${column}`}
                    >
                        <h2 className="py-3 font-serif text-base font-semibold">
                            Ask Nutrition Fellowship
                        </h2>
                        <div className="flex">
                            <button
                                type="button"
                                onClick={() => setFull(!full)}
                                aria-label={full ? 'Exit full screen' : 'Full screen'}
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
                                aria-label="Close chat"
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
                            {GREETING}
                        </p>
                        {messages.length === 0 && (
                            <ul className="flex flex-col items-start gap-2">
                                {STARTERS.map((question) => (
                                    <li key={question}>
                                        <button
                                            type="button"
                                            onClick={() => ask(question)}
                                            aria-disabled={sending}
                                            className="border border-green px-3 py-2 text-left text-ui font-semibold text-green transition-colors hover:bg-green hover:text-paper"
                                        >
                                            {question}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        {messages.map(({ role, content, charts = [] }, index) => (
                            <Fragment key={index}>
                                <p
                                    ref={index === messages.length - 1 ? answerRef : null}
                                    className={
                                        'max-w-[90%] animate-pop whitespace-pre-wrap px-3 py-2 ' +
                                        (role === 'user'
                                            ? 'self-end bg-green text-paper'
                                            : 'self-start border border-line bg-paper text-ink')
                                    }
                                >
                                    {role === 'assistant' ? withLinks(content) : content}
                                </p>
                                {charts.map((id) => (
                                    <ChatChart key={id} id={id} />
                                ))}
                            </Fragment>
                        ))}
                        {sending && <p className="self-start text-muted">Thinking...</p>}
                        {failed && (
                            <p className="max-w-[85%] animate-pop self-start border border-line bg-paper px-3 py-2 text-ink">
                                {failure}
                            </p>
                        )}
                        <div ref={endRef} />
                    </div>

                    <form onSubmit={send} className={`flex border-t border-line-strong ${column}`}>
                        <label htmlFor="chat-input" className="sr-only">
                            Your question
                        </label>
                        <input
                            id="chat-input"
                            ref={inputRef}
                            type="text"
                            maxLength={MAX_CHARS}
                            autoComplete="off"
                            placeholder="Type your question"
                            className="h-12 min-w-0 flex-1 appearance-none rounded-none bg-surface px-3 text-body focus:outline-green focus:outline-offset-[-3px]"
                        />
                        <button
                            type="submit"
                            aria-disabled={sending}
                            aria-label="Send"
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
                aria-label={open ? 'Close chat' : 'Open chat'}
                className={
                    'fixed bottom-4 right-4 z-40 grid h-14 w-14 place-items-center ' +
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
