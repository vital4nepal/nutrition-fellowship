import { t } from '../i18n/index.js';
// Counts from the Nutrition Student Pulse Survey sheets, in the order of `countries`.
// Percentages are always computed from these counts, never typed.
export const countries = [
    { id: 'nepal', get label() { return t('nepal'); }, respondents: 85 },
    { id: 'bangladesh', get label() { return t('bangladesh'); }, respondents: 119 },
    { id: 'sri-lanka', get label() { return t('sriLanka'); }, respondents: 126 },
    { id: 'pakistan', get label() { return t('pakistan'); }, respondents: 46 },
];

// A student could pick more than one skill, so these do not add up to 100%.
export const skills = [
    { id: 'research', get label() { return t('research'); }, counts: [74, 92, 72, 30] },
    { id: 'data-analysis', get label() { return t('dataAnalysis'); }, counts: [56, 67, 40, 24] },
    { id: 'public-speaking', get label() { return t('presentation'); }, counts: [5, 60, 68, 21] },
    { id: 'leadership', get label() { return t('leadership'); }, counts: [3, 46, 64, 14] },
    { id: 'social-media', get label() { return t('socialMedia'); }, counts: [22, 35, 44, 7] },
    { id: 'program-management', get label() { return t('programManagement'); }, counts: [6, 35, 39, 13] },
    { id: 'scientific-writing', get label() { return t('scientificWriting'); }, counts: [4, 32, 30, 20] },
    { id: 'advocacy', get label() { return t('advocacy'); }, counts: [41, 8, 7, 4] },
    { id: 'monitoring', get label() { return t('monitoringAndEvaluation'); }, counts: [4, 22, 20, 10] },
    { id: 'policy-analysis', get label() { return t('policyAnalysis'); }, counts: [4, 15, 7, 4] },
];

// Only "skills" is computed from the counts above. The rest is typed from the owner's website updates document.
export const themes = [
    { id: 'skills', get title() { return t('skillsStudentsWantToBuild'); }, kind: 'bars' },
    {
        id: 'challenges',
        get title() { return t('challengesStudentsFace'); },
        kind: 'list',
        // Words between ** ** show in bold.
        get items() { return [
            t('institutionalGapsForLearning'),
            t('academicPressureAndTimeManagement'),
            t('limitedProgramExposureAndResearchExperience'),
            t('languageAndCommunicationBarriers'),
            t('financialAndResourceConstraints'),
        ]; },
        get note() { return t('manyStudentsHaveAlsoRaisedConcernsAbout'); },
    },
    {
        id: 'policy',
        get title() { return t('policyAndProgramAwareness'); },
        kind: 'stats',
        stats: [
            // `share` as `[filled, total]` draws a pie. A percent shows as the number only.
            {
                id: 'who-targets',
                get value() { return t('only51'); },
                share: 51,
                text: 'were aware of World Health Assembly nutrition targets',
            },
            // The survey sheets agree: 116 of 376 students answered yes.
            {
                id: 'sdg-track',
                value: '1 in 3',
                share: [1, 3],
                get text() { return t('thinkTheirCountryIsOnTrackFor'); },
            },
            {
                id: 'programme',
                get value() { return t('only1In4'); },
                share: [1, 4],
                get text() { return t('haveExposureToAGovernmentNutritionProgram'); },
            },
        ],
    },
    {
        id: 'career',
        get title() { return t('financialAndCareerIssues'); },
        kind: 'stats',
        stats: [
            // 53% is the owner's figure.
            // The survey sheets give 52% (197 of 376 confident or very confident).
            {
                id: 'job-confidence',
                get value() { return t('only53'); },
                get text() { return t('feelConfidentOfLandingANutritionJob'); },
            },
            {
                id: 'job-status',
                get value() { return t('number4OutOf10'); },
                get text() { return t('areWorkingOrLookingForWork'); },
            },
        ],
    },
];
