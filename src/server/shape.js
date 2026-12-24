// Turns CMS rows into the shapes the components read. No Astro or EmDash import, so the tests run it in Node.
import { isDay, validDays, validTimes } from '../calendar/dates.js';

const isEmpty = (value) => value === null || value === undefined || value === '' || (Array.isArray(value) && !value.length);

// The address of an uploaded photo, or of a photo that ships with the site.
export const imageSrc = (image) =>
    image?.src || (image?.meta?.storageKey ? `/_emdash/api/media/file/${image.meta.storageKey}` : undefined);

/**
 * One photo. A photo that ships with the site lists its sizes in `meta.srcset`. An uploaded photo
 * gets its sizes from `resize`, which returns a srcset or undefined.
 */
async function photo(image, resize) {
    const src = imageSrc(image);
    if (!src) {
        return undefined;
    }
    const { srcset, thumb } = image.meta ?? {};
    return { src, srcSet: srcset ?? (await resize?.(image, src)), thumb: thumb ?? src, alt: image.alt || undefined };
}

const photos = async (rows, resize) =>
    (
        await Promise.all(
            (rows ?? []).map(async ({ image, ...row }) => {
                const shown = await photo(image, resize);
                return shown && { ...shown, ...row };
            }),
        )
    ).filter(Boolean);

const documents = (rows) =>
    (rows ?? []).map(({ title, description, file_url: file, kind, size }) => ({ title, description, file, kind, size }));
const links = (rows) => (rows ?? []).map(({ label, url: href }) => ({ label, href }));
const points = (rows) => (rows ?? []).map(({ text }) => text);

const CATEGORIES = {
    'Planning, policy and advocacy': 'policy',
    Conference: 'conference',
    'Nutrition or health day': 'day',
    'Other program': 'program',
};

/** One function per collection: a row in, the component's entry out. */
export const shapes = {
    slides: async (row, resize) => {
        const main = await photo(row.photo, resize);
        // A slide with an empty photo list or no video address shows its single photo.
        const tiles = row.kind === 'Four photos' ? await photos(row.photos, resize) : [];
        const video = row.kind === 'Video' && (row.video_mp4 || row.video_webm);
        return {
            name: row.slug,
            caption: row.caption,
            position: row.position,
            src: main?.src,
            srcSet: row.kind === 'Whole photo' ? undefined : main?.srcSet,
            focus: row.focus || undefined,
            portrait: row.kind === 'Whole photo',
            collage: tiles.length ? tiles : undefined,
            clip: video ? { mp4: row.video_mp4, webm: row.video_webm } : undefined,
            duration: row.seconds ? row.seconds * 1000 : undefined,
            action: row.link_url && row.link_label ? { label: row.link_label, href: row.link_url } : undefined,
        };
    },
    events: async (row, resize) => {
        const card = await photo(row.card_image, resize);
        const shown = await photos(row.photos, resize);
        return {
            id: row.slug,
            title: row.title,
            date: row.event_date,
            img: card?.src,
            imgSrcSet: card?.srcSet,
            summary: row.summary || undefined,
            pointsTitle: row.points_title,
            points: points(row.points),
            // A photo with a longer text stays on the screen long enough to read it.
            photos: shown.map((item) => (item.detail ? { ...item, duration: 7000 } : item)),
            documents: documents(row.documents),
            links: links(row.links),
        };
    },
    resources: async (row, resize) => ({
        id: row.slug,
        position: row.position,
        title: row.title,
        date: row.date_text || undefined,
        description: row.description,
        summary: row.summary || undefined,
        pointsTitle: row.points_title,
        points: points(row.points),
        cover: await photo(row.cover, resize),
        coverFocus: row.cover_focus || undefined,
        photos: await photos(row.photos, resize),
        slideshow: Boolean(row.slideshow),
        imageKind: row.photos_are_previews ? 'preview' : 'photo',
        documents: documents(row.documents),
        driveHref: row.drive_url || undefined,
    }),
    speakers: async (row, resize) => {
        const face = await photo(row.photo, resize);
        return {
            id: row.slug,
            position: row.position,
            name: row.name,
            role: row.role,
            org: row.organization,
            team: row.group === 'Team',
            photo: face?.src,
            photoSrcSet: face?.srcSet,
            focus: row.focus || undefined,
            zoom: row.zoom || undefined,
            bio: (row.bio ?? '').split(/\n\s*\n/).map((text) => text.trim()).filter(Boolean),
        };
    },
    calendar: async (row) => {
        const span = { start: row.start_date, end: row.end_date, from: row.start_time, to: row.end_time };
        // One time without the other, or times in the wrong order: the entry shows as an all-day entry.
        const timed = validTimes(span);
        const event = {
            id: row.slug,
            title: row.title,
            short: row.short_title,
            category: CATEGORIES[row.category] ?? 'program',
            start: span.start,
            end: span.end,
            from: timed ? span.from : undefined,
            to: timed ? span.to : undefined,
            tentative: row.dates_not_final ? true : undefined,
            timeframe: row.date_text,
            status: row.status_text,
            organization: row.organization,
            location: row.location,
            description: row.description,
            url: row.website,
            featured: row.featured ? true : undefined,
            logos: (await photos(row.logos)).map(({ src, alt }) => ({ src, alt: alt ?? '' })),
            links: links(row.links),
        };
        return Object.fromEntries(Object.entries(event).filter(([, value]) => !isEmpty(value)));
    },
    highlights: async (row, resize) => ({
        id: row.slug,
        position: row.position,
        topic: row.title,
        description: row.description,
        image: (await photo(row.image, resize))?.src,
        link: row.link_url,
    }),
    announcements: async (row) => ({ id: row.slug, title: row.title, date: row.date, description: row.description }),
};

const newest = (key) => (a, b) => b[key].localeCompare(a[key]);
const byPosition = (a, b) => (a.position ?? 0) - (b.position ?? 0);
export const orders = {
    slides: byPosition,
    resources: byPosition,
    speakers: byPosition,
    highlights: byPosition,
    events: newest('date'),
    announcements: newest('date'),
    calendar: (a, b) => a.start.localeCompare(b.start),
};

// The lists that hold a photo, a file or a link in each row, and what tells two rows apart.
const LISTS = { photos: (row) => imageSrc(row.image), documents: (row) => row.file_url, links: (row) => row.url };

const filledIn = (row) => Object.fromEntries(Object.entries(row).filter(([, value]) => !isEmpty(value)));

/**
 * The Nepali row over the English row. An empty Nepali field takes the English value, so a half-translated entry
 * stays whole. In a list, the English version decides which photos, files and links show, and the Nepali version
 * gives only the words. So a new file in the English version also shows on the Nepali page.
 */
function translate(en, ne) {
    const row = { ...en, ...filledIn(ne), slug: en.slug };
    for (const [field, key] of Object.entries(LISTS)) {
        if (en[field] || ne[field]) {
            const words = new Map((ne[field] ?? []).map((item) => [key(item), filledIn(item)]));
            row[field] = (en[field] ?? []).map((item) => ({ ...item, ...words.get(key(item)) }));
        }
    }
    return row;
}

// Joins the two languages of one entry. `ne` holds only the texts that have a Nepali version.
export async function shapeEntry(collection, en, ne, resize) {
    const entry = await shapes[collection](en, resize);
    if (!ne) {
        return entry;
    }
    const translated = await shapes[collection](translate(en, ne), resize);
    const changed = Object.entries(translated).filter(
        ([key, value]) => JSON.stringify(value) !== JSON.stringify(entry[key]),
    );
    return changed.length ? { ...entry, ne: Object.fromEntries(changed) } : entry;
}

/** The rows of seed/seed.json, in the form `shapeEntry` takes. */
export function seedRows(seed, collection) {
    const rows = seed.content[collection] ?? [];
    return rows
        .filter((row) => row.locale === 'en')
        .map((row) => {
            const ne = rows.find((other) => other.translationOf === row.id);
            return { en: { ...row.data, slug: row.slug }, ne: ne && { ...ne.data, slug: row.slug } };
        });
}

// The CMS checks one field at a time, so it accepts an entry that the site cannot show, such as month 13.
// That entry stays out, and the rest of the list shows.
const realDate = ({ date, ne }) => [date, ne?.date ?? date].every((value) => isDay(value?.slice(0, 10)));
const checks = {
    slides: ({ src, collage, clip }) => Boolean(src || collage || clip),
    calendar: ({ ne, ...entry }) => validDays(entry) && validDays({ ...entry, ...ne }),
    events: realDate,
    announcements: realDate,
};

export function canShow(collection, entry) {
    const ok = checks[collection]?.(entry) ?? true;
    if (!ok) {
        console.error(`CMS entry left out, its fields are not usable: ${collection}/${entry.id ?? entry.name}`);
    }
    return ok;
}

export async function shapeAll(collection, pairs, resize) {
    const entries = await Promise.all(pairs.map(({ en, ne }) => shapeEntry(collection, en, ne, resize)));
    return entries.filter((entry) => canShow(collection, entry)).sort(orders[collection]);
}
