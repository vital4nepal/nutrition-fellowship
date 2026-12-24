import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cmsClosed } from '../src/server/cmsClosed.js';
import { orders, seedRows, shapeAll, shapeEntry } from '../src/server/shape.js';

const seed = JSON.parse(readFileSync('seed/seed.json', 'utf8'));
const load = (collection) => shapeAll(collection, seedRows(seed, collection));

test('every collection of the site is in the seed and has a shape', async () => {
    assert.deepEqual(seed.collections.map(({ slug }) => slug).sort(), Object.keys(orders).sort());
    for (const collection of Object.keys(orders)) {
        const entries = await load(collection);
        assert.ok(entries.length, collection);
        const ids = entries.map(({ id, name }) => id ?? name);
        assert.equal(new Set(ids).size, ids.length, `${collection} has two entries with one address`);
    }
});

test('every photo, clip and document of the seed is a file of the site', () => {
    const files = new Set(
        [...JSON.stringify(seed.content).matchAll(/\/[^"\s,]+(?: [^"\s,]+)*\.(?:webp|png|jpg|jpeg|pdf|mp4|webm|pptx|docx|xlsx)/g)]
            .map(([file]) => file)
            .filter((file) => !file.startsWith('//')),
    );
    assert.ok(files.size > 100);
    for (const file of files) {
        assert.ok(existsSync(`public${decodeURI(file)}`), file);
    }
});

test('nobody can open or set up the CMS on workers.dev, and the site and its photos stay open', () => {
    const preview = 'https://nutrition-fellowship.someone.workers.dev';
    for (const path of ['/_emdash', '/_emdash/admin/setup', '/_emdash/api/setup/status', '/%5Femdash/admin', '//_emdash/admin', '/_emdash/%'])
        assert.equal(cmsClosed(preview + path), true, path);
    for (const path of ['/', '/calendar', '/_image?href=/_emdash/x', '/_emdash/api/media/file/a.webp'])
        assert.equal(cmsClosed(preview + path), false, path);
    assert.equal(cmsClosed('https://nutfellowship.com/_emdash/admin'), false);
});

test('events run from the newest to the oldest, and the calendar from the first to the last', async () => {
    const events = (await load('events')).map(({ date }) => date);
    assert.deepEqual(events, [...events].sort().reverse());
    const calendar = (await load('calendar')).map(({ start }) => start);
    assert.deepEqual(calendar, [...calendar].sort());
});

test('a half-translated entry keeps its English text, and carries only what differs', async () => {
    const en = { slug: 'meet', title: 'Meet', summary: 'A meeting', event_date: '2025-01-17', points: [{ text: 'One' }] };
    const entry = await shapeEntry('events', en, { title: 'भेट', summary: '', points: [] });
    assert.deepEqual(entry.ne, { title: 'भेट' });
    assert.equal((await shapeEntry('events', en, undefined)).ne, undefined);
    assert.equal((await shapeEntry('events', en, { title: 'Meet' })).ne, undefined);
});

test('an uploaded photo gets its address and sizes, and a missing photo leaves no broken image', async () => {
    const upload = { provider: 'local', id: '1', alt: 'A camp', width: 2000, height: 1000, meta: { storageKey: 'abc.webp' } };
    const row = { slug: 'x', title: 'X', event_date: '2025-01-01', card_image: upload, photos: [{ image: upload }, { image: null }] };
    const asked = [];
    const entry = await shapeEntry('events', row, undefined, async (image, src) => {
        asked.push(src);
        return `${src}?w=480 480w`;
    });
    assert.equal(entry.img, '/_emdash/api/media/file/abc.webp');
    assert.equal(entry.imgSrcSet, '/_emdash/api/media/file/abc.webp?w=480 480w');
    assert.equal(entry.photos.length, 1);
    assert.equal(entry.photos[0].alt, 'A camp');
    assert.equal(asked.length, 2);
    // A photo that ships with the site brings its own sizes, so nothing asks for new ones.
    const shipped = { src: '/a.webp', meta: { srcset: '/a-640.webp 640w' } };
    const old = await shapeEntry('events', { ...row, card_image: shipped, photos: [] }, undefined, () => assert.fail());
    assert.equal(old.imgSrcSet, '/a-640.webp 640w');
});
