// Nutrition numbers for Nepal. The chat function and the chat charts both read this file.
// Every number comes from the NDHS 2022 Key Indicators Report: Table 12 and Figure 6 (child growth),
// Table 14 (child anemia), Table 15 (women's anemia) and section 3.13 (anemia trends).
// Add a number only after you read it in the source.

export const NDHS_URL = 'https://dhsprogram.com/pubs/pdf/PR142/PR142.pdf';

export const charts = {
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
            { label: 'Poorest', value: 41.7 },
            { label: 'Second', value: 45.5 },
            { label: 'Middle', value: 45.9 },
            { label: 'Fourth', value: 49.2 },
            { label: 'Richest', value: 32.3 },
        ],
    },

    growth_overview: {
        title: 'Children under 5 with poor growth, 2022',
        note: 'A child can be in more than one group.',
        rows: [
            { label: 'Stunted', value: 24.8 },
            { label: 'Underweight', value: 18.7 },
            { label: 'Wasted', value: 7.7 },
            { label: 'Overweight', value: 1.3 },
        ],
    },

    stunting_trend: {
        title: 'Stunted children under 5, by survey year',
        note: 'Stunted means short for age.',
        rows: [
            { label: '1996', value: 57 },
            { label: '2001', value: 57 },
            { label: '2006', value: 49 },
            { label: '2011', value: 41 },
            { label: '2016', value: 36 },
            { label: '2022', value: 25 },
        ],
    },
    stunting_province: {
        title: 'Stunted children under 5, by province, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Karnali', value: 35.8 },
            { label: 'Madhesh', value: 29.3 },
            { label: 'Sudurpashchim', value: 28.4 },
            { label: 'Lumbini', value: 25.1 },
            { label: 'Province 1', value: 20.0 },
            { label: 'Gandaki', value: 19.7 },
            { label: 'Bagmati', value: 17.6 },
        ],
    },
    stunting_age: {
        title: 'Stunted children under 5, by age, 2022',
        note: 'Stunting is lowest at 6 to 11 months and highest at 24 to 35 months.',
        rows: [
            { label: 'Under 6 months', value: 18.3 },
            { label: '6 to 11 months', value: 9.9 },
            { label: '12 to 23 months', value: 28.5 },
            { label: '24 to 35 months', value: 29.1 },
            { label: '36 to 47 months', value: 26.8 },
            { label: '48 to 59 months', value: 23.7 },
        ],
    },
    stunting_zone: {
        title: 'Stunted children under 5, by ecological zone, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Mountain', value: 41.7 },
            { label: 'Terai', value: 24.7 },
            { label: 'Hill', value: 22.4 },
        ],
    },
    stunting_wealth: {
        title: 'Stunted children under 5, by wealth group, 2022',
        note: 'Stunting falls with each step up in wealth.',
        rows: [
            { label: 'Poorest', value: 36.9 },
            { label: 'Second', value: 28.4 },
            { label: 'Middle', value: 22.3 },
            { label: 'Fourth', value: 17.7 },
            { label: 'Richest', value: 13.1 },
        ],
    },
    stunting_mother_education: {
        title: "Stunted children under 5, by mother's education, 2022",
        note: 'Basic is grade 1 to 8. Secondary is grade 9 to 12.',
        rows: [
            { label: 'No education', value: 36.3 },
            { label: 'Basic', value: 27.5 },
            { label: 'Secondary', value: 17.6 },
            { label: 'More than secondary', value: 12.0 },
        ],
    },

    wasting_trend: {
        title: 'Wasted children under 5, by survey year',
        note: 'Wasted means thin for height.',
        rows: [
            { label: '1996', value: 15 },
            { label: '2001', value: 11 },
            { label: '2006', value: 13 },
            { label: '2011', value: 11 },
            { label: '2016', value: 10 },
            { label: '2022', value: 8 },
        ],
    },
    wasting_province: {
        title: 'Wasted children under 5, by province, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Lumbini', value: 16.2 },
            { label: 'Madhesh', value: 10.1 },
            { label: 'Sudurpashchim', value: 5.1 },
            { label: 'Bagmati', value: 4.5 },
            { label: 'Gandaki', value: 4.0 },
            { label: 'Province 1', value: 3.8 },
            { label: 'Karnali', value: 3.8 },
        ],
    },
    wasting_age: {
        title: 'Wasted children under 5, by age, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Under 6 months', value: 7.5 },
            { label: '6 to 11 months', value: 8.7 },
            { label: '12 to 23 months', value: 10.2 },
            { label: '24 to 35 months', value: 8.0 },
            { label: '36 to 47 months', value: 5.4 },
            { label: '48 to 59 months', value: 7.2 },
        ],
    },
    wasting_zone: {
        title: 'Wasted children under 5, by ecological zone, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Terai', value: 10.4 },
            { label: 'Hill', value: 3.9 },
            { label: 'Mountain', value: 3.7 },
        ],
    },
    wasting_wealth: {
        title: 'Wasted children under 5, by wealth group, 2022',
        note: 'Wasting is not highest in the poorest group.',
        rows: [
            { label: 'Poorest', value: 5.6 },
            { label: 'Second', value: 7.8 },
            { label: 'Middle', value: 8.5 },
            { label: 'Fourth', value: 8.4 },
            { label: 'Richest', value: 9.2 },
        ],
    },

    underweight_province: {
        title: 'Underweight children under 5, by province, 2022',
        note: 'Underweight means low weight for age.',
        rows: [
            { label: 'Madhesh', value: 26.8 },
            { label: 'Lumbini', value: 23.3 },
            { label: 'Gandaki', value: 18.1 },
            { label: 'Karnali', value: 17.7 },
            { label: 'Sudurpashchim', value: 13.9 },
            { label: 'Province 1', value: 13.0 },
            { label: 'Bagmati', value: 10.5 },
        ],
    },
    underweight_age: {
        title: 'Underweight children under 5, by age, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Under 6 months', value: 11.1 },
            { label: '6 to 11 months', value: 13.7 },
            { label: '12 to 23 months', value: 19.9 },
            { label: '24 to 35 months', value: 23.3 },
            { label: '36 to 47 months', value: 17.2 },
            { label: '48 to 59 months', value: 19.5 },
        ],
    },
    underweight_zone: {
        title: 'Underweight children under 5, by ecological zone, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Terai', value: 21.7 },
            { label: 'Mountain', value: 19.1 },
            { label: 'Hill', value: 13.4 },
        ],
    },
    underweight_wealth: {
        title: 'Underweight children under 5, by wealth group, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Poorest', value: 20.4 },
            { label: 'Second', value: 22.8 },
            { label: 'Middle', value: 19.2 },
            { label: 'Fourth', value: 17.0 },
            { label: 'Richest', value: 11.7 },
        ],
    },

    women_anemia_stages: {
        title: 'Women age 15 to 49 with anemia, by stage, 2022',
        note: 'Not pregnant: mild 11.0 to 11.9 g/dL, moderate 8.0 to 10.9, severe below 8.0. Pregnant: mild 10.0 to 10.9, moderate 7.0 to 9.9, severe below 7.0. Total 34.0%.',
        rows: [
            { label: 'Mild', value: 18.4 },
            { label: 'Moderate', value: 14.5 },
            { label: 'Severe', value: 1.0 },
        ],
    },
    women_anemia_trend: {
        title: 'Women age 15 to 49 with anemia, by survey year',
        note: 'Anemia rose to 2016, then fell. The 2011 figure is not in this report.',
        rows: [
            { label: '2006', value: 36 },
            { label: '2016', value: 41 },
            { label: '2022', value: 34 },
        ],
    },
    women_anemia_province: {
        title: 'Women age 15 to 49 with anemia, by province, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Madhesh', value: 52.4 },
            { label: 'Lumbini', value: 44.4 },
            { label: 'Province 1', value: 27.6 },
            { label: 'Sudurpashchim', value: 27.3 },
            { label: 'Gandaki', value: 25.1 },
            { label: 'Bagmati', value: 23.1 },
            { label: 'Karnali', value: 21.2 },
        ],
    },
    women_anemia_age: {
        title: 'Women with anemia, by age, 2022',
        note: 'The youngest women have the most anemia.',
        rows: [
            { label: '15 to 19 years', value: 39.4 },
            { label: '20 to 29 years', value: 34.5 },
            { label: '30 to 39 years', value: 30.2 },
            { label: '40 to 49 years', value: 33.5 },
        ],
    },
    women_anemia_zone: {
        title: 'Women age 15 to 49 with anemia, by ecological zone, 2022',
        note: 'Highest in orange.',
        rows: [
            { label: 'Terai', value: 45.3 },
            { label: 'Mountain', value: 23.0 },
            { label: 'Hill', value: 20.0 },
        ],
    },
    women_anemia_wealth: {
        title: 'Women age 15 to 49 with anemia, by wealth group, 2022',
        note: 'Anemia is lowest in the poorest group.',
        rows: [
            { label: 'Poorest', value: 25.7 },
            { label: 'Second', value: 35.4 },
            { label: 'Middle', value: 41.2 },
            { label: 'Fourth', value: 37.1 },
            { label: 'Richest', value: 29.7 },
        ],
    },
    women_anemia_ethnic_group: {
        title: 'Women age 15 to 49 with anemia, by ethnic group, 2022',
        note: 'The report hides the group "Others": too few women.',
        rows: [
            { label: 'Muslim', value: 50.0 },
            { label: 'Madhesi', value: 48.4 },
            { label: 'Dalit', value: 36.3 },
            { label: 'Janajati', value: 31.4 },
            { label: 'Brahmin/Chhetri', value: 25.6 },
        ],
    },
    women_anemia_education: {
        title: 'Women age 15 to 49 with anemia, by education, 2022',
        note: 'Basic is grade 1 to 8. Secondary is grade 9 to 12.',
        rows: [
            { label: 'No education', value: 38.3 },
            { label: 'Basic', value: 33.5 },
            { label: 'Secondary', value: 32.8 },
            { label: 'More than secondary', value: 24.3 },
        ],
    },
};

/** The chart ids the chat may show. */
export const chartIds = Object.keys(charts);

/** The labels of the rows with this value. A tie gives every label, joined with "and". */
const labelsAt = (rows, value) =>
    rows
        .filter((row) => row.value === value)
        .map((row) => row.label)
        .join(' and ');

const round = (n) => Math.round(n * 10) / 10;

/**
 * The numbers an analyst asks for, worked out here so the model does not do arithmetic.
 * A trend chart (rows in time order) gets the change from first to last and the biggest fall
 * between two surveys. Any other chart gets the gap between the highest and lowest row,
 * how many times higher the highest is, and the spread from the mean.
 */
function analytics(id, rows) {
    // The rows of these charts are different things (indicators or stages), not groups of people.
    if (id === 'growth_overview' || id.endsWith('_stages')) {
        return 'These rows are not groups, so give no gap or ratio.';
    }
    const values = rows.map((r) => r.value);
    if (id.endsWith('_trend') && rows.length > 1) {
        const first = rows[0];
        const last = rows[rows.length - 1];
        const change = round(last.value - first.value);
        const percent = first.value ? round((change / first.value) * 100) : 0;
        let worst = null;
        for (let i = 1; i < rows.length; i += 1) {
            const step = round(rows[i].value - rows[i - 1].value);
            if (!worst || step < worst.step) {
                worst = { from: rows[i - 1].label, to: rows[i].label, step };
            }
        }
        return (
            `Change from ${first.label} to ${last.label}: ${change} points (${percent}%). ` +
            `Biggest single change: ${worst.from} to ${worst.to}, ${worst.step} points.`
        );
    }
    const max = Math.max(...values);
    const min = Math.min(...values);
    const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
    const ratio = min ? `${round(max / min)} times` : 'no ratio (lowest is 0)';
    return (
        `Gap, highest minus lowest: ${round(max - min)} points. ` +
        `Highest is ${ratio} the lowest. Mean of the rows: ${round(mean)}%.`
    );
}

/** One line per chart id, for the chat prompt. It names the highest and lowest rows, so the model does not guess. */
export const chartFacts = (ids) =>
    ids
        .map((id) => {
            const { title, rows } = charts[id];
            const values = rows.map((r) => r.value);
            return (
                `- ${id} (${title}): ${rows.map((r) => `${r.label} ${r.value}%`).join(', ')}. ` +
                `Highest: ${labelsAt(rows, Math.max(...values))}. ` +
                `Lowest: ${labelsAt(rows, Math.min(...values))}. ` +
                analytics(id, rows)
            );
        })
        .join('\n');
