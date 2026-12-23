import { t } from '../i18n/index.js';
import { resources } from './resources';

const folder = (id) => resources.find((resource) => resource.id === id);
const campPhotos = (name) =>
    folder('data-camp').photos.filter(({ src }) => src.includes(`/${name}`));
const campSummary = (college) =>
    t('campAt').replace('{college}', college);
const campLinks = [
    { href: '/resources/data-camp', get label() { return t('dataCampAgendaSlidesAndPhotos'); } },
];

// The widths are those of the `-800` copy and of the full file. The lab comes first, then the conference.
const d4nPhotos = () => [
    {
        name: 'group',
        widths: [800, 1368],
        fill: true,
        get caption() { return t('learningLabOnTheFutureNutritionWorkforce'); },
        get detail() { return t('labGroup'); },
    },
    {
        name: 'student-talk',
        widths: [800, 1400],
        fill: true,
        get caption() { return t('studentPulseSurveyGapsInNutritionEducation'); },
        get detail() { return t('labSurvey'); },
    },
    {
        name: 'participant',
        widths: [800, 1368],
        fill: true,
        get caption() { return t('openDiscussionOnSkillsAndTrainingFor'); },
        get detail() { return t('labQuestions'); },
    },
    {
        name: 'team',
        widths: [800, 1400],
        get caption() { return t('learningLabSpeakersAndNutritionFellowshipTeam'); },
        get detail() { return t('labTeam'); },
    },
    {
        name: 'conference-stage',
        widths: [800, 1400],
        get caption() { return t('conferenceNepal'); },
        get detail() { return t('conferenceTheme'); },
    },
    {
        name: 'conference-session',
        widths: [800, 1400],
        get caption() { return t('sessionThree'); },
        get detail() { return t('sessionFunding'); },
    },
    {
        name: 'conference-talk',
        widths: [483, 846],
        get caption() { return t('conferencePartners'); },
        get detail() { return t('conferenceAgencies'); },
    },
    {
        name: 'conference-panel',
        widths: [539, 943],
        get caption() { return t('lifeStages'); },
        get detail() { return t('lifeApproach'); },
    },
].map(({ name, widths: [small, large], ...photo }) => ({
    ...photo,
    src: `/Recentevents/d4n-2026/${name}.webp`,
    srcSet:
        `/Recentevents/d4n-2026/${name}-800.webp ${small}w, ` +
        `/Recentevents/d4n-2026/${name}.webp ${large}w`,
    // Time to read the text.
    duration: 7000,
}));

// `date` is month/day/year, newest last. `img` is a 960px copy in thumbs/ with a `-640` copy beside it.
// An event page at /events/<id> shows `photos`, `documents` or `summary`, else the card photo.
export const events = [
    {
        id: 'first-meet',
        date: '08/01/2024',
        img: '/Recentevents/thumbs/1st meet.webp',
        get title() { return t('nutritionFellowshipForNepalFirstMeet'); },
    },
    {
        id: 'strategic-planning',
        date: '12/26/2024',
        img: '/Recentevents/thumbs/2nd meet.webp',
        get title() { return t('strategicPlanningForFellowshipMeet'); },
    },
    {
        id: 'data-camp-padma-kanya',
        date: '01/02/2025',
        img: '/Recentevents/thumbs/Pk data camp.webp',
        get title() { return t('nutritionDataCampAtPadmaKanyaCollege'); },
        get summary() { return campSummary('Padma Kanya College'); },
        photos: campPhotos('homescience'),
        links: campLinks,
    },
    {
        id: 'data-camp-cafodat',
        date: '01/05/2025',
        img: '/Recentevents/thumbs/CAFODAT data camp.webp',
        get title() { return t('nutritionDataCampAtCAFODATCollege'); },
        get summary() { return campSummary('CAFODAT College'); },
        photos: campPhotos('cafodat'),
        links: campLinks,
    },
    {
        id: 'second-meet',
        date: '01/17/2025',
        img: '/Recentevents/thumbs/Meet_and_Greet_12.webp',
        get title() { return t('number2ndNutritionFellowshipForNepalMeet'); },
        get summary() { return folder('second-meet').summary; },
        get pointsTitle() { return folder('second-meet').pointsTitle; },
        get points() { return folder('second-meet').points; },
        photos: folder('second-meet').photos,
        documents: folder('second-meet').documents,
        links: [
            {
                href: folder('second-meet').driveHref,
                get label() { return t('moreFilesInGoogleDrive'); },
            },
        ],
    },
    {
        id: 'data-camp-mmihs',
        date: '01/20/2025',
        img: '/Recentevents/thumbs/DC-mmihs1.webp',
        get title() { return t('nutritionDataCampAtMMIHS'); },
        get summary() { return campSummary('MMIHS'); },
        photos: campPhotos('mmihs'),
        links: campLinks,
    },
    {
        id: 'canva-workshop-batch-1',
        date: '02/19/2025',
        img: '/Recentevents/thumbs/canvabatch1.webp',
        get title() { return t('canvaWorkshopAmongDifferentCollegesBatch1'); },
    },
    {
        id: 'd4n-2026-learning-lab',
        date: '11/30/2026',
        img: '/Recentevents/thumbs/d4n 2026 learning lab.webp',
        get title() { return t('d4n2026LearningLab'); },
        get summary() { return t('labSummary'); },
        get photos() { return d4nPhotos(); },
    },
];

/** "01/17/2025" becomes "17 January 2025". */
export const longDate = (date) => {
    const [month, day, year] = date.split('/').map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
    });
};
