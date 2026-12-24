// Turns CMS rows into the shapes the components read. No Astro or EmDash import, so the tests run it in Node.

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
        return {
            name: row.slug,
            caption: row.caption,
            position: row.position,
            src: main?.src,
            srcSet: row.kind === 'Whole photo' ? undefined : main?.srcSet,
            focus: row.focus || undefined,
            portrait: row.kind === 'Whole photo',
            collage: row.kind === 'Four photos' ? await photos(row.photos, resize) : undefined,
            clip: row.kind === 'Video' ? { mp4: row.video_mp4, webm: row.video_webm } : undefined,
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
        const event = {
            id: row.slug,
            title: row.title,
            short: row.short_title,
            category: CATEGORIES[row.category] ?? 'program',
            start: row.start_date,
            end: row.end_date,
            from: row.start_time,
            to: row.end_time,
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

// Joins the two languages of one entry. `ne` holds only the texts that have a Nepali version.
export async function shapeEntry(collection, en, ne, resize) {
    const entry = await shapes[collection](en, resize);
    if (!ne) {
        return entry;
    }
    // An empty Nepali field takes the English value before the shape, so a half-translated entry stays whole.
    const filled = { ...en, ...Object.fromEntries(Object.entries(ne).filter(([, value]) => !isEmpty(value))), slug: en.slug };
    const translated = await shapes[collection](filled, resize);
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

export const shapeAll = async (collection, pairs, resize) =>
    (await Promise.all(pairs.map(({ en, ne }) => shapeEntry(collection, en, ne, resize)))).sort(orders[collection]);
