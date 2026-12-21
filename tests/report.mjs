import test from 'node:test';
import assert from 'node:assert/strict';
import { buildReport, monthlyRows, trendRows } from '../src/dashboard/lib/reportGenerator.js';
import { childIndicators, inputMetrics, maternalIndicators } from '../src/dashboard/data/outputData.js';

const series = Object.fromEntries(
  [...childIndicators, ...maternalIndicators].map((name) => [name, [{ name: 'Oct', value: 1000 }, { name: 'Nov', value: 1234 }]]),
);

test('a fall is good for stunting, wasting and anemia, and a rise is good for breastfeeding', () => {
  const trends = trendRows().map(([indicator, , , change, trend]) => [indicator, Math.sign(parseFloat(change)), trend]);
  assert.deepEqual(trends, [
    ['Stunting', -1, 'Improving'],
    ['Wasting', -1, 'Improving'],
    ['Anemia', -1, 'Improving'],
    ['Breastfeeding', 1, 'Improving'],
  ]);
});

test('the monthly tables show the latest month and the sum of the months', () => {
  assert.deepEqual(monthlyRows(['Counseling Sessions'], series), [['Counseling Sessions', 'Nov', '1,234', '2,234']]);
});

test('no text in the report runs past the page, and the dashboard data reaches it', () => {
  const doc = buildReport({ series, inputMetrics: [{ ...inputMetrics[0], value: '61' }] });
  const pages = doc.internal.pages.slice(1).map((page) => page.join('\n'));
  assert.ok(pages.length > 1);
  for (const page of pages) {
    // Text positions are in points from the bottom edge. The page number sits at 28 points.
    const heights = [...page.matchAll(/ ([-\d.]+) Td/g)].map((match) => Number(match[1]));
    assert.ok(heights.length > 0);
    assert.ok(Math.min(...heights) >= 28, `text at ${Math.min(...heights)}`);
  }
  assert.ok(pages.some((page) => page.includes('(1,234)')));
  assert.ok(pages.some((page) => page.includes('(61)')));
});
