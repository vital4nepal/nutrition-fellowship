import { t } from '../../i18n/index.js';
import React from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { Mail, MapPin } from 'lucide-react';
import { email } from '../../data/site';

const whatWeDo = [
  {
    get title() { return t('dataIntegration'); },
    get text() { return t('dataCoverage'); },
  },
  {
    get title() { return t('analysisInsights'); },
    get text() { return t('dataInsights'); },
  },
  {
    get title() { return t('capacityBuilding'); },
    get text() { return t('localCapacity'); },
  },
];

const Section = ({ title, children }) => (
  <section className="border-t border-line pt-8">
    <h2 className="mb-5 text-xl text-green lg:text-2xl">{title}</h2>
    {children}
  </section>
);

const About = () => {
  usePageTitle(t('aboutUs'));
  return (
    <PageWrapper title={t('aboutUs')}>
      <div className="max-w-4xl space-y-10">
        <Section title={t('ourMission')}>
          <p className="mb-6 text-muted">
            {t('dashboardMission')}
          </p>
          <h2 className="mb-3 text-xl text-green lg:text-2xl">{t('ourVision')}</h2>
          <p className="text-muted">
            {t('dashboardVision')}
          </p>
        </Section>

        <Section title={t('whatWeDo')}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {whatWeDo.map(({ title, text }) => (
              <div key={title} className="border border-line bg-surface p-5">
                <h3 className="mb-2 text-lg text-ink">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title={t('contactUs')}>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-green" aria-hidden="true" />
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">{t('email')}</h3>
                <p className="text-muted">{email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-green" aria-hidden="true" />
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">{t('address')}</h3>
                <p className="text-muted">{t('kathmanduNepal')}</p>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </PageWrapper>
  );
};

export default About;
