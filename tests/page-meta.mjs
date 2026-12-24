import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import pageMeta from '../src/data/pageMeta.js';

test('every fixed page has its own title and description', () => {
    const entries = Object.entries(pageMeta);
    assert.equal(new Set(entries.map(([, { title }]) => title)).size, entries.length);
    for (const [path, { title, description }] of entries) {
        assert.match(title, / \| Nutrition Fellowship$/, path);
        assert.ok(description.length > 20, path);
    }
});

test('the meta file names only pages that exist, and each dashboard page has an entry', () => {
    const soon = readFileSync('src/pages/[soon].astro', 'utf8');
    for (const path of Object.keys(pageMeta)) {
        const [, first, rest] = path.match(/^\/([^/]+)(?:\/(.+))?$/);
        const found = rest
            ? existsSync(`src/pages/${first}/[id].astro`) || existsSync(`src/pages/${first}/[...path].astro`)
            : existsSync(`src/pages/${first}.astro`) || existsSync(`src/pages/${first}`) || soon.includes(`    ${first}: '`);
        assert.ok(found, path);
    }
    // An address with no entry answers 404, so a dashboard route without one would not open.
    const routes = [...readFileSync('src/dashboard/index.jsx', 'utf8').matchAll(/<Route\s+path="([a-z0-9-]+)"/g)];
    assert.ok(routes.length >= 8);
    for (const [, route] of routes) {
        assert.ok(pageMeta[`/nutrition-dashboard/${route}`], route);
    }
});

test('every page with a fixed address and no sign-in is in the meta file', () => {
    const fixed = readdirSync('src/pages', { recursive: true })
        .filter((file) => file.endsWith('.astro') && !file.includes('['))
        .map((file) => `/${file.replace(/\.astro$/, '').replace(/(^|\/)index$/, '')}`)
        .filter((path) => !['/', '/404', '/500','/calendar/submit', '/admin/calendar'].includes(path));
    for (const path of fixed) {
        assert.ok(pageMeta[path], path);
    }
});
