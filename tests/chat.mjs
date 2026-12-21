import test from 'node:test';
import assert from 'node:assert/strict';
import { knowledgeFor } from '../functions/_knowledge.js';
import { onRequestPost } from '../functions/api/chat.js';

const user = (content) => ({ role: 'user', content });
const assistant = (content) => ({ role: 'assistant', content });

/** Posts the messages. `sent` is what the model received after the system prompt, `calls` how often. */
async function ask(t, messages, modelSays = 'Hello.') {
    let sent = null;
    let calls = 0;
    t.mock.method(globalThis, 'fetch', async (_url, { body }) => {
        sent = JSON.parse(body).messages.slice(1);
        calls += 1;
        return Response.json({ choices: [{ message: { content: modelSays } }] });
    });
    const request = new Request('https://example.org/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages }),
    });
    const response = await onRequestPost({ request, env: { GROQ_API_KEY: 'test' } });
    const lines = (await response.text()).trim().split('\n').map((line) => JSON.parse(line));
    return { status: response.status, last: lines[lines.length - 1], sent, calls };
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

test('a label and its value never read as a range, and a real range still does', async (t) => {
    const { last } = await ask(t, [user('Stunting by province?')], 'Province 1 \u2013 20.0%\n\u2013 Under 6\u201323 months');
    assert.equal(last.reply, 'Province 1 - 20.0%\n- Under 6 to 23 months');
});

test('a correct number without its .0 passes on the first try', async (t) => {
    const { last, calls } = await ask(t, [user('Stunting by province?')], 'Province 1 is at 20%.');
    assert.equal(last.reply, 'Province 1 is at 20%.');
    assert.equal(calls, 1);
});

test('an answer with a made-up number is never cut down to its source line', async (t) => {
    const { last, calls } = await ask(t, [user('Stunting?')], 'Stunting fell by 987.6 points.\nSource:\nhttps://example.org/a.pdf');
    assert.equal(calls, 2);
    assert.match(last.reply, /^I could not check my answer/);
});

test('questions on the dashboard, N4G and imports load the dashboard facts', () => {
    for (const question of [
        'What are the Nutrition for Growth commitments of Nepal?',
        'How do I upload my Excel file?',
        'What is the exclusive breastfeeding rate in Nepal?',
        'What are the World Health Assembly targets for 2030?',
    ]) {
        assert.match(knowledgeFor(question).facts, /THE NUTRITION DASHBOARD/, question);
    }
    assert.doesNotMatch(knowledgeFor('Which policies address child anemia?').facts, /THE NUTRITION DASHBOARD/);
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
