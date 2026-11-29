// Cloudflare Pages Function: POST /api/chat. The browser never sees the API key.
// Set the secret GROQ_API_KEY in the Pages project (Settings, Variables and Secrets).
// Without the key this answers 503 and the chat shows its "not available" message.

const MODEL = 'openai/gpt-oss-120b';
const MAX_MESSAGES = 12;
const MAX_CHARS = 600;

const SYSTEM = [
    'You answer questions for visitors of nutfellowship.com, the site of the Nutrition Fellowship for Nepal.',
    'The Fellowship unites three generations of stakeholders in nutrition, from Nepal and around the world.',
    'The site has these parts: About Us, Initiatives, Events, Country Chapters, Resources, and a contact page at /contact.',
    'The contact email is info@nutfellowship.com.',
    'Use short, plain sentences. Answer only from the facts above.',
    'If you do not know, say so and point to /contact or the email. Never invent a date, a number or a name.',
    'Give no medical advice and no diet advice. For health questions, say a qualified clinician must answer.',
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
            max_completion_tokens: 800,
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
    const reply = data.choices?.[0]?.message?.content?.trim();
    return reply ? json({ reply }) : json({ error: 'upstream' }, 502);
}
