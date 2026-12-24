import { t } from '../i18n/index.js';
// REACT_APP_MAINTENANCE="true" turns the maintenance page on. Any other value turns it off.
export const maintenance = import.meta.env.REACT_APP_MAINTENANCE === 'true';

export const siteUrl = 'https://nutfellowship.com';
// The description meta of the home page. See src/layouts/Layout.astro.
export const homeDescription =
    'We unite three generations of stakeholders from Nepal and around the world, combining experience, innovation, and passion to accelerate the fight against undernutrition in Nepal.';
export const homeShareText = 'Three generations united for nutrition: students and professionals in Nepal and South Asia.';

export const email = 'info@nutfellowship.com';
export const emailHref = `mailto:${email}`;

// The marks are Font Awesome Free 6.7.2 brand icons, CC BY 4.0.
// License: https://fontawesome.com/license/free
export const socials = [
    {
        name: 'Facebook',
        href: 'https://www.facebook.com/nutfellowship/',
        viewBox: '0 0 320 512',
        path:
            'M80 299.3V512H196V299.3h86.5l18-97.8H196V166.9c0-51.7' +
            ' 20.3-71.5 72.7-71.5c16.3 0 29.4 .4 37 1.2V7.9C291.4 4' +
            ' 256.4 0 236.2 0C129.3 0 80 50.5 80 159.4v42.1H14v97.8' +
            'H80z',
    },
    {
        name: 'Instagram',
        href: 'https://www.instagram.com/nutfellowship/?hl=en',
        viewBox: '0 0 448 512',
        path:
            'M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9' +
            ' 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0' +
            ' 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7' +
            ' 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0' +
            ' 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8' +
            ' 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9' +
            '-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9' +
            '-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2' +
            ' 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2' +
            ' 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9' +
            '-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1' +
            '-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7' +
            '-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c' +
            '-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5 9-132.1s' +
            '-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5' +
            '-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7' +
            ' 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9' +
            ' 132.1z',
    },
    {
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/in/nutfellowship/',
        viewBox: '0 0 448 512',
        path:
            'M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0' +
            ' 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3' +
            '-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29' +
            '-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9' +
            'h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0' +
            ' 111.28 61.9 111.28 142.3V448z',
    },
    {
        name: 'X',
        href: 'https://x.com/nutfellowship',
        viewBox: '0 0 512 512',
        path:
            'M389.2 48h70.6L305.6 224.2 487 464H345L233.7 318.6 106.5' +
            ' 464H35.8L200.7 275.5 26.8 48H172.4L272.9 180.9 389.2 48' +
            'zM364.4 421.8h39.1L151.1 88h-42L364.4 421.8z',
    },
];

// From the D4N 2026 event flyer. The register link is where its QR code leads.
export const d4n = {
    registerHref: 'https://southasia.ifpri.info/d4n-2026-register/',
    get theme() { return t('aWorkforceFitToDeliverForNutrition'); },
    get conferenceDates() { return t('number30NovemberTo3December2026'); },
    get labDate() { return t('number30November2026'); },
    get labTime() { return t('number1345To1500LKT'); },
    get venue() { return t('shangriLaHotelColomboSriLanka'); },
};

// Pages are at /chapters/<id>. The map pin capital is in chapterPages.js.
export const chapters = [
    { id: 'nepal', get label() { return t('nepal'); }, href: '/chapters/nepal' },
    { id: 'bangladesh', get label() { return t('bangladesh'); }, href: '/chapters/bangladesh' },
    { id: 'sri-lanka', get label() { return t('sriLanka'); }, href: '/chapters/sri-lanka' },
    { id: 'pakistan', get label() { return t('pakistan'); }, href: '/chapters/pakistan' },
];

// A link with `children` opens a menu. Its own href is the section the menu belongs to.
export const navLinks = [
    { href: '/', get label() { return t('home'); } },
    { href: '/#aboutus', get label() { return t('aboutUs'); } },
    { href: '/calendar', get label() { return t('calendar'); } },
    { href: '/#events', get label() { return t('events'); } },
    { href: '/#country-chapter', get label() { return t('countryChapters'); }, children: chapters },
    { href: '/join', get label() { return t('joinUs'); } },
    { href: '/contact', get label() { return t('contactUs'); } },
];
