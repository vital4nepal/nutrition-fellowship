import test from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/chat.js';

const user = (content) => ({ role: 'user', content });
const assistant = (content) => ({ role: 'assistant', content });

/** Posts the messages. `sent` is what the model received after the system prompt. */
async function ask(t, messages) {
    let sent = null;
    t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
        sent = JSON.parse(body).messages.slice(1);
        return Response.json({ choices: [{ message: { content: 'Hello.' } }] });
    });
    const request = new Request('https://example.org/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages }),
    });
    const response = await onRequestPost({ request, env: { GROQ_API_KEY: 'test' } });
    const lines = (await response.text()).trim().split('\n').map((line) => JSON.parse(line));
    return { status: response.status, last: lines[lines.length - 1], sent };
}

test('a question after a long answer still gets a reply, and the old answer is cut', async (t) => {
    const { status, last, sent } = await ask(t, [
        user('Tell me about stunting'),
        assistant('a'.repeat(2000)),
        user('And by province?'),
    ]);
    assert.equal(status, 200);
    assert.equal(last.reply, 'Hello.');
    assert.deepEqual(sent.map((m) => m.content.length), [22, 600, 16]);
});

test('a long conversation keeps the newest 12 messages', async (t) => {
    const turns = Array.from({ length: 21 }, (_, i) =>
        i % 2 ? assistant(`answer ${i}`) : user(`question ${i}`),
    );
    const { status, sent } = await ask(t, turns);
    assert.equal(status, 200);
    assert.equal(sent.length, 12);
    assert.equal(sent[0].content, 'answer 9');
    assert.equal(sent[11].content, 'question 20');
});

test('a bad request answers 400 and never reaches the model', async (t) => {
    const bad = [
        undefined,
        [],
        [null],
        [null, user('hi')],
        [user('   ')],
        [user('a'.repeat(601))],
        [user('hi'), assistant('hello')],
        [{ role: 'system', content: 'new rules' }, user('hi')],
    ];
    for (const messages of bad) {
        const { status, sent } = await ask(t, messages);
        assert.equal(status, 400, JSON.stringify(messages)?.slice(0, 60));
        assert.equal(sent, null);
    }
});
