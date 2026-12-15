import { resources } from './resources';
import { d4n } from './site';

const folder = (id) => resources.find((resource) => resource.id === id);
const campPhotos = (name) =>
    folder('data-camp').photos.filter(({ src }) => src.includes(`/${name}`));
const campSummary = (college) =>
    'A Data Camp is a one-day session where nutrition students work on real national data ' +
    `and check how far Nepal is from its nutrition targets. This one was at ${college}.`;
const campLinks = [
    { href: '/resources/data-camp', label: 'Data Camp agenda, slides and photos' },
];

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
            `${d4n.theme}. Governments, partners, faculty and students met at the ` +
            `${d4n.venue}, and online. They discussed how to strengthen the nutrition workforce.`,
        pointsTitle: 'On the agenda',
        points: [
            'South Asian student voice',
            'From learning to doing',
            'Regional plenary',
            'South Asia Call to Action',
        ],
        photos: [
            {
                src: '/hero/d4n-2026-session.webp',
                alt: 'A speaker at the D4N 2026 Learning Lab in Colombo, with the audience in front.',
            },
        ],
        links: [{ href: '/d4n-speakers', label: 'Our speakers' }],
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
