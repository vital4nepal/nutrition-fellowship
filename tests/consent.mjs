import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyConsent, readConsent, saveConsent, watchConsent } from '../src/data/consent.js';

const DAY = 24 * 60 * 60 * 1000;

function fakeStorage() {
    const data = new Map();
    globalThis.localStorage = {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => data.set(key, value),
        removeItem: (key) => data.delete(key),
    };
    // A successful save clears the in-memory choice that an earlier test may have left.
    saveConsent('denied');
    data.clear();
}

test('no stored choice means the banner must ask', () => {
    fakeStorage();
    assert.equal(readConsent(), null);
});

test('a stored choice is read back, and expires after one year', () => {
    fakeStorage();
    const start = Date.UTC(2027, 0, 1);
    saveConsent('granted', start);
    assert.equal(readConsent(start + 364 * DAY), 'granted');
    assert.equal(readConsent(start + 366 * DAY), null);
    saveConsent('denied', start);
    assert.equal(readConsent(start + DAY), 'denied');
});

test('a damaged or unknown stored value counts as no choice', () => {
    fakeStorage();
    localStorage.setItem('nf-analytics-consent', 'not json');
    assert.equal(readConsent(), null);
    localStorage.setItem('nf-analytics-consent', JSON.stringify({ value: 'maybe', at: Date.now() }));
    assert.equal(readConsent(), null);
});

test('blocked storage never throws', () => {
    globalThis.localStorage = {
        getItem() { throw new Error('blocked'); },
        setItem() { throw new Error('blocked'); },
        removeItem() { throw new Error('blocked'); },
    };
    assert.doesNotThrow(() => saveConsent('denied'));
    assert.equal(readConsent(), 'denied');
});

test('a stamp in the future or a missing stamp never counts as consent', () => {
    fakeStorage();
    const now = Date.UTC(2027, 0, 1);
    localStorage.setItem('nf-analytics-consent', JSON.stringify({ value: 'granted', at: now + DAY }));
    assert.equal(readConsent(now), null);
    localStorage.setItem('nf-analytics-consent', JSON.stringify({ value: 'granted' }));
    assert.equal(readConsent(now), null);
    localStorage.setItem('nf-analytics-consent', JSON.stringify({ value: 'granted', at: 'yesterday' }));
    assert.equal(readConsent(now), null);
});

test('a refused write cannot leave an old "granted" to come back on reload', () => {
    const data = new Map();
    const stored = JSON.stringify({ value: 'granted', at: Date.now() });
    data.set('nf-analytics-consent', stored);
    globalThis.localStorage = {
        getItem: (key) => data.get(key) ?? null,
        setItem() { throw new Error('quota'); },
        removeItem: (key) => data.delete(key),
    };
    assert.equal(readConsent(), 'granted');
    saveConsent('denied');
    assert.equal(readConsent(), 'denied');
    assert.equal(data.has('nf-analytics-consent'), false);
    fakeStorage();
    saveConsent('granted');
    assert.equal(readConsent(), 'granted');
});

test('a change made in another tab reaches this tab', () => {
    fakeStorage();
    const listeners = {};
    const add = (target) => (name, fn) => { listeners[`${target}:${name}`] = fn; };
    const remove = (target) => (name) => { delete listeners[`${target}:${name}`]; };
    globalThis.window = { addEventListener: add('window'), removeEventListener: remove('window') };
    globalThis.document = { addEventListener: add('document'), removeEventListener: remove('document') };
    const seen = [];
    const stop = watchConsent((value) => seen.push(value));
    saveConsent('granted');
    listeners['window:storage']();
    saveConsent('denied');
    listeners['window:storage']();
    listeners['document:visibilitychange']();
    assert.deepEqual(seen, ['granted', 'denied', 'denied']);
    stop();
    assert.deepEqual(Object.keys(listeners), []);
    delete globalThis.window;
    delete globalThis.document;
});

test('only a granted choice starts analytics, and anything else stops it', () => {
    const calls = [];
    globalThis.window = { nfAnalytics: { enable: () => calls.push('enable'), disable: () => calls.push('disable') } };
    applyConsent('granted');
    applyConsent('denied');
    applyConsent(null);
    assert.deepEqual(calls, ['enable', 'disable', 'disable']);
    delete globalThis.window;
    assert.doesNotThrow(() => applyConsent('granted'));
});

test('the page layout loads no Google script itself, so nothing runs before consent', () => {
    const html = readFileSync('src/layouts/Layout.astro', 'utf8');
    assert.ok(html.includes('/ga.js'));
    assert.ok(!html.includes('googletagmanager.com'));
    const ga = readFileSync('public/ga.js', 'utf8');
    assert.ok(!/^\s*gtag\('config'/m.test(ga.split('enable:')[0]), 'config must sit inside enable()');
});
