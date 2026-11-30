import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';
import { email, emailHref } from '../data/site';
import { ThoughtsForm } from './Thoughts';
import { SectionTitle, textLink, useDocumentTitle } from './ui';

const TITLE = 'Contact Us';
const DESCRIPTION = 'Send a question or feedback to the Nutrition Fellowship for Nepal team.';

/** /contact. The same message form as the home page, with the email address beside it. */
function ContactPage() {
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
                        We would love to hear feedback and questions from you.
                    </p>
                    <a
                        href={emailHref}
                        className={`mt-6 inline-flex min-h-11 items-center gap-2 font-semibold ${textLink}`}
                    >
                        <Mail size={18} aria-hidden="true" />
                        {email}
                    </a>
                </div>
                <ThoughtsForm className="md:max-w-form lg:col-span-6 lg:col-start-7 lg:max-w-none" />
            </div>
        </>
    );
}

export default ContactPage;
