import { Suspense, lazy } from 'react';
import { useParams } from 'react-router-dom';
import { chapterPages } from '../data/chapterPages';
import { chapters } from '../data/site';
import NotFound from './NotFound';
import { BackLink, SectionTitle, useDocumentTitle } from './ui';

// Lazy, so the home page does not load Leaflet and the border data.
const ChapterMap = lazy(() => import('./ChapterMap'));

const names = Object.fromEntries(chapters.map(({ id, label }) => [id, label]));

/** /chapters/:id. An unknown id shows the 404 page. */
export default function ChapterPage() {
    const { id } = useParams();
    const known = id in chapterPages;
    const label = names[id];
    useDocumentTitle(
        known && `${label} Chapter`,
        `The ${label} Chapter of the Nutrition Fellowship: coming soon.`
    );

    if (!known) {
        return <NotFound />;
    }
    return (
        <article>
            <BackLink />
            <SectionTitle as="h1" className="mt-4">
                {label} Chapter
            </SectionTitle>
            <p className="mt-4 text-sub text-ink">Coming soon.</p>
            {/* The frame holds the map height before it loads, so nothing below moves. */}
            <div className="mt-8 h-[60svh] min-h-[22rem] border border-line bg-paper lg:h-[70vh]">
                <Suspense fallback={null}>
                    <ChapterMap id={id} label={label} />
                </Suspense>
            </div>
        </article>
    );
}
