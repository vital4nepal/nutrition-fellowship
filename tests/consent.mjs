import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { applyConsent, readConsent, saveConsent } from '../src/data/consent.js';

const DAY = 24 * 60 * 60 * 1000;

function fakeStorage() {
    const data = new Map();
    globalThis.localStorage = {
        getItem: (key) => data.get(key) ?? null,
        setItem: (key, value) => data.set(key, value),
    };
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
    };
    assert.equal(readConsent(), null);
    assert.doesNotThrow(() => saveConsent('granted'));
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

test('index.html loads no Google script itself, so nothing runs before consent', () => {
    const html = readFileSync('index.html', 'utf8');
    assert.ok(!html.includes('googletagmanager.com'));
    const ga = readFileSync('public/ga.js', 'utf8');
    assert.ok(!/^\s*gtag\('config'/m.test(ga.split('enable:')[0]), 'config must sit inside enable()');
});
