import { resources } from './resources';

const folder = (id) => resources.find((resource) => resource.id === id);
const campPhotos = (name) =>
    folder('data-camp').photos.filter(({ src }) => src.includes(`/${name}`));
const campSummary = (college) =>
    'A Data Camp is a one-day session where nutrition students work on real national data ' +
    `and check how far Nepal is from its nutrition targets. This one was at ${college}.`;
const campLinks = [
    { href: '/resources/data-camp', label: 'Data Camp agenda, slides and photos' },
];

// The widths are those of the `-800` copy and of the full file. The lab comes first, then the conference.
const d4nPhotos = [
    {
        name: 'group',
        widths: [800, 1368],
        fill: true,
        caption: 'Everyone in one room',
        detail:
            'Students, teachers, government staff and partners at the Learning Lab in Colombo. ' +
            'More people joined online.',
    },
    {
        name: 'student-talk',
        widths: [800, 1400],
        fill: true,
        caption: 'Student answers on the big screen',
        detail:
            'A speaker presents the Student Pulse Survey. This slide is about the gaps that ' +
            'students see at their own colleges and universities.',
    },
    {
        name: 'participant',
        widths: [800, 1368],
        fill: true,
        caption: 'The audience had a say too',
        detail:
            'A participant takes the microphone. The lab was a discussion, not only a set of talks.',
    },
    {
        name: 'team',
        widths: [800, 1400],
        caption: 'The people behind the lab',
        detail:
            'Speakers and team members in the session room. The Nutrition Fellowship works with ' +
            'students and experts from across South Asia.',
    },
    {
        name: 'conference-stage',
        widths: [800, 1400],
        caption: 'Nepal at the conference',
        detail:
            'Participants with the flag of Nepal, in front of the main stage. The theme of the ' +
            'conference was “Navigating Systems in Transition”.',
    },
    {
        name: 'conference-session',
        widths: [800, 1400],
        caption: 'Who pays for better nutrition?',
        detail:
            'The group of Session 3B, “Funding the Future: Policy, Governance & Financing”, ' +
            'one of the other sessions of the conference.',
    },
    {
        name: 'conference-talk',
        widths: [483, 846],
        caption: 'On the main stage',
        detail: 'A speaker at the podium, with the partners of the conference on the screen.',
    },
    {
        name: 'conference-panel',
        widths: [539, 943],
        caption: 'Good nutrition at every age',
        detail:
            'Two speakers discuss how to improve nutrition across the whole life, from early ' +
            'childhood to old age.',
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
        title: 'Nutrition Fellowship for Nepal: First Meet',
    },
    {
        id: 'strategic-planning',
        date: '12/26/2024',
        img: '/Recentevents/thumbs/2nd meet.webp',
        title: 'Strategic Planning for Fellowship Meet',
    },
    {
        id: 'data-camp-padma-kanya',
        date: '01/02/2025',
        img: '/Recentevents/thumbs/Pk data camp.webp',
        title: 'Nutrition Data Camp at Padma Kanya College',
        summary: campSummary('Padma Kanya College'),
        photos: campPhotos('homescience'),
        links: campLinks,
    },
    {
        id: 'data-camp-cafodat',
        date: '01/05/2025',
        img: '/Recentevents/thumbs/CAFODAT data camp.webp',
        title: 'Nutrition Data Camp at CAFODAT College',
        summary: campSummary('CAFODAT College'),
        photos: campPhotos('cafodat'),
        links: campLinks,
    },
    {
        id: 'second-meet',
        date: '01/17/2025',
        img: '/Recentevents/thumbs/Meet_and_Greet_12.webp',
        title: '2nd Nutrition Fellowship for Nepal Meet',
        summary: folder('second-meet').summary,
        pointsTitle: folder('second-meet').pointsTitle,
        points: folder('second-meet').points,
        photos: folder('second-meet').photos,
        documents: folder('second-meet').documents,
        links: [
            {
                href: folder('second-meet').driveHref,
                label: 'More files in Google Drive',
            },
        ],
    },
    {
        id: 'data-camp-mmihs',
        date: '01/20/2025',
        img: '/Recentevents/thumbs/DC-mmihs1.webp',
        title: 'Nutrition Data Camp at MMIHS',
        summary: campSummary('MMIHS'),
        photos: campPhotos('mmihs'),
        links: campLinks,
    },
    {
        id: 'canva-workshop-batch-1',
        date: '02/19/2025',
        img: '/Recentevents/thumbs/canvabatch1.webp',
        title: 'Canva workshop among different colleges: Batch 1',
    },
    {
        id: 'd4n-2026-learning-lab',
        date: '11/30/2026',
        img: '/Recentevents/thumbs/d4n 2026 learning lab.webp',
        title: 'D4N 2026 Learning Lab',
        summary:
            'Students, governments, universities and partners met in Colombo and online with one ' +
            'question: what do the next nutrition workers of South Asia need to do the job well? ' +
            'The lab was part of the Delivering for Nutrition Conference 2026.',
        photos: d4nPhotos,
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
