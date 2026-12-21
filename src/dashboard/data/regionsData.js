import { charts } from '../../data/ndhs.js';

// The survey calls Province 2 by its new name, Madhesh.
const rate = (chartId, name) => {
  const label = name === 'Province 2' ? 'Madhesh' : name;
  return `${charts[chartId].rows.find((row) => row.label === label).value.toFixed(1)}%`;
};

/** The health rates come from the 2022 survey in src/data/ndhs.js, so every page shows one figure. */
export const regions = [
  // Populations: 2021 census, the same source as the national total on the Profile page.
  { name: "Province 1", stats: { population: "5.0M", districts: "14", facilities: "156" } },
  { name: "Province 2", stats: { population: "6.1M", districts: "8", facilities: "120" } },
  { name: "Bagmati", stats: { population: "6.1M", districts: "13", facilities: "200" } },
  { name: "Gandaki", stats: { population: "2.5M", districts: "11", facilities: "140" } },
  { name: "Lumbini", stats: { population: "5.1M", districts: "12", facilities: "170" } },
  { name: "Karnali", stats: { population: "1.7M", districts: "10", facilities: "90" } },
  { name: "Sudurpashchim", stats: { population: "2.7M", districts: "9", facilities: "110" } },
].map(({ name, stats }) => ({
  name,
  stats: {
    ...stats,
    stunting: rate('stunting_province', name),
    wasting: rate('wasting_province', name),
    womenAnemia: rate('women_anemia_province', name),
  },
}));
