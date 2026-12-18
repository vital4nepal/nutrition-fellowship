// Events with exact dates appear on the calendar grid, homepage upcoming list, and .ics feeds.
// Tentative events give `start`/`end` as the likely window; the grid marks them "TBC" and the
// .ics feeds leave them out. `logos` are files in public/partners; `links` open in a new tab
// unless they start with '/'. `short` is the optional label for the narrow grid bars.
// `url` is the official page that the year summary card opens.
export const scheduledPrograms = [
    {
        id: 'growth-2027',
        category: 'conference',
        start: '2027-03-18',
        end: '2027-03-20',
        title: 'International Conference on Nutrition & Growth',
        short: 'Nutrition & Growth',
        location: 'Vienna, Austria',
        url: 'https://nutrition-growth.kenes.com/',
    },
    {
        id: 'health-2027',
        category: 'day',
        start: '2027-04-07',
        end: '2027-04-07',
        title: 'World Health Day',
        short: 'Health Day',
        location: '',
        url: 'https://www.who.int/campaigns/world-health-day',
    },
    {
        id: 'wha-2027',
        category: 'policy',
        start: '2027-05-23',
        end: '2027-05-30',
        title: '80th World Health Assembly',
        short: 'World Health Assembly',
        location: 'Geneva, Switzerland',
        url: 'https://www.who.int/about/governance/world-health-assembly',
    },
    {
        id: 'hunger-2027',
        category: 'day',
        start: '2027-05-28',
        end: '2027-05-28',
        title: 'World Hunger Day',
        short: 'Hunger Day',
        location: '',
        url: 'https://www.worldhungerday.org/',
    },
    {
        id: 'rome-nutrition-week-2027',
        category: 'conference',
        start: '2027-05-31',
        end: '2027-06-03',
        title: 'Rome Nutrition Week',
        short: 'Rome Nutrition',
        organization: 'FAO, IFAD, WFP and UN-Nutrition',
        location: 'Rome / Online',
        url: 'https://www.unnutrition.org/events/rome-nutrition-week-2026',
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
        id: 'breastfeeding-2027',
        category: 'day',
        start: '2027-08-01',
        end: '2027-08-07',
        title: 'World Breastfeeding Week',
        short: 'Breastfeeding Week',
        location: '',
        url: 'https://worldbreastfeedingweek.org/',
    },
    {
        id: 'acn-2027',
        category: 'conference',
        start: '2027-09-12',
        end: '2027-09-15',
        title: '15th Asian Congress of Nutrition',
        short: 'Asian Congress',
        location: 'Kuala Lumpur, Malaysia',
        url: 'https://nutriweb.org.my/cms/conferences-seminars.html',
    },
    {
        id: 'food-2027',
        category: 'day',
        start: '2027-10-16',
        end: '2027-10-16',
        title: 'World Food Day',
        short: 'Food Day',
        location: '',
        url: 'https://www.fao.org/world-food-day/en',
    },
];

export const tentativePrograms = [];
