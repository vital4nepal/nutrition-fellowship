import { t } from '../i18n/index.js';
// One card on /resources and one page at /resources/<id> per entry. Files are in public/resources/<folder>/.
// Spreadsheets with names, videos and large decks stay in Drive. Photo sizes: 1400px, `-800` and thumbs/ 480px.
const photo = (dir, name, alt) => {
    const src = `/resources/${dir}/${name}.webp`;
    const thumb = `/resources/${dir}/thumbs/${name}.webp`;
    return {
        src,
        thumb,
        srcSet: `${thumb} 480w, /resources/${dir}/${name}-800.webp 800w, ${src} 1400w`,
        alt,
    };
};

export const resources = [
    {
        id: 'second-meet',
        get title() { return t('number2ndNutritionFellowshipForNepalMeet'); },
        date: '17 January 2025',
        get description() { return t('meetDescription'); },
        get summary() { return t('meetSummary'); },
        get pointsTitle() { return t('goalsOfTheMeet'); },
        get points() { return [
            t('findAreasToWorkOnTogether'),
            t('shareTheExperiencesOfNutritionLeaders'),
            t('understandAndSupportTheGoalsOfUpcoming'),
        ]; },
        cover: photo('jan17', 'meet-and-greet-18'),
        driveHref:
            'https://drive.google.com/drive/folders/11yDaiLP9wzxMpP1vY4zqsY3uewHR__oO?usp=drive_link',
        documents: [
            {
                get title() { return t('meetingAgenda'); },
                get description() { return t('theGoalsTheScheduleAndTheFacilitators'); },
                file: '/resources/jan17/docs/jan-17-agenda.pdf',
                kind: 'PDF',
                size: '0.2 MB',
            },
            {
                get title() { return t('nutritionFellowshipBrief'); },
                get description() { return t('theVisionTheFivePillarsAndHow'); },
                file: '/resources/jan17/docs/jan-17-brief.pdf',
                kind: 'PDF',
                size: '0.1 MB',
            },
            {
                title: 'Spotlight Series',
                get description() { return t('spotlightProfiles'); },
                file: '/resources/jan17/docs/jan-17-spotlight-series.pdf',
                kind: 'PDF',
                size: '0.4 MB',
            },
            {
                title: 'Meet and Greet',
                get description() { return t('meetProfiles'); },
                file: '/resources/jan17/docs/jan-17-meet-and-greet.pdf',
                kind: 'PDF',
                size: '0.5 MB',
            },
            {
                get title() { return t('teamAndGuidanceGroup'); },
                get description() { return t('theTeamAndTheGuidanceGroupOf'); },
                file: '/resources/jan17/docs/jan-17-team-and-guidance-group.pdf',
                kind: 'PDF',
                size: '0.4 MB',
            },
        ],
        photos: [
            photo(
                'jan17',
                'flyer',
                'Flyer for the 2nd Nutrition Fellowship for Nepal Meet.'
            ),
            ...[
                'Slide with the meet title and its three objectives.',
                'Collage in memory of Olga D. Murray and Dr. Prakash Sundar Shrestha.',
                'Collage of the Spotlight Series: nutrition legends.',
                'Collage of students leading the Fellowship.',
                'Collage of guests talking in small groups.',
                'Group photo of five generations of nutrition in one frame.',
                'Slide with portraits of the three Meet and Greet speakers.',
                'Thank-you slide.',
            ].map((alt, index) => photo('jan17', `collage-${index + 1}`, alt)),
            ...[
                18, 19, 37, 46, 47, 49, 50, 51, 52, 53, 54, 60, 61, 62, 64, 65, 66, 67, 68, 69,
                71, 72, 73, 74, 75, 77, 78, 80, 81, 82, 83, 84, 85, 86, 89, 90, 91, 92, 93, 97,
                99, 100,
            ].map((n) => photo('jan17', `meet-and-greet-${n}`)),
        ],
    },
    {
        id: 'data-camp',
        get title() { return t('dataCamps'); },
        get description() { return t('campDescription'); },
        get summary() { return t('campSummary'); },
        get pointsTitle() { return t('goalsOfTheCamp'); },
        get points() { return [
            t('findTheSourcesOfNutritionDataIn'),
            t('understandTheNationalAndInternationalNutritionCommitments'),
            t('learnHowToAnalyseATargetAnd'),
        ]; },
        cover: photo('data-camp', 'cafodat1'),
        // Every photo has a caption, so the page uses the slideshow.
        slideshow: true,
        documents: [
            {
                get title() { return t('dataCampAgenda'); },
                get description() { return t('theSessionsOfTheDayWhoLeads'); },
                file: '/resources/data-camp/docs/data-camp-agenda.pdf',
                kind: 'PDF',
                size: '0.1 MB',
            },
            {
                get title() { return t('dataCampPresentation'); },
                get description() { return t('theSlidesOfTheDataCamp'); },
                file: '/resources/data-camp/docs/data-camp-presentation.pptx',
                kind: 'PPTX',
                size: '5.9 MB',
            },
            {
                get title() { return t('goalAndObjectives'); },
                get description() { return t('theGoalAndTheObjectivesOfThe'); },
                file: '/resources/data-camp/docs/data-camp-goal-and-objectives.pptx',
                kind: 'PPTX',
                size: '0.1 MB',
            },
        ],
        // Captions say only what the photo shows. The CAFODAT and MMIHS camps are from the Gen-N page.
        photos: [
            ['cafodat1', 'Facilitators guide students at their laptops, CAFODAT, January 2025'],
            ['cafodat2', 'Students and facilitators work through a session, CAFODAT, January 2025'],
            ['cafodat3', 'Participants and facilitators at the Data Camp, CAFODAT, January 2025'],
            ['mmihs1', 'Students at work around the table, MMIHS, January 2025'],
            ['homescience1', 'Students follow the data on the screen'],
            ['homescience2', 'A facilitator points out the data on the screen'],
            ['homescience3', 'A facilitator talks with the students'],
            ['homescience4', 'A facilitator walks the room through the data'],
        ].map(([name, caption]) => ({ ...photo('data-camp', name), caption })),
    },
    {
        id: 'reports',
        get title() { return t('reports'); },
        get description() { return t('theFellowshipBriefAndTheStuntingProfile'); },
        get summary() { return t('reportSummary'); },
        get pointsTitle() { return t('inTheNutritionProfile'); },
        get points() { return [
            t('nepalCommittedToCutStuntingBy40'),
            t('inTheLatestFigures25OfChildren'),
        ]; },
        cover: photo('reports', 'nutrition-profiles'),
        coverFocus: '50% 0%',
        imageKind: 'preview',
        documents: [
            {
                get title() { return t('nutritionFellowshipBrief'); },
                get description() { return t('theFellowshipBriefTheVisionAndThe'); },
                file: '/document_pdfs/Nutrition Fellowship Brief.pdf',
                kind: 'PDF',
                size: '0.1 MB',
            },
            {
                get title() { return t('nutritionProfiles'); },
                get description() { return t('worldHealthAssemblyTargetProfileStuntingIn'); },
                file: '/document_pdfs/Stunting profile.pdf',
                kind: 'PDF',
                size: '0.4 MB',
            },
        ],
        photos: [
            photo(
                'reports',
                'newsletter',
                'First page of the Nutrition Fellowship brief.'
            ),
            photo(
                'reports',
                'nutrition-profiles',
                'First page of the stunting profile of Nepal.'
            ),
        ],
    },
];
