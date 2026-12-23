const CALENDAR = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
// The dashboard year starts in October.
const REPORTING = [...CALENDAR.slice(9), ...CALENDAR.slice(0, 9)].map((month) => month.slice(0, 3));

// The first match wins, so the more specific names come first: "IFA Supply" before "IFA", and
// "Nutrition Counseling" before "Counseling".
const RULES = [
  [/ifa supply/i, 'inputMetrics', 'Facilities with IFA Supply'],
  [/ibal vita/i, 'inputMetrics', 'Facilities with Ibal Vita'],
  [/supervised/i, 'inputMetrics', 'Supervised Facilities'],
  [/districts|facilities reporting/i, 'inputMetrics', 'Districts/Facilities Reporting'],
  [/(nutrition|maternal|pregnant).*counsell?ing|counsell?ing.*(maternal|pregnant)/i, 'series', 'Nutrition Counseling'],
  [/counsell?ing/i, 'series', 'Counseling Sessions'],
  [/weight.*monitoring|women weighed/i, 'series', 'Weight Monitoring'],
  [/weight & height|measured/i, 'series', 'Weight & Height Measured'],
  [/treat|malnutrition/i, 'series', 'Treated for Malnutrition'],
  [/\b(ifa|anc)\b/i, 'series', 'IFA During ANC'],
  [/stunting/i, 'impactMetrics', 'Prevalence of Stunting'],
  [/ana?emia/i, 'impactMetrics', 'Prevalence of Anaemia'],
  [/wasting/i, 'impactMetrics', 'Prevalence of Wasting'],
  [/breastfeeding/i, 'impactMetrics', 'Exclusive Breastfeeding'],
];

const text = (cell) => String(cell ?? '').trim();

const RANGES = [
  [/bmi/i, 10, 50, 'BMI value must be between 10 and 50'],
  [/birth weight/i, 0.5, 6, 'Birth weight must be between 0.5 and 6 kg'],
];

/** Checks the rows of a sheet. `__rowNum__` is the zero-based sheet row that xlsx adds. */
export const checkRows = (sheetRows) => {
  const errors = [];
  const data = [];

  if (sheetRows.length === 0) {
    errors.push({ row: 2, message: 'The file has no data rows' });
  }
  sheetRows.forEach((sheetRow) => {
    const row = sheetRow.__rowNum__ + 1;
    const found = errors.length;
    const fail = (message) => errors.push({ row, message });

    ['month', 'indicator', 'value'].forEach((field) => {
      if (!text(sheetRow[field])) {
        fail(`Missing required field: ${field}`);
      }
    });
    const indicator = text(sheetRow.indicator);
    const value = Number(sheetRow.value);
    if (Number.isNaN(value)) {
      if (text(sheetRow.value)) {
        fail('Value must be a valid number');
      }
    } else {
      RANGES.forEach(([name, min, max, message]) => {
        if (name.test(indicator) && (value < min || value > max)) {
          fail(message);
        }
      });
    }
    const month = CALENDAR.find((name) => name.toLowerCase() === text(sheetRow.month).toLowerCase());
    if (!month && text(sheetRow.month)) {
      fail('Month must be a full month name, for example January');
    }

    if (errors.length === found) {
      data.push({
        month,
        indicator,
        value,
        province: sheetRow.province,
        district: sheetRow.district,
        validationStatus: 'pending',
      });
    }
  });
  return { isValid: errors.length === 0, data, errors };
};

const updaters = {
  series: (series, name, { month, value }) => {
    const label = month.slice(0, 3);
    const points = [...(series[name] ?? []).filter((point) => point.name !== label), { name: label, value }];
    points.sort((a, b) => REPORTING.indexOf(a.name) - REPORTING.indexOf(b.name));
    return { ...series, [name]: points };
  },
  inputMetrics: (metrics, title, { value }) =>
    metrics.map((metric) =>
      metric.title === title
        ? { ...metric, value: String(value), percentage: `${Math.round((value / Number(metric.total)) * 100)}%` }
        : metric
    ),
  impactMetrics: (metrics, label, { value }) =>
    metrics.map((metric) => (metric.label === label ? { ...metric, current: value } : metric)),
};

/**
 * Puts checked rows into the dashboard data. `skipped` names the indicators the dashboard does not
 * show. When two rows hold the same indicator and month, the last row wins.
 */
export const applyRows = (state, rows) => {
  const skipped = new Set();
  let applied = 0;
  let next = state;

  rows.forEach((row) => {
    const rule = RULES.find(([pattern]) => pattern.test(row.indicator));
    if (!rule) {
      skipped.add(row.indicator);
      return;
    }
    const [, part, name] = rule;
    next = { ...next, [part]: updaters[part](next[part], name, row) };
    applied += 1;
  });
  return { state: next, applied, skipped: [...skipped] };
};
