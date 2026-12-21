import test from 'node:test';
import assert from 'node:assert/strict';
import * as XLSX from 'xlsx';
import { applyRows } from '../src/dashboard/lib/importData.js';
import { generateTemplate, processExcelFile } from '../src/dashboard/lib/excelProcessor.js';
import { impactMetrics, inputMetrics } from '../src/dashboard/data/outputData.js';

const state = { series: { 'Counseling Sessions': [{ name: 'Oct', value: 1 }] }, inputMetrics, impactMetrics };
const row = (indicator, value = 7, month = 'January') => ({ month, indicator, value });

/** An xlsx file with the header row and then `lines`. */
const sheet = (...lines) => {
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([['month', 'indicator', 'value'], ...lines]), 'Data');
  return new Blob([XLSX.write(book, { bookType: 'xlsx', type: 'array' })]);
};

test('every row of the template lands on its own indicator', async () => {
  const { isValid, data } = await processExcelFile(generateTemplate());
  assert.ok(isValid);
  const { state: next, applied, skipped } = applyRows({ ...state, series: {} }, data);
  assert.equal(applied, data.length);
  assert.deepEqual(skipped, []);
  for (const { indicator, value } of data) {
    const shown =
      next.series[indicator]?.[0].value ??
      next.inputMetrics.find((m) => m.title === indicator)?.value ??
      next.impactMetrics.find((m) => m.label === indicator)?.current;
    assert.equal(Number(shown), value, indicator);
  }
});

test('names that share a word go to the right indicator', () => {
  const target = (indicator) => {
    const { state: next } = applyRows({ ...state, series: {} }, [row(indicator)]);
    return Object.keys(next.series)[0]
      ?? next.inputMetrics.find((m, i) => m !== inputMetrics[i])?.title
      ?? next.impactMetrics.find((m, i) => m !== impactMetrics[i])?.label;
  };
  assert.equal(target('Maternal counselling'), 'Nutrition Counseling');
  assert.equal(target('Breastfeeding counseling sessions'), 'Counseling Sessions');
  assert.equal(target('Children under five measured'), 'Weight & Height Measured');
  assert.equal(target('Treated for wasting'), 'Treated for Malnutrition');
  assert.equal(target('IFA tablets distributed'), 'IFA During ANC');
  assert.equal(target('IFA supply'), 'Facilities with IFA Supply');
  assert.equal(target('Anemia'), 'Prevalence of Anaemia');
});

test('a month replaces its old point, and the months stay in reporting order', () => {
  const rows = [row('Counseling Sessions', 3, 'April'), row('Counseling Sessions', 2, 'December'), row('Counseling Sessions', 9, 'October')];
  assert.deepEqual(applyRows(state, rows).state.series['Counseling Sessions'], [
    { name: 'Oct', value: 9 },
    { name: 'Dec', value: 2 },
    { name: 'Apr', value: 3 },
  ]);
  assert.deepEqual(state.series['Counseling Sessions'], [{ name: 'Oct', value: 1 }]);
});

test('an indicator with no place on the dashboard is named, not counted', () => {
  const { state: next, applied, skipped } = applyRows(state, [row('BMI'), row('BMI'), row('Stunting')]);
  assert.equal(applied, 1);
  assert.deepEqual(skipped, ['BMI']);
  assert.equal(next.impactMetrics[0].current, 7);
});

test('zero is a value, and spaces and case in a month are fine', async () => {
  const { isValid, data } = await processExcelFile(sheet([' march ', 'Weight Monitoring', 0]));
  assert.ok(isValid);
  assert.equal(data[0].value, 0);
  assert.equal(data[0].month, 'March');
});

test('errors name the row the visitor sees in the file, also after a blank row', async () => {
  const { isValid, errors } = await processExcelFile(
    sheet(['January', 'BMI', 60], [], [3, 'Stunting', 'many'], ['May', 'Wasting', ' ']),
  );
  assert.equal(isValid, false);
  assert.deepEqual(errors, [
    { row: 2, message: 'BMI value must be between 10 and 50' },
    { row: 4, message: 'Value must be a valid number' },
    { row: 4, message: 'Month must be a full month name, for example January' },
    { row: 5, message: 'Missing required field: value' },
  ]);
});

test('a file with only a header row is an error', async () => {
  const { isValid, errors } = await processExcelFile(sheet());
  assert.equal(isValid, false);
  assert.equal(errors.length, 1);
});
