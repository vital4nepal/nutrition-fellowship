import { localize, t, useLanguage } from '../i18n/index.js';
import { ArrowRight } from 'lucide-react';
import { Link } from './page';
import { BackLink, SectionTitle, groupTitleLink, useDocumentTitle } from './ui';


function ResourcesPage({ resources }) {
    useLanguage();
    useDocumentTitle(t('resources'), t('documentsAndPhotosFromOurMeetingsAnd'));

    return (
        <>
            <BackLink />
            <SectionTitle as="h1" className="mt-4 animate-rise">
                {t('resources')}
            </SectionTitle>
            <p
                className={
                    'mt-4 max-w-[60ch] animate-rise text-sub text-ink [animation-delay:100ms]'
                }
            >
                {t('documentsAndPhotosFromOurMeetingsAnd')}
            </p>

            <ul className="nf-stagger mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {resources.map(localize).map((resource, index) => (
                    <li key={resource.id}>
                        <Link
                            to={`/resources/${resource.id}`}
                            className={
                                'group flex h-full flex-col border border-line bg-surface ' +
                                'transition-colors hover:border-green'
                            }
                        >
                            <div
                                className={
                                    'aspect-[3/2] overflow-hidden border-b border-line bg-ink'
                                }
                            >
                                <img
                                    loading={index === 0 ? 'eager' : 'lazy'}
                                    fetchPriority={index === 0 ? 'high' : undefined}
                                    src={resource.cover?.thumb}
                                    srcSet={resource.cover?.srcSet}
                                    sizes={
                                        '(min-width: 1024px) 380px, (min-width: 768px) 48vw, ' +
                                        'calc(100vw - 34px)'
                                    }
                                    alt=""
                                    width={480}
                                    height={320}
                                    style={{ objectPosition: resource.coverFocus }}
                                    className={
                                        'h-full w-full object-cover transition-transform ' +
                                        'duration-500 group-hover:scale-[1.03]'
                                    }
                                />
                            </div>
                            <div className="flex flex-1 flex-col p-6">
                                <h2 className={`text-sub text-green ${groupTitleLink}`}>
                                    {resource.title}
                                </h2>
                                {resource.date && (
                                    <p className="mt-1 text-meta tabular-nums text-muted">
                                        {resource.date}
                                    </p>
                                )}
                                <p className="mt-3 text-body text-ink">{resource.description}</p>
                                <p
                                    className={
                                        'mt-auto flex items-center justify-between gap-4 pt-5 ' +
                                        'text-meta font-semibold text-green'
                                    }
                                >
                                    {`${resource.photos.length} ` +
                                        `${resource.imageKind}s, ` +
                                        `${resource.documents.length} documents`}
                                    <ArrowRight
                                        size={20}
                                        aria-hidden="true"
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                </p>
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default ResourcesPage;
