// Cloudflare Pages Function: POST /api/chat. Needs the secret GROQ_API_KEY, else it answers 503.

import { NDHS_URL } from '../../src/data/ndhs.js';
import { followupsFor, knowledgeFor } from '../_knowledge.js';

const MODEL = 'openai/gpt-oss-120b';
const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

const RULES = [
    'You answer questions for visitors of nutfellowship.com, the site of the Nutrition Fellowship for Nepal.',
    'The Fellowship unites three generations of stakeholders in nutrition, from Nepal and around the world.',
    'The site has these parts: About Us, Initiatives, Events, Country Chapters, Resources, the Nutrition Dashboard at /nutrition-dashboard, and a contact page at /contact.',
    'The contact email is info@nutfellowship.com.',
    'Use short, plain sentences. Answer only from the facts above and the FACTS block below.',
    "For a question on child anemia, women's anemia, stunting, wasting, underweight or the policies, give the numbers from the FACTS block. Name the survey year. For stages, give the share in each stage.",
    'When the question asks for the highest or lowest group, take the name after "Highest" or "Lowest" in the chart line. Do not work it out. In other answers, leave those two labels out.',
    'When an answer uses the FACTS block, end the whole reply with one line "Source:" and the full URL of the source you used. Do not repeat that line for each part.',
    'For a question on the dashboard, answer from the DASHBOARD block and say its figures come from the dashboard data. Never mix them with NDHS numbers. Give the link https://nutfellowship.com/nutrition-dashboard as the source.',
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

/**
 * The end of the conversation, sized for the model, or null for a bad request. The visitor's words
 * must fit the limit. An earlier answer can be longer, so it is cut and never blocks the chat.
 */
function recent(messages) {
    if (!Array.isArray(messages) || messages[messages.length - 1]?.role !== 'user') {
        return null;
    }
    const last = messages.slice(-MAX_MESSAGES);
    const valid = last.every(
        (m) =>
            (m?.role === 'user' || m?.role === 'assistant') &&
            typeof m.content === 'string' &&
            m.content.trim().length > 0 &&
            (m.role === 'assistant' || m.content.length <= MAX_CHARS),
    );
    return valid ? last.map((m) => ({ ...m, content: m.content.slice(0, MAX_CHARS) })) : null;
}

/** One call to the model. Returns null when the call fails. */
const BUSY = Symbol('busy');

async function askModel(env, system, messages) {
    const upstream = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${env.GROQ_API_KEY}`,
            'content-type': 'application/json',
        },
        body: JSON.stringify({
            model: MODEL,
            // The token limit covers the thinking and the answer.
            reasoning_effort: 'low',
            max_completion_tokens: 1200,
            messages: [
                { role: 'system', content: system },
                ...messages.map(({ role, content }) => ({ role, content })),
            ],
        }),
    });
    if (!upstream.ok) {
        // 429 means the shared free limit of the Groq key is used up for this minute.
        return upstream.status === 429 ? BUSY : null;
    }
    const data = await upstream.json();
    return data.choices?.[0]?.message?.content ?? null;
}

/** Pulls out the [chart:ID] lines (known ids, at most three) and tidies the text. */
function clean(raw, ids) {
    const charts = [];
    const reply = raw
        // The model sometimes writes [chart: ID] with a space.
        .replace(/\[chart:\s*([a-z_]+)\s*\]/g, (_, id) => {
            if (ids.includes(id) && !charts.includes(id) && charts.length < 3) {
                charts.push(id);
            }
            return '';
        })
        // The site text has no Unicode dashes. A dash with spaces separates a label from its value.
        .replace(/(\d)[‐-―](\d)/g, '$1 to $2')
        .replace(/[‐-―]/g, '-')
        // The panel shows plain text, so strip markdown.
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/^#{1,6}\s+/gm, '')
        // A bullet gets one plain space, also after a thin or no-break space.
        .replace(/^-[^\S\n]*(?=\S)/gm, '- ')
        // Removing the chart lines leaves blank lines. Keep one.
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    return { reply, charts };
}

/** The numbers in a text, without thousands commas: "2,344" becomes "2344". */
const numbersIn = (text) => text.replace(/(\d),(?=\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) ?? [];

/** The numbers of a reply that are not in the allowed text. */
function unverified(reply, allowedText) {
    // Compared as numbers, so "31%" matches the 31.0% in the facts.
    const allowed = new Set(numbersIn(allowedText).map(Number));
    return [...new Set(numbersIn(reply))].filter((n) => !allowed.has(Number(n)));
}

/** The reply without the lines that hold an unverified number. */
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
    const messages = recent(body?.messages);
    if (!messages) {
        return json({ error: 'bad_request' }, 400);
    }

    // The answer is lines of JSON: `step` lines, then one line with the reply and charts, or an error.
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
        async start(controller) {
            const send = (line) => controller.enqueue(encoder.encode(`${JSON.stringify(line)}\n`));
            try {
                send({ step: 'Finding the facts for your question' });
                // Topics come from the whole conversation, so "and by province?" keeps the topic.
                const { facts, ids } = knowledgeFor(messages.map((m) => m.content).join('\n'));
                const system = `${RULES}\n${facts}`;
                // A number is allowed only if it is in the facts, the visitor's words or the rules.
                const allowedText = `${system}\n${messages.map((m) => m.content).join('\n')}`;

                send({ step: 'Writing the answer' });
                let raw = await askModel(env, system, messages);
                if (!raw || raw === BUSY) {
                    send({ error: raw === BUSY ? 'busy' : 'upstream' });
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
                    if (again && again !== BUSY) {
                        ({ reply, charts } = clean(again, ids));
                        bad = unverified(reply, allowedText);
                    }
                    if (bad.length) {
                        // Still wrong: keep only the lines with no unverified number.
                        const kept = dropLines(reply, bad);
                        // A source line alone is not an answer.
                        const answer = kept.replace(/^Source:.*$/gim, '').replace(/https?:\/\/\S+/g, '');
                        reply = answer.trim() ? kept : UNCHECKED;
                    }
                }
                const asked = messages.filter((m) => m.role === 'user').map((m) => m.content);
                const followups = followupsFor(asked[asked.length - 1] ?? '', asked);
                send(reply ? { reply, charts, followups } : { error: 'upstream' });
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
