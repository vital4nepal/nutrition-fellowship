// Cloudflare Pages Function: POST /api/chat. The browser never sees the API key.
// Set the secret GROQ_API_KEY in the Pages project (Settings, Variables and Secrets).
// Without the key this answers 503 and the chat shows its "not available" message.

import { KNOWLEDGE, chartIds } from '../_knowledge';

const MODEL = 'openai/gpt-oss-120b';
const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

const SYSTEM = [
    'You answer questions for visitors of nutfellowship.com, the site of the Nutrition Fellowship for Nepal.',
    'The Fellowship unites three generations of stakeholders in nutrition, from Nepal and around the world.',
    'The site has these parts: About Us, Initiatives, Events, Country Chapters, Resources, and a contact page at /contact.',
    'The contact email is info@nutfellowship.com.',
    'Use short, plain sentences. Answer only from the facts above and the FACTS block below.',
    "For a question on child anemia, women's anemia, stunting, wasting, underweight or the policies, give the numbers from the FACTS block. Name the survey year. For stages, give the share in each stage.",
    'For the highest or lowest group, copy the "Highest" and "Lowest" names from the chart line. Do not work them out.',
    'After each answer that uses the FACTS block, add a line "Source:" with the full URL of the source you used.',
    'Write plain text only. No markdown, no tables, no bold. Put each URL on its own line.',
    `To draw a chart, put one line [chart:ID] after your text. The IDs are: ${chartIds.join(', ')}.`,
    'Draw a chart when the answer gives a split by stage, year, province, age, zone, wealth, education or ethnic group. Use the chart of the indicator in the question. Draw at most two. Do not repeat all the numbers in text when a chart shows them.',
    'If the FACTS block does not answer the question, say so and point to /contact or the email.',
    'Never invent a date, a number, a name or a source.',
    'Report statistics as they are. Give no medical advice and no diet advice. For health questions about one child or person, say a qualified clinician must answer.',
    '',
    'FACTS',
    KNOWLEDGE,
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
                { role: 'system', content: SYSTEM },
                ...body.messages.map(({ role, content }) => ({ role, content })),
            ],
        }),
    });
    if (!upstream.ok) {
        return json({ error: 'upstream' }, 502);
    }

    const data = await upstream.json();
    const raw = data.choices?.[0]?.message?.content ?? '';
    // Take the [chart:ID] lines out of the text. Keep only ids the site knows, at most two.
    const charts = [];
    const reply = raw
        .replace(/\[chart:([a-z_]+)\]/g, (_, id) => {
            if (chartIds.includes(id) && !charts.includes(id) && charts.length < 2) {
                charts.push(id);
            }
            return '';
        })
        .trim();
    return reply ? json({ reply, charts }) : json({ error: 'upstream' }, 502);
}
