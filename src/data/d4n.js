import { countries, skills, themes } from './pulseSurvey';

// The session plan from the D4N concept note.
// `minutes` drives the width of each block on the timeline.
export const schedule = [
    { minutes: 15, title: 'South Asian student voice', fill: 'bg-green' },
    { minutes: 25, title: 'From learning to doing', fill: 'bg-meadow' },
    { minutes: 45, title: 'Regional plenary', fill: 'bg-deep' },
    { minutes: 5, title: 'South Asia Call to Action', fill: 'bg-accent' },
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

// The event page. The figures are those of the survey cards on the home page.
const policy = themes.find(({ id }) => id === 'policy').stats;
const career = themes.find(({ id }) => id === 'career').stats;
const figure = (stats, id) => stats.find((stat) => stat.id === id).value.replace('Only ', '');
const sum = (counts) => counts.reduce((total, count) => total + count, 0);
const researchShare =
    sum(skills.find(({ id }) => id === 'research').counts) /
    sum(countries.map(({ respondents }) => respondents));

export const findings = [
    {
        value: figure(policy, 'programme'),
        text: 'have had contact with a government nutrition program',
    },
    {
        value: figure(policy, 'who-targets'),
        text: 'know the nutrition targets that the world’s governments agreed on',
    },
    {
        value: figure(career, 'job-confidence'),
        text: 'feel confident that they will get a nutrition job',
    },
    {
        value: `${Math.round(researchShare * 100)}%`,
        text: 'want to learn how to do research',
    },
];

export const steps = [
    {
        title: 'We put student voices first',
        text:
            'The survey findings went on the screen, in front of people from governments, ' +
            'universities and nutrition organizations.',
    },
    {
        title: 'We asked what the job needs',
        text:
            'Governments, partners, teachers and students discussed which skills the next ' +
            'nutrition workers need, and what is missing today.',
    },
    {
        title: 'We looked for what we can do together',
        text:
            'Partners discussed two ways to help students learn: better use of technology, ' +
            'and time inside real nutrition programs.',
    },
];

// Goals from the concept note. They are not results.
export const goals = [
    {
        title: 'Real experience before the first job',
        text: 'Students learn inside working nutrition programs, not only in a classroom.',
    },
    {
        title: 'Skills that employers need',
        text: 'Students can do research, work with data and explain what they find.',
    },
    {
        title: 'Learning across borders',
        text: 'Universities in South Asia share courses, tools and good examples.',
    },
    {
        title: 'One shared plan',
        text: 'Governments, universities and partners commit to the same roadmap.',
    },
];

// The two parts of the Learning Lab, in the owner's words.
export const parts = [
    {
        lead: 'Part 1 | What does the nutrition workforce need?',
        text:
            'Governments, partners, faculty and students discussed ' +
            'how to strengthen the nutrition workforce.',
    },
    {
        lead: 'Part 2 | What can partners do together?',
        text:
            'Partners discussed how to strengthen learning including use of technology ' +
            'and through program exposure. The event aimed to build commitment and roadmap ' +
            'to enhance capacity of students to address nutrition policy crisis ' +
            'that region now faces now and beyond 2030.',
    },
];
