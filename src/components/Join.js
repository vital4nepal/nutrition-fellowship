import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MessageForm } from './Thoughts';
import { Section, SectionTitle, primaryButton } from './ui';

const fields = [
    { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name' },
    { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' },
    { name: 'country', label: 'Country', type: 'text', autoComplete: 'country-name' },
    {
        name: 'role',
        label: 'I am a',
        type: 'select',
        options: ['Student', 'Professional', 'Organization'],
    },
    {
        name: 'message',
        label: 'Why would you like to join?',
        type: 'textarea',
        maxLength: 500,
        placeholder: 'A brief paragraph is enough.',
    },
];

/** The join form: its details go to the team by mail. */
export function JoinForm({ className }) {
    return (
        <MessageForm
            fields={fields}
            idPrefix="join"
            subject="New join request from the website"
            submitLabel="Join the Fellowship"
            sentText="Thank you. We received your details."
            className={className}
        />
    );
}

/** A short "Join us" band with a link to /join. */
export function JoinBand() {
    return (
        <Section name="join" id="join" className="flex flex-wrap items-center justify-between gap-6">
            <div>
                <SectionTitle>Join Us</SectionTitle>
                <p className="mt-3 max-w-[50ch] text-body text-muted">
                    Be part of the Nutrition Fellowship for Nepal.
                </p>
            </div>
            <Link to="/join" className={`${primaryButton} inline-flex items-center gap-2`}>
                Join the Fellowship
                <ArrowRight size={18} aria-hidden="true" />
            </Link>
        </Section>
    );
}

/** The "Join us" section: a short form whose details go to the team by mail. */
function Join() {
    return (
        <Section name="join" id="join" className="grid gap-8 lg:grid-cols-12">
            <div
                className={
                    'lg:sticky lg:top-[calc(var(--nf-header-h)+32px)] lg:col-span-5 ' +
                    'lg:self-start'
                }
            >
                <SectionTitle>Join Us</SectionTitle>
                <p className="mt-3 text-body text-muted">
                    Tell us about yourself. Your details go to the Nutrition Fellowship team.
                </p>
            </div>
            <JoinForm className="md:max-w-form lg:col-span-6 lg:col-start-7 lg:max-w-none" />
        </Section>
    );
}

export default Join;
