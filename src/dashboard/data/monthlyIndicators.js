import csv from './sample_nutrition_data.csv?raw';

/**
 * The monthly points of each indicator: { 'Counseling Sessions': [{ name: 'Oct', value: 1150 }] }.
 * Months appear in reporting order. A month with no row for an indicator is skipped, not zero-filled.
 */
export const monthlySeries = {};
csv
  .trim()
  .split('\n')
  .slice(1)
  .forEach((line) => {
    const [month, indicator, value] = line.split(',');
    (monthlySeries[indicator] ??= []).push({ name: month.slice(0, 3), value: Number(value) });
  });
