import { t } from '../i18n/index.js';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { MessageForm } from './Thoughts';
import { Section, SectionTitle, primaryButton } from './ui';

const fields = [
    { name: 'name', get label() { return t('fullName'); }, type: 'text', autoComplete: 'name' },
    { name: 'email', get label() { return t('emailAddress'); }, type: 'email', autoComplete: 'email' },
    { name: 'country', get label() { return t('country'); }, type: 'text', autoComplete: 'country-name' },
    {
        name: 'role',
        get label() { return t('iAmA'); },
        type: 'select',
        options: ['Student', 'Professional', 'Organization'],
    },
    {
        name: 'message',
        get label() { return t('whyWouldYouLikeToJoin'); },
        type: 'textarea',
        maxLength: 500,
        get placeholder() { return t('aBriefParagraphIsEnough'); },
    },
];

export function JoinForm({ className }) {
    return (
        <MessageForm
            fields={fields}
            idPrefix="join"
            subject="New join request from the website"
            submitLabel={t('joinTheFellowship')}
            sentText={t('thankYouWeReceivedYourDetails')}
            className={className}
        />
    );
}

export function JoinBand() {
    return (
        <Section name="join" id="join" className="flex flex-wrap items-center justify-between gap-6">
            <div>
                <SectionTitle>{t('joinUs')}</SectionTitle>
                <p className="mt-3 max-w-[50ch] text-body text-muted">
                    {t('bePartOfTheNutritionFellowshipFor')}
                </p>
            </div>
            <Link to="/join" className={`${primaryButton} inline-flex items-center gap-2`}>
                {t('joinTheFellowship')}
                <ArrowRight size={18} aria-hidden="true" />
            </Link>
        </Section>
    );
}
