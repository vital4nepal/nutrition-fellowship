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
