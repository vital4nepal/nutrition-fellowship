import { email, emailHref } from '../data/site';
import { t, useLanguage } from '../i18n/index.js';

// The whole site while `maintenance` in src/data/site.js is true. Text and the contact email only.
// The server answers 200 here, so the layout adds a noindex meta.
export default function Maintenance() {
    useLanguage();

    return (
        <main id="main" className="grid min-h-screen place-items-center bg-paper px-4 text-center">
            <div>
                <h1 className="font-serif text-display font-semibold text-green">
                    {t('underMaintenance')}
                </h1>
                <p className="mt-4 text-body text-muted">{t('weAreUpdatingTheSitePleaseCheck')}</p>
                <p className="mt-2 text-body text-muted">
                    {t('ifYouHaveAnyQueriesPleaseContact')}{' '}
                    <a
                        href={emailHref}
                        className={
                            'font-semibold text-green underline underline-offset-4 ' +
                            'decoration-green/40 transition-colors hover:decoration-green'
                        }
                    >
                        {email}
                    </a>
                    .
                </p>
            </div>
        </main>
    );
}
