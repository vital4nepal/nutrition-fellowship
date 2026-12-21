import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pageEntry, pagePaths, withPageMeta } from '../functions/_pageMeta.js';
import { onRequest } from '../functions/_middleware.js';

const shell = readFileSync('index.html', 'utf8');
const tag = (html, pattern) => html.match(pattern)?.[1];

test('every page in the meta file gets its own title, description and canonical link', () => {
    for (const path of pagePaths()) {
        const entry = pageEntry(path);
        const html = withPageMeta(shell, path);
        const escaped = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        assert.equal(tag(html, /<title>([^<]*)<\/title>/), escaped(entry.title), path);
        assert.equal(tag(html, /<link rel="canonical" href="([^"]*)"/), `https://nutfellowship.com${path}`, path);
        assert.equal(tag(html, /<meta property="og:url" content="([^"]*)"/), `https://nutfellowship.com${path}`, path);
        assert.equal(tag(html, /<meta property="og:title" content="([^"]*)"/), escaped(entry.title), path);
        assert.equal(tag(html, /<meta name="twitter:description" content="([^"]*)"/), escaped(entry.description), path);
        assert.match(html, /<meta\s+name="description"\s+content="/);
        assert.ok(!html.includes('We unite three generations'), `${path} still carries the home description`);
    }
});

test('the meta file and the sitemap list the same pages, and no two pages share a title', () => {
    const sitemap = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>https:\/\/nutfellowship\.com([^<]*)<\/loc>/g)]
        .map((m) => m[1] || '/')
        .filter((p) => p !== '/');
    assert.deepEqual(pagePaths().sort(), sitemap.sort());
    const titles = pagePaths().map((p) => pageEntry(p).title);
    assert.equal(new Set(titles).size, titles.length);
});

test('the description the site sets on the way home is the one in index.html', () => {
    // site.js reads import.meta.env, which Node does not have, so the text is read from the file.
    const [, home] = readFileSync('src/data/site.js', 'utf8').match(/homeDescription =\s*'([^']*)'/);
    assert.equal(tag(shell, /<meta\s+name="description"\s+content="([^"]*)"/), home);
});

test('a trailing slash shares the entry, and an unknown path keeps the home tags', () => {
    assert.equal(withPageMeta(shell, '/contact/'), withPageMeta(shell, '/contact'));
    assert.equal(withPageMeta(shell, '/not-a-page'), shell);
    assert.equal(tag(withPageMeta(shell, '/contact/'), /<link rel="canonical" href="([^"]*)"/), 'https://nutfellowship.com/contact');
});

test('quotes and ampersands in a description stay inside the attribute', () => {
    const html = withPageMeta(shell, '/x', { title: 'A & "B" $1', description: 'C "D" <e> $&' });
    assert.equal(tag(html, /<title>([^<]*)<\/title>/), 'A &amp; &quot;B&quot; $1');
    assert.equal(tag(html, /<meta property="og:description" content="([^"]*)"/), 'C &quot;D&quot; &lt;e&gt; $&amp;');
});

test('the middleware serves the shell with the page tags, and passes other requests on', async () => {
    const env = { ASSETS: { fetch: async (request) => {
        assert.equal(new URL(request.url).pathname, '/');
        return new Response(shell, { headers: { 'content-type': 'text/html', 'x-frame-options': 'DENY' } });
    } } };
    const next = async () => new Response('next');
    const get = (path, method = 'GET') => onRequest({ request: new Request(`https://nutfellowship.com${path}`, { method }), env, next });

    const page = await get('/privacy/');
    assert.equal(page.status, 200);
    assert.equal(page.headers.get('x-frame-options'), 'DENY');
    assert.match(await page.text(), /<title>Privacy Policy \| Nutrition Fellowship<\/title>/);
    assert.equal(await (await get('/api/chat')).text(), 'next');
    assert.equal(await (await get('/privacy', 'POST')).text(), 'next');
    assert.equal(await (await get('/events/unknown')).text(), 'next');
    assert.equal(await (await get('/privacy', 'HEAD')).text(), '');
});

test('the middleware asks for the whole shell without the visitor headers, and never rewrites a part or a 304', async () => {
    const sent = [];
    const answer = (status) => ({ ASSETS: { fetch: async (request) => {
        sent.push(request.headers.get('range') ?? request.headers.get('if-none-match'));
        return new Response(status === 304 ? null : shell.slice(0, 40), { status });
    } } });
    const next = async () => new Response('next');
    for (const status of [206, 304]) {
        const request = new Request('https://nutfellowship.com/privacy', {
            headers: { range: 'bytes=0-9', 'if-none-match': '"x"' },
        });
        const response = await onRequest({ request, env: answer(status), next });
        assert.equal(await response.text(), 'next', `status ${status}`);
    }
    assert.deepEqual(sent, [null, null]);
});
