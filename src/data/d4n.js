import { t } from '../i18n/index.js';
// The session plan from the D4N concept note.
// `minutes` drives the width of each block on the timeline.
export const schedule = [
    { minutes: 15, get title() { return t('southAsianStudentVoice'); }, fill: 'bg-green' },
    { minutes: 25, get title() { return t('fromLearningToDoing'); }, fill: 'bg-meadow' },
    { minutes: 45, get title() { return t('regionalPlenary'); }, fill: 'bg-deep' },
    { minutes: 5, get title() { return t('southAsiaCallToAction'); }, fill: 'bg-accent' },
];

// The organizers named on the flyer, in its order.
export const partners = [
    { name: 'Ministry of Health and Food Safety, Nepal', src: '/partners/mohfs-nepal.png' },
    { name: 'Bhutan Health Trust Fund', src: '/partners/bhutan-health-trust-fund.png' },
    { name: 'International Food Policy Research Institute (IFPRI)', src: '/partners/ifpri.png' },
    { name: 'IIHS Multiversity', src: '/partners/iihs.png' },
    { name: 'BRAC James P Grant School of Public Health', src: '/partners/brac-jpgsph.png' },
    { name: 'Nutrition Fellowship', src: '/partners/nutrition-fellowship.png' },
];

// What we did, on the event page.
export const steps = [
    {
        get title() { return t('presentedTheFindingsOfTheStudentSurvey'); },
        get text() { return t('studentVoices'); },
    },
    {
        get title() { return t('discussedTheSkillsThatNutritionWorkersNeed'); },
        get text() { return t('trainingGaps'); },
    },
    {
        get title() { return t('exploredTechnologyAndFieldExperienceForStudents'); },
        get text() { return t('technologyPractice'); },
    },
];

// Goals from the concept note. They are not results.
export const goals = [
    {
        get title() { return t('realExperienceBeforeTheFirstJob'); },
        get text() { return t('fieldExperience'); },
    },
    {
        get title() { return t('skillsThatEmployersNeed'); },
        get text() { return t('researchSkills'); },
    },
    {
        get title() { return t('learningAcrossBorders'); },
        get text() { return t('sharedLearning'); },
    },
    {
        get title() { return t('oneSharedPlan'); },
        get text() { return t('sharedRoadmap'); },
    },
];

// The two parts of the Learning Lab, in the owner's words.
export const parts = [
    {
        get lead() { return t('labPartOne'); },
        get text() { return t('labPartOneText'); },
    },
    {
        get lead() { return t('labPartTwo'); },
        get text() { return t('labPartTwoText'); },
    },
];
