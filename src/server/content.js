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

// One version of an entry by its slug or id. EmDash can answer with the other language, which does not count.
async function readVersion(collection, slug, locale) {
    const { entry, error } = await getEmDashEntry(collection, slug, { locale });
    if (error) {
        throw error;
    }
    return entry?.data.locale === locale ? entry : undefined;
}

// The two versions can have different slugs, so the translation group finds the other one. `address` is its
// published slug: in the edit mode of the CMS, the entry itself can hold a slug that is not published yet.
async function readOther(collection, entry, locale) {
    const { translations, error } = await getTranslations(collection, entry.data.id);
    if (error) {
        throw error;
    }
    const other = translations.find((version) => version.locale === locale);
    const found = other && (await readVersion(collection, other.slug, locale));
    return found && { ...found, address: other.slug };
}

const notFound = () => ({ response: new Response(null, { status: 404 }) });

/**
 * The entry of a page, as `{ entry }`, or the `{ response }` that the page returns in its place.
 * A preview link from the CMS shows the draft.
 */
export async function openEntry(collection, { params, url }) {
    const slug = params.id;
    let failed = false;
    try {
        let en = await readVersion(collection, slug, 'en');
        let ne;
        if (en) {
            // A failed Nepali read costs the translation, not the page.
            ne = await readOther(collection, en, 'ne').catch((error) => {
                console.error(`CMS read failed: ${collection}/${slug} in Nepali`, error);
            });
        } else {
            ne = await readVersion(collection, slug, 'ne');
            en = ne && (await readOther(collection, ne, 'en'));
            if (en && !url.searchParams.has('_preview')) {
                const address = `/${collection}/${encodeURIComponent(en.address)}`;
                return { response: new Response(null, { status: 302, headers: { Location: address } }) };
            }
        }
        if (en) {
            const entry = await shapeEntry(collection, row(en), ne && row(ne), resizer(url));
            return canShow(collection, entry) ? { entry } : notFound();
        }
        if (!(await neverFilled())) {
            return notFound();
        }
    } catch (error) {
        console.error(`CMS read failed: ${collection}/${slug}`, error);
        failed = true;
    }
    const pair = seedRows(seed, collection).find(({ en }) => en.slug === slug);
    if (pair) {
        return { entry: await shapeEntry(collection, pair.en, pair.ne) };
    }
    // The page may exist, so a search engine must not drop it. src/pages/500.astro shows.
    return failed ? { response: new Response(null, { status: 500 }) } : notFound();
}
