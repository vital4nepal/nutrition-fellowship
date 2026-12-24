import test from 'node:test';
import assert from 'node:assert/strict';
import en from '../src/i18n/en.js';
import ne from '../src/i18n/ne.js';

test('every English message has Nepali text and the same placeholders', () => {
    assert.deepEqual(Object.keys(ne).sort(), Object.keys(en).sort());
    const fields = text => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(en)) {
        assert.match(ne[key], /[\u0900-\u097F]/, key);
        assert.deepEqual(fields(ne[key]), fields(en[key]), key);
    }
});

test('the server language and the switch control the page language, the cookie and live translations', async () => {
    let mode;
    // The server sent this page in Nepali.
    globalThis.document = { documentElement: { lang: 'ne' }, cookie: '' };
    let pageShow;
    globalThis.window = { addEventListener: (type, run) => { assert.equal(type, 'pageshow'); pageShow = run; } };
    globalThis.localStorage = {
        getItem(key) { assert.equal(key, 'calendar-mode'); return mode; },
        setItem(key, value) { assert.equal(key, 'calendar-mode'); mode = value; },
    };
    const { localize, setLanguage, t } = await import('../src/i18n/index.js');
    const { initiatives } = await import('../src/data/initiatives.js');
    const entry = { title: 'Meet', place: 'Kathmandu', ne: { title: 'भेट' } };
    assert.equal(t('home'), 'गृहपृष्ठ');
    assert.equal(initiatives[0].page.goals[0], ne.findTheSourcesOfNutritionDataIn);
    assert.equal(localize(entry).title, 'भेट');
    assert.equal(localize(entry).place, 'Kathmandu');
    setLanguage('ad');
    assert.equal(mode, 'ad');
    assert.match(document.cookie, /^calendar-mode=ad;/);
    assert.equal(document.documentElement.lang, 'en');
    assert.equal(initiatives[0].page.goals[0], en.findTheSourcesOfNutritionDataIn);
    assert.equal(localize(entry).title, 'Meet');

    delete globalThis.localStorage;
    setLanguage('bs');
    assert.equal(document.documentElement.lang, 'ne');
    assert.equal(t('home'), ne.home);

    // The visitor chose English on another page, then pressed Back.
    document.cookie = 'calendar-mode=ad';
    pageShow({ persisted: false });
    assert.equal(t('home'), ne.home);
    pageShow({ persisted: true });
    assert.equal(t('home'), en.home);
    delete globalThis.document;
    delete globalThis.window;
});
