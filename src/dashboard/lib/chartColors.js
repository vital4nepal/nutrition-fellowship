// Recharts takes color strings, not Tailwind classes. These match the chart tokens in tailwind.config.js.
export const chartColors = {
  strong: '#265728',
  positive: '#7DB56A',
  neutral: '#CFCBBE',
  negative: '#E8A46C',
  negativeStrong: '#B8561B',
  text: '#545B55',
  ink: '#1D2420',
  grid: '#D8D3C7',
  surface: '#FCFBF8',
};

// 15px is the smallest text on the dashboard, charts included.
export const axisTick = { fontSize: 15, fill: chartColors.text };

export const axisLabel = { fontSize: 15, fill: chartColors.text };

export const tooltipStyle = {
  contentStyle: {
    background: chartColors.surface,
    border: `1px solid ${chartColors.grid}`,
    borderRadius: 0,
    fontSize: 15,
    color: chartColors.ink,
  },
  cursor: { fill: chartColors.grid, fillOpacity: 0.3 },
};
