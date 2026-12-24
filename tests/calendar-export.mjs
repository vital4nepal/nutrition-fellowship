import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calendarFile, googleEvent } from '../src/calendar/export.js';
import { feed } from '../src/server/feed.js';
import { seedRows, shapeAll } from '../src/server/shape.js';

const seed = JSON.parse(readFileSync('seed/seed.json', 'utf8'));

const event = {
    id: 'nutrition',
    title: 'पोषण & Health #1',
    location: 'Kathmandu, Nepal',
    organization: 'A + B',
    description: 'First line\nSecond line',
    url: 'https://example.org/register?a=1&b=2',
    start: '2027-03-18',
    end: '2027-03-18',
};

test('Google keeps event details and treats an all-day event as one day', () => {
    const url = new URL(googleEvent(event));
    assert.equal(url.origin, 'https://calendar.google.com');
    const p = url.searchParams;
    assert.equal(p.get('action'), 'TEMPLATE');
    assert.equal(p.get('dates'), '20270318/20270319');
    assert.equal(p.get('text'), event.title);
    assert.equal(p.get('location'), event.location);
    for (const value of [event.organization, event.description, event.url])
        assert.ok(p.get('details').includes(value));
});

test('single downloads include only the requested event and use the same dates as subscriptions', async () => {
    for (const [entry, dates] of [
        [{ ...event, end: '2027-03-20' }, '20270318/20270321'],
        [{ ...event, from: '01:00', to: '12:00' }, '20270317T191500Z/20270318T061500Z'],
    ]) {
        const single = calendarFile([entry], entry.title);
        assert.equal(single.match(/BEGIN:VEVENT/g).length, 1);
        assert.equal(new URL(googleEvent(entry)).searchParams.get('dates'), dates);
        const [start, end] = dates.split('/');
        const type = entry.from ? '' : ';VALUE=DATE';
        assert.ok(single.includes('DTSTART' + type + ':' + start + '\r\nDTEND' + type + ':' + end));
        const subscription = await feed([], [entry], true).text();
        assert.ok(subscription.includes(single.match(/BEGIN:VEVENT[\s\S]*END:VEVENT/)[0]));
    }
});

test('planning windows stay visible without blocking the entire week in iCalendar', async () => {
    const entry = (await shapeAll('calendar', seedRows(seed, 'calendar'))).find((e) => e.id === 'd4n-2027');
    const file = calendarFile([entry], entry.title);
    assert.match(file, /STATUS:TENTATIVE/);
    assert.match(file, /TRANSP:TRANSPARENT/);
    assert.ok(new URL(googleEvent(entry)).searchParams.get('text').includes(entry.timeframe));
});
