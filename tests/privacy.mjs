import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { privacySections } from '../src/data/privacy.js';

const policy = privacySections
    .flatMap(({ title, paragraphs = [], items = [] }) => [title, ...paragraphs, ...items])
    .join('\n');

function sources(dir) {
    return readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) return sources(path);
        return /\.(js|jsx|astro)$/.test(name) ? [path] : [];
    });
}
const code = [...sources('src'), 'public/ga.js']
    .filter((path) => !path.startsWith(join('src', 'data', 'privacy')))
    .map((path) => readFileSync(path, 'utf8'))
    .join('\n');

// Each service that receives visitor data, the text that shows the code uses it, and the name the policy must carry.
const services = [
    ['api.web3forms.com', 'Web3Forms'],
    ['api.groq.com', 'Groq'],
    ['tile.openstreetmap.org', 'OpenStreetMap'],
    ['mail.google.com', 'Gmail'],
    ['@clerk/react', 'Clerk'],
    ['googletagmanager.com', 'Google Analytics'],
];

test('the policy names every service the code sends visitor data to', () => {
    for (const [marker, name] of services) {
        if (code.includes(marker)) {
            assert.ok(policy.includes(name), `${marker} is in the code but the policy does not name ${name}`);
        }
    }
});

test('the code sends visitor data to no service that this test does not know', () => {
    const hosts = new Set(
        [...code.matchAll(/fetch\(\s*['"`]https?:\/\/([^/'"`]+)/g)].map((m) => m[1]),
    );
    const known = new Set(['api.web3forms.com', 'api.groq.com', 'api.clerk.com']);
    for (const host of hosts) {
        assert.ok(known.has(host), `New fetch target ${host}: add it to this test and to the privacy policy.`);
    }
});

test('the policy states every storage key and cookie the code uses', () => {
    assert.match(policy, /_ga/);
    assert.match(policy, /Cookie settings/);
    assert.ok(/localStorage\.setItem\(KEY/.test(code));
    assert.match(policy, /cookie calendar-mode/);
    assert.match(policy, /chat messages, until you close the tab/);
    // A new cookie or tab store needs a line in the policy, then a change here.
    const site = sources('src').filter((path) => readFileSync(path, 'utf8').includes('document.cookie = '));
    assert.deepEqual(site.sort(), [join('src', 'i18n', 'index.js'), join('src', 'layouts', 'Layout.astro')]);
    assert.equal(new Set(code.match(/sessionStorage\.setItem\([^,]+/g)).size, 1);
});

test('no placeholder address ships in the code', () => {
    assert.ok(!/@example\.(com|org|net)/.test(code), 'A placeholder email address is in the code.');
});

test('the policy carries no empty section and no duplicate text', () => {
    const texts = privacySections.flatMap(({ paragraphs = [], items = [] }) => [...paragraphs, ...items]);
    assert.equal(new Set(texts).size, texts.length);
    for (const { title, paragraphs = [], items = [] } of privacySections) {
        assert.ok(paragraphs.length + items.length > 0, title);
    }
});
