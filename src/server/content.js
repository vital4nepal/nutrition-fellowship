// Reads the site content from EmDash. When the CMS is empty or does not answer, the site shows the
// content of seed/seed.json, so a new or broken database never gives an empty page.
import { getImage } from 'astro:assets';
import { getEmDashCollection, getEmDashEntry, getTranslations } from 'emdash';
import seed from '../../seed/seed.json';
import { canShow, seedRows, shapeAll, shapeEntry } from './shape.js';

const WIDTHS = [480, 800, 1400];

// The sizes of an uploaded photo. The browser picks one, and the Worker makes it on the first visit.
function resizer(url) {
    return async ({ width, height, mimeType }, src) => {
        if (!width || !height || mimeType === 'image/svg+xml' || !src.startsWith('/_emdash/')) {
            return undefined;
        }
        try {
            const sizes = [...new Set([...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS.at(-1))])];
            const made = await Promise.all(
                sizes.map(async (w) => {
                    const image = await getImage({
                        src: new URL(src, url).href,
                        width: w,
                        height: Math.round((w * height) / width),
                        format: 'webp',
                    });
                    return `${image.src} ${w}w`;
                }),
            );
            return made.join(', ');
        } catch (error) {
            console.error('Photo sizes failed', src, error);
            return undefined;
        }
    };
}

const row = (entry) => ({ ...entry.data, slug: entry.data.slug });

async function read(collection) {
    // Entries that share a date or an order number show in the order an editor made them.
    const [en, ne] = await Promise.all(
        ['en', 'ne'].map((locale) =>
            getEmDashCollection(collection, { locale, limit: 1000, orderBy: { created_at: 'asc' } }),
        ),
    );
    if (en.error) {
        throw en.error;
    }
    // A failed Nepali read costs the translation, not the page.
    const translations = new Map((ne.entries ?? []).map((entry) => [entry.data.translationGroup, row(entry)]));
    return en.entries.map((entry) => ({ en: row(entry), ne: translations.get(entry.data.translationGroup) }));
}

// An editor can empty one list on purpose. A CMS with no slides, events and calendar was never filled.
async function neverFilled() {
    const lists = await Promise.all(
        ['slides', 'events', 'calendar'].map((collection) => getEmDashCollection(collection, { limit: 1 })),
    );
    return lists.every(({ entries, error }) => !error && !entries.length);
}

/** All published entries of one collection, in the order the site shows them. */
export async function getContent(collection, url) {
    let pairs;
    try {
        pairs = await read(collection);
        if (!pairs.length && (await neverFilled())) {
            pairs = seedRows(seed, collection);
        }
    } catch (error) {
        console.error(`CMS read failed: ${collection}`, error);
        pairs = seedRows(seed, collection);
    }
    return shapeAll(collection, pairs, resizer(url));
}

/** One entry by its address, or undefined. A preview link from the CMS shows the draft. */
export async function getEntry(collection, slug, url) {
    try {
        let { entry, error } = await getEmDashEntry(collection, slug, { locale: 'en' });
        if (!entry && !error && url.searchParams.has('_preview')) {
            // A preview of a Nepali version has the Nepali slug in its address.
            const { translations } = await getTranslations(collection, slug);
            const english = translations.find(({ locale }) => locale === 'en')?.slug;
            if (english) {
                ({ entry, error } = await getEmDashEntry(collection, english, { locale: 'en' }));
            }
        }
        if (error) {
            throw error;
        }
        if (entry) {
            // The two versions can have different slugs, so the translation group finds the Nepali one.
            const { translations } = await getTranslations(collection, entry.data.id);
            const nepali = translations.find(({ locale }) => locale === 'ne')?.slug;
            const translated = nepali && (await getEmDashEntry(collection, nepali, { locale: 'ne' })).entry;
            const ne = translated?.data.locale === 'ne' ? row(translated) : undefined;
            const shown = await shapeEntry(collection, row(entry), ne, resizer(url));
            return canShow(collection, shown) ? shown : undefined;
        }
        if (!(await neverFilled())) {
            return undefined;
        }
    } catch (error) {
        console.error(`CMS read failed: ${collection}/${slug}`, error);
    }
    const pair = seedRows(seed, collection).find(({ en }) => en.slug === slug);
    return pair && shapeEntry(collection, pair.en, pair.ne);
}
