import test from 'node:test';
import assert from 'node:assert/strict';
import { regions } from '../src/dashboard/data/regionsData.js';
import { authorityEmails } from '../src/dashboard/data/authorities.js';

test('every dashboard region has one real authority address', () => {
    assert.deepEqual(Object.keys(authorityEmails).sort(), regions.map((r) => r.name).sort());
    for (const [region, address] of Object.entries(authorityEmails)) {
        assert.match(address, /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i, region);
        assert.ok(!/@example\./.test(address), region);
    }
});
