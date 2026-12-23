// Facts the chat may quote. Not a route. Numbers come from src/data/ndhs.js: add one only after you read it there.
import { NDHS_URL, chartFacts, chartIds } from '../src/data/ndhs.js';

const HEADLINES = `
SOURCE A: Nepal Demographic and Health Survey 2022, Key Indicators Report. ${NDHS_URL}

HEADLINES, NDHS 2022 (source A)
- 24.8% of children under 5 are stunted, 7.7% are wasted and 18.7% are underweight.
- 43.4% of children 6 to 59 months are anemic. 34.0% of women age 15 to 49 are anemic.
- A visitor can also ask about one topic: stunting, wasting, underweight, child anemia, women's anemia or the anemia policies. Each topic has a trend or stages, and splits by province, age, ecological zone and wealth.
`.trim();

const GROWTH = `
CHILD GROWTH, children under 5, NDHS 2022 (source A, Table 12, Figure 6 and section 3.11)
- Stunted: height-for-age below minus 2 SD of the WHO Child Growth Standards median. The child is short for age.
- Wasted: weight-for-height below minus 2 SD. The child is thin. Wasting describes acute undernutrition.
- Underweight: weight-for-age below minus 2 SD. Overweight: weight-for-height above plus 2 SD. Severe means below minus 3 SD.
- 24.8% of children are stunted, 7.7% are wasted, 18.7% are underweight and 1.3% are overweight.
- Severe forms: 6.0% severely stunted, 0.9% severely wasted, 3.6% severely underweight.
- 2,765 children were measured. 2,630 had valid height-for-age data.
- Trend in stunting: 57% in 1996, 57% in 2001, 49% in 2006, 41% in 2011, 36% in 2016, 25% in 2022.
- Trend in wasting: 15% in 1996, 11% in 2001, 13% in 2006, 11% in 2011, 10% in 2016, 8% in 2022.
- Overweight was steady at 1% from 1996 to 2022. The report gives no trend for underweight.
- Government targets, as the report cites them (National Planning Commission 2020): stunting at or below 29% by 2022 and at or below 15% by 2030. Wasting 7% by 2022 and 4% by 2030.
- By sex: stunting male 24.7%, female 25.0%. Wasting male 8.5%, female 6.9%. Underweight male 16.6%, female 20.9%.
- By residence: stunting urban 21.5%, rural 31.0%. Wasting urban 7.9%, rural 7.5%. Underweight urban 16.9%, rural 21.9%.
- By mother's education (no education, basic, secondary, more than secondary): wasting 10.4%, 7.6%, 6.7%, 6.7%. Underweight 29.7%, 19.5%, 13.7%, 6.9%.
- Wasting is not highest in the poorest group.
`.trim();

const CHILD_ANEMIA = `
CHILD ANEMIA, children 6 to 59 months, NDHS 2022 (source A, Table 14 and section 3.13.1)
- Stages by hemoglobin (altitude adjusted): mild 10.0 to 10.9 g/dL, moderate 7.0 to 9.9 g/dL, severe below 7.0 g/dL. Any anemia is below 11.0 g/dL.
- 43.4% of children are anemic. 2,344 children were tested.
- Trend: 48% in 2006, 53% in 2016, 43% in 2022. The trend was not steady.
- By sex: male 43.9%, female 42.7%. By residence: urban 43.7%, rural 42.7%. These gaps are small.
- Anemia is not highest in the poorest group.
`.trim();

const WOMEN_ANEMIA = `
WOMEN'S ANEMIA, women age 15 to 49, NDHS 2022 (source A, Table 15 and section 3.13.2)
- Any anemia: below 12.0 g/dL for a woman who is not pregnant, below 11.0 g/dL for a pregnant woman. Levels are adjusted for altitude and smoking.
- Stages, not pregnant: mild 11.0 to 11.9 g/dL, moderate 8.0 to 10.9 g/dL, severe below 8.0 g/dL.
- Stages, pregnant: mild 10.0 to 10.9 g/dL, moderate 7.0 to 9.9 g/dL, severe below 7.0 g/dL.
- 34.0% of women are anemic: 18.4% mild, 14.5% moderate, 1.0% severe. 7,329 women were tested.
- Trend: 36% in 2006, 41% in 2016, 34% in 2022.
- Pregnant women: 32.7% anemic (20.2% mild, 12.4% moderate, 0.2% severe). Women who are not pregnant: 34.0%.
- By residence: urban 33.8%, rural 34.2%. This gap is small.
- By number of living children: none 36.0%, one 31.3%, two or three 32.9%, four or five 36.2%, six or more 36.4%.
- Anemia in women is lowest in the poorest wealth group and highest in the middle group.
`.trim();

const POLICIES = `
POLICIES ON ANEMIA IN NEPAL
- The Multisectoral Nutrition Plan III (MSNP III) covers 2023 to 2030 and guides the national nutrition program. Source: https://www.unicef.org/nepal/nutrition
- MSNP actions include multiple micronutrient powder for children 6 to 23 months and iron-folic acid for women and adolescent girls. Source: a government slide deck, https://www.slideshare.net/slideshow/national-nutrition-program/128756798
- Iron-folic acid for pregnant and postpartum women has been supplied since 1998. A case study says the universal policy was not fully carried out. Source: https://www.SPRING-nutrition.org/sites/default/files/a2z_materials/reducinganemianepal.pdf
- Deworming tablets are given to children 12 to 59 months twice a year. Source: https://www.SPRING-nutrition.org/sites/default/files/a2z_materials/reducinganemianepal.pdf
- A 2026 country profile says Nepal has no national anemia protocol on multiple micronutrient supplements, and they are not on the Essential Medicines List. Source: https://hmhb.micronutrientforum.org/wp-content/uploads/2026/04/NEPAL-CP_15APR2026_FINAL.pdf
- Nobody has read the MSNP III text for this list. For exact targets, ask the National Planning Commission or the Ministry of Health and Population.
`.trim();

const DASHBOARD = `
THE NUTRITION DASHBOARD, https://nutfellowship.com/nutrition-dashboard (source B, the dashboard data, not NDHS 2022)
- The dashboard tracks nutrition indicators for Nepal. Pages: Overview (child, maternal, impact and input indicators), Output Analysis (monthly, cumulative and annual target charts), Impact Analysis (World Health Assembly targets for 2030), N4G (the 32 Nutrition for Growth commitments of Nepal, in five thematic areas), Profile (maps of Nepal and its provinces, and 2030 target profiles) and Import Data.
- Import Data: download the Excel template, fill it, upload the file (.xlsx, .xls or .csv), review the rows, approve one row or all rows, then publish. Imported data stays in the browser and resets when the visitor leaves the dashboard.
- Dashboard figures, current value and target: stunting 24.7% now, target 22.44%. Anaemia 35% now, target 21%. Wasting 10.4% now, target 5%. Exclusive breastfeeding 56% now, target 90%.
- Dashboard input figures, facilities out of 77: reporting 45 (58%), with IFA supply 42 (55%), supervised 30 (39%), with Ibal Vita 35 (45%).
`.trim();

const ANEMIA = /an(a)?emi|h(a)?emoglobin|\biron\b/i;
const WOMEN = /wom[ae]n|pregnan|maternal|adolescent/i;
const CHILD = /child|kid|infant|bab(y|ies)|toddler|month|under (5|five)/i;
const GROWTH_WORDS =
    /stunt|wast|underweight|overweight|(?<!nutrition for )growth|malnutrition|undernutrition|malnourish|nutritional status|height|weight|short for|\bthin\b/i;
const POLICY = /polic|plan\b|msnp|program|government|supplement|deworm|protocol|folic/i;
const DASHBOARD_WORDS =
    /dashboard|\bn4g\b|nutrition for growth|commitment|nutripulse|output analysis|impact analysis|\bimport\b|upload|excel|profile page|indicator target|breastfe|world health assembly|\bwha\b/i;
// Words that pick one growth indicator, with its chart ids.
const GROWTH_CHARTS = [
    [/stunt|height|short for/i, /^stunting_/],
    [/wast|\bthin\b/i, /^wasting_/],
    [/underweight/i, /^underweight_/],
];

// Next questions the chat offers after an answer. Each one is answerable from the facts above.
const FOLLOWUPS = [
    {
        test: GROWTH_WORDS,
        questions: [
            'How has child stunting changed since 1996?',
            'Where is child wasting highest?',
            'How does stunting differ between urban and rural areas?',
            'What is the government target for stunting?',
        ],
    },
    {
        test: (text) => ANEMIA.test(text) && !WOMEN.test(text),
        questions: [
            'What are the stages of child anemia in Nepal?',
            'Which children have the most anemia?',
            'How has child anemia changed since 2006?',
        ],
    },
    {
        test: (text) => ANEMIA.test(text) && WOMEN.test(text),
        questions: [
            'How common is anemia in women?',
            'Are pregnant women more anemic?',
            'How has anemia in women changed since 2006?',
        ],
    },
    {
        test: DASHBOARD_WORDS,
        questions: [
            'What is the Nutrition Dashboard?',
            'How do I import data into the dashboard?',
            'What are the stunting and anaemia targets on the dashboard?',
        ],
    },
    {
        test: POLICY,
        questions: [
            'Which policies address child anemia?',
            'What is the Multisectoral Nutrition Plan III?',
            'How does Nepal give iron-folic acid to women?',
        ],
    },
];

const matches = (topic, text) =>
    typeof topic.test === 'function' ? topic.test(text) : topic.test.test(text);

// Up to three next questions: the same topic first, then the other topics, then policy. Asked ones are skipped.
export const followupsFor = (question, asked) => {
    const seen = new Set(asked.map((text) => text.trim().toLowerCase()));
    // A policy question goes deeper on policy first.
    const current = FOLLOWUPS.filter((topic) => matches(topic, question)).sort(
        (a, b) => (b.test === POLICY) - (a.test === POLICY),
    );
    const rest = FOLLOWUPS.filter((topic) => !current.includes(topic) && topic.test !== POLICY);
    const policy = FOLLOWUPS.filter((topic) => topic.test === POLICY && !current.includes(topic));
    const picks = [];
    const take = (topics, count) => {
        for (const topic of topics) {
            for (const q of topic.questions) {
                if (count > 0 && !seen.has(q.toLowerCase()) && !picks.includes(q)) {
                    picks.push(q);
                    count -= 1;
                }
            }
        }
    };
    take(current, 1);
    take(rest, 1);
    take(policy, 1);
    take([...current, ...rest, ...policy], 3 - picks.length);
    return picks.slice(0, 3);
};

// Returns `{ facts, ids }` for the topics `text` names. All facts are about 3,500 tokens
// and the Groq key allows 8,000 per minute, so only the needed topics go out.
export const knowledgeFor = (text) => {
    const anemia = ANEMIA.test(text);
    const women = WOMEN.test(text);
    const child = CHILD.test(text);
    const sections = [HEADLINES];
    const ids = [];

    if (GROWTH_WORDS.test(text)) {
        const named = GROWTH_CHARTS.filter(([word]) => word.test(text)).map(([, id]) => id);
        const wanted = named.length > 0 ? named : GROWTH_CHARTS.map(([, id]) => id);
        sections.push(GROWTH);
        ids.push(
            ...chartIds.filter(
                (id) => id === 'growth_overview' || wanted.some((pattern) => pattern.test(id)),
            ),
        );
    }
    // A question on anemia that names no group gets both groups.
    if (anemia && (child || !women)) {
        sections.push(CHILD_ANEMIA);
        ids.push(...chartIds.filter((id) => id.startsWith('anemia_')));
    }
    if (women ? anemia || !child : anemia && !child) {
        sections.push(WOMEN_ANEMIA);
        ids.push(...chartIds.filter((id) => id.startsWith('women_anemia_')));
    }
    if (ids.length > 0) {
        sections.push(`CHARTS the chat can draw (same numbers)\n${chartFacts(ids)}`);
    }
    if (POLICY.test(text)) {
        sections.push(POLICIES);
    }
    if (DASHBOARD_WORDS.test(text)) {
        sections.push(DASHBOARD);
    }
    return { facts: sections.join('\n\n'), ids };
};
