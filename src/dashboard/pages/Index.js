import { t } from '../../i18n/index.js';
import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import IndicatorChart from '../components/charts/IndicatorChart';
import { childIndicators, maternalIndicators } from '../data/outputData';
import MetricCard from '../components/charts/MetricCard';
import ProgressBar from '../components/charts/ProgressBar';
import InfoTip from '../components/ui/info-tip';
import {
  childNutritionInfo,
  maternalNutritionInfo,
  impactIndicatorsInfo,
  inputIndicatorsInfo,
} from '../data/infoData';
import { useData } from '../context/DataContext';

// The names are the keys of the data, so only the chart title is translated.
const chartTitles = {
  'Weight & Height Measured': 'weightHeightMeasured',
  'Treated for Malnutrition': 'treatedForMalnutrition',
  'Counseling Sessions': 'counselingSessions',
  'IFA During ANC': 'ifaDuringANC',
  'Nutrition Counseling': 'nutritionCounseling',
  'Weight Monitoring': 'weightMonitoring',
};

const highlights = [
  'March 2023 data now available',
  'Q1 2023 nutrition indicators updated',
  'Coverage expanded to 77 districts',
  'Enhanced district-level reporting system',
  'Improved data quality measures in place',
];

const completion = [
  { get label() { return t('dataCompletion'); }, percent: 85 },
  { get label() { return t('targetAchievement'); }, percent: 62 },
];

const SectionHeading = ({ children, label, info }) => (
  <div className="mb-5 flex items-center gap-1">
    <h2 className="text-xl text-green lg:text-2xl">{children}</h2>
    <InfoTip label={label}>{info}</InfoTip>
  </div>
);

const Index = () => {
  usePageTitle(t('dashboardHome'));
  const { series, inputMetrics, impactMetrics } = useData();

  return (
    <PageWrapper>
      <div className="space-y-12">
        <section className="max-w-3xl space-y-4">
          <h1 className="text-2xl text-green lg:text-3xl">NutriPulse Nepal ({t('demoData')})</h1>
          <p className="text-muted">
            {t('dashboardIntro')}
          </p>
          <p className="text-muted">{t('keyFeaturesInclude')}</p>
          <ul className="list-disc space-y-1 pl-5 text-muted marker:text-green">
            <li>{t('monitoringOfEssentialChildNutritionIndicators')}</li>
            <li>{t('trackingOfCrucialMaternalHealthMetrics')}</li>
            <li>{t('regionalPerformanceAnalysisAcrossProvinces')}</li>
            <li>{t('progressTrackingTowardsNationalHealthGoals')}</li>
            <li>{t('directCommunicationChannelWithHealthAuthorities')}</li>
          </ul>
        </section>

        <section className="border-t border-line pt-10">
          <SectionHeading label={t('childNutritionIndicators')} info={childNutritionInfo}>
            {t('childNutritionIndicatorsAlt')}
          </SectionHeading>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {childIndicators.map((name) => (
              <IndicatorChart key={name} title={t(chartTitles[name])} data={series[name]} />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 border-t border-line pt-10 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <SectionHeading label={t('maternalNutritionIndicators')} info={maternalNutritionInfo}>
              {t('maternalNutritionIndicatorsAlt')}
            </SectionHeading>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {maternalIndicators.map((name) => (
                <IndicatorChart key={name} title={t(chartTitles[name])} data={series[name]} />
              ))}
            </div>
          </section>

          <section className="lg:col-span-4">
            <h2 className="mb-5 text-xl text-green lg:text-2xl">{t('monthlyHighlights')}</h2>
            <ul className="space-y-3 border border-line bg-surface p-5 text-muted">
              {highlights.map((text) => (
                <li key={text} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-green" aria-hidden="true" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-4">
              {completion.map(({ label, percent }) => (
                <div key={label}>
                  <div className="mb-1 flex justify-between text-sm text-muted">
                    <span>{label}</span>
                    <span>{percent}%</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={label}
                    aria-valuenow={percent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-3 border border-line bg-paper"
                  >
                    <div className="h-full bg-chart-pos-strong" style={{ width: `${percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="border-t border-line pt-10">
          <SectionHeading label={t('impactIndicators')} info={impactIndicatorsInfo}>
            {t('impactIndicatorsAlt')}
          </SectionHeading>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {impactMetrics.map((metric) => (
              <div key={metric.label} className="border border-line bg-surface p-5">
                <ProgressBar
                  label={metric.label}
                  current={metric.current}
                  target={metric.target}
                  isReduction={metric.label.toLowerCase().includes('prevalence')}
                />
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-line pt-10">
          <SectionHeading label={t('inputIndicators')} info={inputIndicatorsInfo}>
            {t('inputIndicatorsAlt')}
          </SectionHeading>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {inputMetrics.map((metric) => (
              <MetricCard
                key={metric.title}
                title={metric.title}
                value={metric.value}
                subtitle={`${metric.percentage} (${metric.value} out of ${metric.total})`}
              />
            ))}
          </div>
        </section>
      </div>
    </PageWrapper>
  );
};

export default Index;
