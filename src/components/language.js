import { t, useLanguage, setLanguage } from '../i18n/index.js';

export { useLanguage, setLanguage };

/** The नेपाली | English switch. */
export function LanguageSwitch({ className = '' }) {
    const language = useLanguage();
    return (
        <div role="group" aria-label={t('language')} className={'flex border border-green ' + className}>
            {[
                ['bs', 'नेपाली'],
                ['ad', 'English'],
            ].map(([value, text]) => (
                <button
                    key={value}
                    type="button"
                    aria-pressed={language === value}
                    onClick={() => setLanguage(value)}
                    className={
                        'min-h-11 px-3 text-ui font-semibold ' +
                        (language === value ? 'bg-green text-surface' : 'text-green hover:bg-paper')
                    }
                >
                    {text}
                </button>
            ))}
        </div>
    );
}
