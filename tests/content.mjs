import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { cmsClosed } from '../src/server/cmsClosed.js';
import { feed } from '../src/server/feed.js';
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
    for (const path of ['/_emdash', '/_emdash/admin/setup', '/_emdash/api/setup/status', '/%5Femdash/admin', '//_emdash/admin', '/_emdash/%',
        // Astro decodes a path more than once before it picks the page.
        '/%255Femdash/admin', '/_%2565mdash/api/setup/status', '/%25255Femdash/admin', '/%5C_emdash/admin',
        '/_emdash/api/media/file/%2e%2e%252f..%252fsetup', '/_emdash/api/media/file/%252e%252e',`/%${'25'.repeat(12)}5Femdash/admin`])
        assert.equal(cmsClosed(preview + path), true, path);
    assert.equal(cmsClosed('https://nutrition-fellowship.someone.workers.dev./_emdash/admin'), true);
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
    // The page has one address, so a different Nepali slug is not in the entry.
    const entry = await shapeEntry('events', en, { slug: 'bhet', title: 'भेट', summary: '', points: [] });
    assert.deepEqual(entry.ne, { title: 'भेट' });
    assert.equal((await shapeEntry('events', en, undefined)).ne, undefined);
    assert.equal((await shapeEntry('events', en, { title: 'Meet' })).ne, undefined);
});

test('the English version decides the photos, files and links, and the Nepali version gives the words', async () => {
    const image = (src) => ({ src });
    const en = {
        slug: 'meet',
        title: 'Meet',
        photos: [{ image: image('/new.webp'), caption: 'New' }, { image: image('/old.webp'), caption: 'Old' }],
        documents: [{ title: 'Report', file_url: '/v2.pdf', kind: 'PDF' }],
        links: [{ label: 'Site', url: 'https://a.example' }],
    };
    const { ne } = await shapeEntry('events', en, {
        title: 'भेट',
        photos: [{ image: image('/old.webp'), caption: 'पुरानो' }, { image: image('/removed.webp'), caption: 'हटेको' }],
        documents: [{ title: 'प्रतिवेदन', file_url: '/v1.pdf', kind: 'PDF' }],
        links: [{ label: 'साइट', url: 'https://a.example' }],
    });
    assert.deepEqual(ne.photos.map(({ src, caption }) => [src, caption]), [['/new.webp', 'New'], ['/old.webp', 'पुरानो']]);
    assert.equal(ne.documents, undefined);
    assert.deepEqual(ne.links, [{ label: 'साइट', href: 'https://a.example' }]);
});

test('a calendar entry with impossible dates or one time does not break the calendar', async () => {
    const show = async (fields) => {
        const en = { slug: 'x', title: 'X', category: 'Conference', start_date: '2027-01-10', end_date: '2027-01-10', ...fields };
        const entries = await shapeAll('calendar', [{ en }, ...seedRows(seed, 'calendar')]);
        assert.match(await feed(entries, [], true).text(), /END:VCALENDAR/);
        return entries.find(({ id }) => id === 'x');
    };
    for (const [start_date, end_date] of [
        ['2027-13-15', '2027-13-15'],
        ['2027-02-31', '2027-03-02'],
        ['2027-01-10', '2027-01-09'],
        ['2099-01-01', '2099-01-01'],
        ['1900-01-01', '1900-01-01'],
    ])
        assert.equal(await show({ start_date, end_date }), undefined, start_date);
    for (const times of [{ start_time: '10:00' }, { end_time: '10:00' }, { start_time: '11:00', end_time: '10:00' }]) {
        const entry = await show(times);
        assert.deepEqual([entry.from, entry.to], [undefined, undefined]);
    }
    const timed = await show({ start_time: '10:00', end_time: '11:00' });
    assert.deepEqual([timed.from, timed.to], ['10:00', '11:00']);
});

test('a calendar row keeps its lane, link and marks, and unconfirmed dates stay out of the feed', async () => {
    const en = {
        slug: 'x', title: 'X', category: 'Conference', start_date: '2027-01-10', end_date: '2027-01-11', organization: 'O', location: 'L',
        website: 'https://a.example', featured: 1, dates_not_final: 1, date_text: 'January', status_text: 'Planned', description: 'D', short_title: 'S',
    };
    const [entry] = await shapeAll('calendar', [{ en }]);
    assert.deepEqual(entry, {
        id: 'x', title: 'X', short: 'S', category: 'conference', start: '2027-01-10', end: '2027-01-11', tentative: true, timeframe: 'January',
        status: 'Planned', organization: 'O', location: 'L', description: 'D', url: 'https://a.example', featured: true,
    });
    assert.doesNotMatch(await feed([entry], [], false).text(), /BEGIN:VEVENT/);
    const [final] = await shapeAll('calendar', [{ en: { ...en, dates_not_final: 0 } }]);
    assert.match(await feed([final], [], false).text(), /BEGIN:VEVENT/);
});

test('a slide with no photo and no video stays out of the slideshow', async () => {
    const slide = (kind, rest) => ({ en: { slug: kind, kind, caption: 'A', position: 1, ...rest } });
    const shown = await shapeAll('slides', [
        slide('Photo'),
        slide('Four photos', { photos: [] }),
        slide('Whole photo', { photo: { src: '/a.webp' } }),
        slide('Video', { video_mp4: '/a.mp4' }),
    ]);
    assert.deepEqual(shown.map(({ name }) => name), ['Whole photo', 'Video']);
});

test('a slide with an empty photo list or no video address shows its single photo', async () => {
    for (const kind of ['Four photos', 'Video']) {
        const slide = { slug: 'x', kind, caption: 'A', position: 1, photo: { src: '/a.webp' }, photos: [] };
        const [entry] = await shapeAll('slides', [{ en: slide }]);
        assert.deepEqual([entry.src, entry.collage, entry.clip], ['/a.webp', undefined, undefined], kind);
    }
});

test('an event or announcement with no real date stays out, and nothing of the seed does', async () => {
    for (const [collection, field] of [['events', 'event_date'], ['announcements', 'date']]) {
        const pairs = seedRows(seed, collection);
        const entry = (slug, date, ne) => ({ en: { slug, title: 'X', [field]: date }, ne: ne && { [field]: ne } });
        const shown = await shapeAll(collection, [
            entry('bad', '2025-13-40'),
            entry('none', null),
            entry('bad-ne', '2025-01-17', '2025-02-31'),
            entry('good', '2025-01-17'),
            ...pairs,
        ]);
        assert.deepEqual(shown.map(({ id }) => id).sort(), ['good', ...pairs.map(({ en }) => en.slug)].sort());
    }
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
