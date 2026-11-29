// Cloudflare Pages Function: POST /api/chat. The browser never sees the API key.
// Set the secret GROQ_API_KEY in the Pages project (Settings, Variables and Secrets).
// Without the key this answers 503 and the chat shows its "not available" message.

import { NDHS_URL } from '../../src/data/ndhs';
import { knowledgeFor } from '../_knowledge';

const MODEL = 'openai/gpt-oss-120b';
const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

const RULES = [
    'You answer questions for visitors of nutfellowship.com, the site of the Nutrition Fellowship for Nepal.',
    'The Fellowship unites three generations of stakeholders in nutrition, from Nepal and around the world.',
    'The site has these parts: About Us, Initiatives, Events, Country Chapters, Resources, and a contact page at /contact.',
    'The contact email is info@nutfellowship.com.',
    'Use short, plain sentences. Answer only from the facts above and the FACTS block below.',
    "For a question on child anemia, women's anemia, stunting, wasting, underweight or the policies, give the numbers from the FACTS block. Name the survey year. For stages, give the share in each stage.",
    'When the question asks for the highest or lowest group, take the name after "Highest" or "Lowest" in the chart line. Do not work it out. In other answers, leave those two labels out.',
    'When an answer uses the FACTS block, end the whole reply with one line "Source:" and the full URL of the source you used. Do not repeat that line for each part.',
    'Write plain text only. No markdown, no tables, no bold. Put each URL on its own line.',
    'For a general question on nutrition in Nepal, give the HEADLINES numbers and name the topics the visitor can ask about.',
    'To draw a chart, put one line [chart:ID] after your text. The IDs are the first word of each line under CHARTS. With no CHARTS list, draw no chart.',
    'Draw a chart when the answer gives a split by stage, year, province, age, zone, wealth, education or ethnic group. Use the chart of the indicator in the question. Draw at most three. Do not repeat all the numbers in text when a chart shows them.',
    'A question can have several parts, for example stages, trend and inequities. Draw one chart for each part, in the order asked: the stages chart, then the trend chart, then the province chart for inequities. Keep the text short: one or two sentences for each part, with the gap or the change, and let the charts carry the rest of the numbers.',
    'For a question that asks to analyze, compare, rank, or measure inequality, use the Gap, Ratio, Mean and Change figures in the FACTS block. Name the group, give the number, say what it means in one short sentence. Compare groups only inside one indicator. Never present the difference between two different indicators as a gap or as inequality. Never work out a figure that the FACTS block does not give. If the data cannot answer, say so.',
    'If the FACTS block does not answer the question, say so and point to /contact or the email.',
    'Never invent a date, a number, a name or a source.',
    'Report statistics as they are. Give no medical advice and no diet advice. For health questions about one child or person, say a qualified clinician must answer.',
    '',
    'FACTS',
].join('\n');

const json = (body, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    });

const valid = (messages) =>
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_MESSAGES &&
    messages[messages.length - 1].role === 'user' &&
    messages.every(
        (m) =>
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0 &&
            m.content.length <= MAX_CHARS,
    );

/** One call to the model. Returns the answer text, or null when the call fails. */
async function askModel(env, system, messages) {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY}`,
            'content-type': 'application/json',
        },
        body: JSON.stringify({
            model: MODEL,
            // The model thinks first. The token limit covers the thinking and the answer.
            reasoning_effort: 'low',
            max_completion_tokens: 1200,
            messages: [
                { role: 'system', content: system },
                ...messages.map(({ role, content }) => ({ role, content })),
            ],
        }),
    });
    if (!upstream.ok) {
        return null;
    }
    const data = await upstream.json();
    return data.choices?.[0]?.message?.content ?? null;
}

/** Take the [chart:ID] lines out of an answer, keep only known ids (at most three), and tidy the text. */
function clean(raw, ids) {
    const charts = [];
    const reply = raw
        .replace(/\[chart:([a-z_]+)\]/g, (_, id) => {
            if (ids.includes(id) && !charts.includes(id) && charts.length < 3) {
                charts.push(id);
            }
            return '';
        })
        // The model writes ranges and compounds with Unicode dashes. The site text has none.
        .replace(/(\d)\s*[‐-―]\s*(\d)/g, '$1 to $2')
        .replace(/[‐-―]/g, '-')
        // The panel shows plain text, so take out markdown bold and headings if the model adds them.
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/^#{1,6}\s+/gm, '')
        // A bullet gets one plain space, also when the model wrote a thin or no-break space.
        .replace(/^-[^\S\n]*(?=\S)/gm, '- ')
        // Removing the chart lines leaves blank lines. Keep at most one.
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return { reply, charts };
}

/** The numbers in a text, written the same way: "2,344" becomes "2344". */
const numbersIn = (text) => text.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) ?? [];

/** The numbers of a reply that do not appear in the text the model was given. */
function unverified(reply, allowedText) {
    const allowed = new Set(numbersIn(allowedText));
    return [...new Set(numbersIn(reply))].filter((n) => !allowed.has(n));
}

/** The reply without the lines that hold a number nobody verified. */
const dropLines = (reply, bad) =>
    reply
        .split('\n')
        .filter((line) => !numbersIn(line).some((n) => bad.includes(n)))
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();

const UNCHECKED =
    'I could not check my answer against the report, so I will not show it. ' +
    `Please read the source: ${NDHS_URL} or write to /contact.`;

export async function onRequestPost({ request, env }) {
    if (!env.GROQ_API_KEY) {
        return json({ error: 'not_configured' }, 503);
    }

    let body;
    try {
        body = await request.json();
    } catch {
        return json({ error: 'bad_request' }, 400);
    }
    if (!valid(body?.messages)) {
        return json({ error: 'bad_request' }, 400);
    }
    const { messages } = body;

    // The answer is sent as lines of JSON. Each `step` line is a real stage of the work,
    // and the last line holds the reply and the charts, or an error.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        async start(controller) {
            const send = (line) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
            try {
                send({ step: 'Finding the facts for your question' });
                // The topics come from the whole conversation, so "and by province?" keeps the topic.
                const { facts, ids } = knowledgeFor(messages.map((m) => m.content).join('\n'));
                const system = `${RULES}\n${facts}`;
                // The model may use a number only if it is in the facts, in the visitor's words
                // or in the rules.
                const allowedText = `${system}\n${messages.map((m) => m.content).join('\n')}`;

                send({ step: 'Writing the answer' });
                let raw = await askModel(env, system, messages);
                if (!raw) {
                    send({ error: 'upstream' });
                    return;
                }
                let { reply, charts } = clean(raw, ids);

                send({ step: 'Checking every number against the report' });
                let bad = unverified(reply, allowedText);
                if (bad.length) {
                    send({ step: 'Fixing a number that did not match' });
                    const again = await askModel(
                        env,
                        `${system}\nYour last answer used numbers that are not in the FACTS block: ${bad.join(', ')}. ` +
                            'Write the answer again. Every number must appear in the FACTS block.',
                        messages,
                    );
                    if (again) {
                        ({ reply, charts } = clean(again, ids));
                        bad = unverified(reply, allowedText);
                    }
                    if (bad.length) {
                        // Still wrong: show only the lines that hold no unverified number.
                        reply = dropLines(reply, bad) || UNCHECKED;
                    }
                }
                send(reply ? { reply, charts } : { error: 'upstream' });
            } catch {
                send({ error: 'upstream' });
            } finally {
                controller.close();
            }
        },
    });
    return new Response(stream, {
        headers: { 'Content-Type': 'application/x-ndjson', 'Cache-Control': 'no-store' },
    });
}
