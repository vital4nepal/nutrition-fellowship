// Events with exact dates appear on the calendar grid, homepage upcoming list, and .ics feeds.
// Tentative events give `start`/`end` as the likely window; the grid marks them "TBC" and the
// .ics feeds leave them out. `logos` are files in public/partners; `links` open in a new tab
// unless they start with '/'. `short` is the optional label for the narrow grid bars.
export const scheduledPrograms = [];

export const tentativePrograms = [
    {
        id: 'tentative-2027-05-rome-nutrition-week',
        tentative: true,
        start: '2027-05-25',
        end: '2027-05-31',
        timeframe: 'Last Week of May 2027',
        title: 'Rome Nutrition Week',
        organization: 'FAO, IFAD, WFP and UN-Nutrition',
        location: 'FAO headquarters, Rome, Italy',
        status: 'TBD',
        description:
            'A yearly week of nutrition sessions at FAO headquarters. Organizations can propose thematic sessions; the 2026 call opened in March. The 2026 edition ran 25 to 28 May.',
        logos: [
            { src: '/partners/fao.svg', alt: 'FAO' },
            { src: '/partners/ifad.svg', alt: 'IFAD' },
            { src: '/partners/wfp.svg', alt: 'WFP' },
        ],
        links: [
            { label: 'Rome Nutrition Week 2026', href: 'https://www.unnutrition.org/events/rome-nutrition-week-2026' },
            { label: 'Past highlights (FAO)', href: 'https://www.fao.org/nutrition/rome-nutrition-week-highlights/en/' },
        ],
    },
    {
        id: 'tentative-2027-12-d4n-conference',
        tentative: true,
        start: '2027-12-01',
        end: '2027-12-07',
        timeframe: 'First Week of December 2027',
        title: 'Delivering for Nutrition (D4N) Conference',
        short: 'D4N Conference',
        organization: 'IFPRI, CGIAR and co-hosts',
        location: 'Kathmandu, Nepal',
        status: 'TBD',
        description:
            'The yearly South Asia conference on how nutrition programs reach people. D4N 2025 met in Kathmandu with over 500 participants. At D4N 2026 in Colombo, the Nutrition Fellowship ran a Learning Lab.',
        logos: [
            { src: '/partners/ifpri.png', alt: 'IFPRI' },
            { src: '/partners/cgiar.svg', alt: 'CGIAR' },
        ],
        links: [
            { label: 'D4N website', href: 'https://southasia.ifpri.info/' },
            { label: 'Our D4N 2026 Learning Lab', href: '/events/d4n-2026-learning-lab' },
        ],
    },
];
