// Child anemia in Nepal, children 6 to 59 months. The chat function and the chat charts both read this file.
// Every number comes from the NDHS 2022 Key Indicators Report, Table 14 and section 3.13.
// Add a number only after you read it in the source.

export const NDHS_URL = 'https://dhsprogram.com/pubs/pdf/PR142/PR142.pdf';

export const anemiaCharts = {
    anemia_stages: {
        title: 'Children with anemia, by stage, 2022',
        note: 'Mild 10.0 to 10.9 g/dL, moderate 7.0 to 9.9, severe below 7.0. Total 43.4%.',
        rows: [
            { label: 'Mild', value: 24.7 },
            { label: 'Moderate', value: 18.2 },
            { label: 'Severe', value: 0.5 },
        ],
    },
    anemia_trend: {
        title: 'Children with anemia, by survey year',
        note: 'The fall was not steady. The 2011 figure is not in this report.',
        rows: [
            { label: '2006', value: 48 },
            { label: '2016', value: 53 },
            { label: '2022', value: 43 },
        ],
    },
    anemia_province: {
        title: 'Children with anemia, by province, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Madhesh', value: 50.6 },
            { label: 'Lumbini', value: 48.9 },
            { label: 'Sudurpashchim', value: 45.4 },
            { label: 'Bagmati', value: 42.5 },
            { label: 'Karnali', value: 39.8 },
            { label: 'Province 1', value: 33.9 },
            { label: 'Gandaki', value: 30.7 },
        ],
    },
    anemia_age: {
        title: 'Children with anemia, by age, 2022',
        note: 'The youngest children have the most anemia.',
        rows: [
            { label: '6 to 11 months', value: 70.0 },
            { label: '12 to 23 months', value: 63.9 },
            { label: '24 to 35 months', value: 43.1 },
            { label: '36 to 47 months', value: 31.2 },
            { label: '48 to 59 months', value: 26.0 },
        ],
    },
    anemia_zone: {
        title: 'Children with anemia, by ecological zone, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Terai', value: 49.1 },
            { label: 'Mountain', value: 43.2 },
            { label: 'Hill', value: 33.8 },
        ],
    },
    anemia_wealth: {
        title: 'Children with anemia, by wealth group, 2022',
        note: 'Anemia is not highest in the poorest group.',
        rows: [
            { label: 'Lowest', value: 41.7 },
            { label: 'Second', value: 45.5 },
            { label: 'Middle', value: 45.9 },
            { label: 'Fourth', value: 49.2 },
            { label: 'Highest', value: 32.3 },
        ],
    },
};

/** The chart ids the chat may show. */
export const chartIds = Object.keys(anemiaCharts);

/** One line per chart, for the chat prompt. */
export const chartFacts = () =>
    chartIds
        .map((id) => {
            const { title, rows } = anemiaCharts[id];
            const values = rows.map((r) => r.value);
            const highest = rows.find((r) => r.value === Math.max(...values)).label;
            const lowest = rows.find((r) => r.value === Math.min(...values)).label;
            return (
                `- ${id} (${title}): ${rows.map((r) => `${r.label} ${r.value}%`).join(', ')}. ` +
                `Highest: ${highest}. Lowest: ${lowest}.`
            );
        })
        .join('\n');
