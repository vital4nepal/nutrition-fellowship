import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { historicalData } from '../data/historicalData.js';
import { regions } from '../data/regionsData.js';
import { childIndicators, maternalIndicators } from '../data/outputData.js';
import { whaTargets } from '../data/whaTargets.js';

const GREEN = [34, 197, 94]; // #22C55E
const MARGIN = 20;
// A heading moves to the next page when less than this is left, so it stays with its table.
const ROOM_FOR_TABLE = 45;

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** One row per indicator of historicalData: first value, last value, change, trend and status. */
export const trendRows = () =>
  Object.entries(historicalData).map(([indicator, points]) => {
    const first = points[0].value;
    const last = points[points.length - 1].value;
    const change = Number((last - first).toFixed(1));
    const target = whaTargets.find((item) => item.indicator.toLowerCase() === indicator);
    // A target below the current value means that a fall is good.
    const better = target.target2030 < target.current ? change < 0 : change > 0;
    const trend = change === 0 ? 'No change' : better ? 'Improving' : 'Declining';
    return [capitalize(indicator), `${first}%`, `${last}%`, `${change}%`, trend, target.status];
  });

/** One row per indicator: the latest month, its value, and the sum of the months with data. */
export const monthlyRows = (names, series) =>
  names.map((name) => {
    const points = series[name];
    const latest = points[points.length - 1];
    const total = points.reduce((sum, point) => sum + point.value, 0);
    return [name, latest.name, latest.value.toLocaleString('en-US'), total.toLocaleString('en-US')];
  });

export const buildReport = ({ series, inputMetrics }, now = new Date()) => {
  const doc = new jsPDF();
  const { width, height } = doc.internal.pageSize;
  let y = MARGIN;

  const heading = (title) => {
    if (y > height - ROOM_FOR_TABLE) {
      doc.addPage();
      y = MARGIN;
    }
    doc.setFontSize(16);
    doc.text(title, MARGIN, y);
    y += 5;
  };
  const table = (head, body, gap = 20) => {
    autoTable(doc, {
      startY: y,
      head: [head],
      body,
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: GREEN },
    });
    y = doc.lastAutoTable.finalY + gap;
  };

  doc.setFontSize(20);
  doc.setTextColor(...GREEN);
  doc.text('NutriPulse Nepal - Progress Report (Demo Data)', MARGIN, y);
  y += 10;
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text(`Generated on: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`, MARGIN, y);
  y += 15;

  heading('WHA Targets on Nutrition');
  table(
    ['Indicator', 'Target 2030', 'Current', 'Annual Change', 'Required Change', 'Status'],
    whaTargets.map((target) => [
      target.indicator,
      `${target.target2030}%`,
      `${target.current}%`,
      `${target.annualReduction}%`,
      `${target.requiredReduction}%`,
      target.status,
    ])
  );

  heading('Historical Trends (2018-2022)');
  table(['Indicator', '2018', '2022', 'Change', 'Trend', 'Status'], trendRows());

  heading('Detailed Year-by-Year Progress');
  Object.entries(historicalData).forEach(([indicator, points]) => {
    table([capitalize(indicator), 'Value'], points.map(({ year, value }) => [String(year), `${value}%`]), 10);
  });
  y += 10;

  const monthlyHead = ['Indicator', 'Latest Month', 'Latest Value', 'Total of Reported Months'];
  heading('Child Nutrition Indicators');
  table(monthlyHead, monthlyRows(childIndicators, series));
  heading('Maternal Nutrition Indicators');
  table(monthlyHead, monthlyRows(maternalIndicators, series));

  heading('Input Indicators');
  table(
    ['Indicator', 'Value', 'Total', 'Percentage'],
    inputMetrics.map(({ title, value, total, percentage }) => [title, value, total, percentage])
  );

  heading('Regional Overview');
  table(
    ['Province', 'Population', 'Districts', 'Stunting Rate', 'Health Facilities'],
    regions.map(({ name, stats }) => [name, stats.population, stats.districts, stats.stunting, stats.facilities])
  );

  const pageCount = doc.internal.getNumberOfPages();
  doc.setFontSize(10);
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.text(`Page ${page} of ${pageCount}`, width / 2, height - 10, { align: 'center' });
  }
  return doc;
};

export const generateReport = (data) => {
  const now = new Date();
  // en-CA writes the local date as 2026-01-31.
  buildReport(data, now).save(`nutripulse-nepal-report-${now.toLocaleDateString('en-CA')}.pdf`);
};
