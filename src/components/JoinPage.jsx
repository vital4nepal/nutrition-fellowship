import { t, useLanguage } from '../i18n/index.js';
import { JoinForm } from './Join';
import { BackLink, SectionTitle, useDocumentTitle } from './ui';


/** /join. The join form on its own page. */
function JoinPage() {
    useLanguage();
    useDocumentTitle(t('joinUs'), t('joinTheNutritionFellowshipForNepalTell'));

    return (
        <>
            <BackLink />
            <div className="mt-4 grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <SectionTitle as="h1" className="animate-rise">
                        {t('joinUs')}
                    </SectionTitle>
                    <p
                        className={
                            'mt-4 max-w-[50ch] animate-rise text-sub text-ink ' +
                            '[animation-delay:100ms]'
                        }
                    >
                        {t('tellUsAboutYourselfYourDetailsGo')}
                    </p>
                </div>
                <JoinForm className="md:max-w-form lg:col-span-6 lg:col-start-7 lg:max-w-none" />
            </div>
        </>
    );
}

export default JoinPage;
