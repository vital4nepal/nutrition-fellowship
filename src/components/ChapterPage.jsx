import { t, useLanguage } from '../i18n/index.js';
import { Suspense, lazy, useEffect, useState } from 'react';
import { chapters } from '../data/site';
import ErrorBoundary from './ErrorBoundary';
import NotFound from './NotFound';
import { BackLink, SectionTitle, useDocumentTitle } from './ui';

// Lazy, so the home page does not load Leaflet and the border data.
const ChapterMap = lazy(() => import('./ChapterMap'));

/** /chapters/:id. An unknown id shows the 404 page. */
export default function ChapterPage({ id }) {
    return (
        <ErrorBoundary>
            <Chapter id={id} />
        </ErrorBoundary>
    );
}

function Chapter({ id }) {
    useLanguage();
    // Leaflet needs a window, so the map never renders on the server.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const label = chapters.find((chapter) => chapter.id === id)?.label;
    useDocumentTitle(
        label && `${label} ${t('chapter')}`,
        t('chapterDescription').replace('{country}', label)
    );

    if (!label) {
        return <NotFound />;
    }
    return (
        <article>
            <BackLink />
            <SectionTitle as="h1" className="mt-4">
                {label} {t('chapter')}
            </SectionTitle>
            <p className="mt-4 text-sub text-ink">{t('comingSoon')}</p>
            {/* The frame holds the map height before it loads, so nothing below moves. */}
            <div className="mt-8 h-[60svh] min-h-[22rem] border border-line bg-paper lg:h-[70vh]">
                {mounted && (
                    <Suspense fallback={null}>
                        <ChapterMap id={id} label={label} />
                    </Suspense>
                )}
            </div>
        </article>
    );
}
