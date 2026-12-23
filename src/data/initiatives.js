import { t } from '../i18n/index.js';
// Pages are at /initiatives/<id>. No `page` shows "Coming soon".
// The Gen-N page is from the Data Camp agenda in the Data Camps folder on the fellowship Drive.
export const initiatives = [
    {
        id: 'gen-n',
        get title() { return t('genNInitiatives'); },
        img: '/Initiatives/thumbs/Gen-N.png',
        width: 141,
        height: 128,
        page: {
            get subtitle() { return t('nutritionGenerationResearchAndDataInnovationAnd'); },
            get intro() { return t('genNPutsNutritionStudentsToWork'); },
            photos: [
                {
                    src: '/hero/data-camp-cafodat.webp',
                    get caption() { return t('dataCampAtCAFODATCollegeJanuary2025'); },
                },
                {
                    src: '/hero/data-camp-mmihs.webp',
                    get caption() { return t('dataCampAtMMIHSJanuary2025'); },
                },
            ],
            get goals() { return [
                t('findTheSourcesOfNutritionDataIn'),
                t('readNutritionIndicatorsAndWhatTheyMeasure'),
                t('knowTheNationalAndInternationalNutritionCommitments'),
                t('checkTheProgressOfEachCommitmentAgainst'),
                t('writeRecommendationsFromTheAnalysis'),
            ]; },
            steps: [
                {
                    get title() { return t('mapTheTargets'); },
                    get text() { return t('studentsListTheNutritionGoalsCommitmentsAnd'); },
                },
                {
                    get title() { return t('checkTheData'); },
                    get text() { return t('twoTeamsTakeThreeIndicatorsEachAnd'); },
                },
                {
                    get title() { return t('learnTheMethod'); },
                    get text() { return t('aShortSessionOnOutcomesIndicatorsSMART'); },
                },
                {
                    get title() { return t('recommend'); },
                    get text() { return t('theTeamsPresentTheGroupDiscussesWhat'); },
                },
            ],
            resourceId: 'data-camp',
        },
    },
    {
        id: 'advocacy',
        get title() { return t('advocacyAndCampaigns'); },
        img: '/Initiatives/thumbs/Advocacy.png',
        width: 163,
        height: 128,
    },
    {
        id: 'technology',
        get title() { return t('technologyInNutrition'); },
        img: '/Initiatives/thumbs/TechInNut-128.png',
        width: 128,
        height: 128,
    },
];
