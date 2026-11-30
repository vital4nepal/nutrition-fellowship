import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { JoinForm } from './Join';
import { SectionTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Join Us';
const DESCRIPTION = 'Join the Nutrition Fellowship for Nepal. Tell us about yourself.';

/** /join. The join form on its own page. */
function JoinPage() {
    useDocumentTitle(TITLE, DESCRIPTION);

    return (
        <>
            <Link
                to="/"
                className={
                    'inline-flex min-h-11 items-center gap-2 font-semibold text-green ' + textLink
                }
            >
                <ArrowLeft size={18} aria-hidden="true" />
                Back to home
            </Link>
            <div className="mt-4 grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <SectionTitle as="h1" className="animate-rise">
                        {TITLE}
                    </SectionTitle>
                    <p
                        className={
                            'mt-4 max-w-[50ch] animate-rise text-sub text-ink ' +
                            '[animation-delay:100ms]'
                        }
                    >
                        Tell us about yourself. Your details go to the Nutrition Fellowship team.
                    </p>
                </div>
                <JoinForm className="md:max-w-form lg:col-span-6 lg:col-start-7 lg:max-w-none" />
            </div>
        </>
    );
}

export default JoinPage;
