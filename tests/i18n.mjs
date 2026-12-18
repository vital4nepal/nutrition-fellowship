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

test('calendar preference controls document language and live translations', async () => {
    let mode = 'bs';
    globalThis.document = { documentElement: {} };
    globalThis.localStorage = {
        getItem(key) { assert.equal(key, 'calendar-mode'); return mode; },
        setItem(key, value) { assert.equal(key, 'calendar-mode'); mode = value; },
    };
    const { setLanguage, t } = await import('../src/i18n/index.js');
    const { initiatives } = await import('../src/data/initiatives.js');
    assert.equal(document.documentElement.lang, 'ne');
    assert.equal(t('home'), 'गृहपृष्ठ');
    assert.equal(initiatives[0].page.goals[0], ne.findTheSourcesOfNutritionDataIn);
    setLanguage('ad');
    assert.equal(mode, 'ad');
    assert.equal(document.documentElement.lang, 'en');
    assert.equal(initiatives[0].page.goals[0], en.findTheSourcesOfNutritionDataIn);
    delete globalThis.localStorage;
    setLanguage('bs');
    assert.equal(document.documentElement.lang, 'ne');
    assert.equal(t('home'), ne.home);
    delete globalThis.document;
});
