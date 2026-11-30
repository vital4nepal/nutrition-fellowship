import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import IndicatorChart from '../components/charts/IndicatorChart';
import { getMonthlySeries } from '../data/monthlyIndicators';
import MetricCard from '../components/charts/MetricCard';
import ProgressBar from '../components/charts/ProgressBar';
import InfoButton from '../components/ui/info-button';
import Modal from '../components/ui/modal';
import { childNutritionInfo, maternalNutritionInfo } from '../data/infoData';
import { useData } from '../context/DataContext';

const highlights = [
  'March 2023 data now available',
  'Q1 2023 nutrition indicators updated',
  'Coverage expanded to 77 districts',
  'Enhanced district-level reporting system',
  'Improved data quality measures in place',
];

const completion = [
  { label: 'Data Completion', percent: 85 },
  { label: 'Target Achievement', percent: 62 },
];

const SectionHeading = ({ children, label, onInfo }) => (
  <div className="mb-5 flex items-center gap-1">
    <h2 className="text-xl text-green lg:text-2xl">{children}</h2>
    <InfoButton label={label} onClick={onInfo} />
  </div>
);

const Index = () => {
  usePageTitle('Dashboard Home');
  const { inputMetrics, impactMetrics } = useData();

  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [modalContent, setModalContent] = React.useState('');

  const openInfo = (content) => {
    setModalContent(content);
    setIsModalOpen(true);
  };

  return (
    <PageWrapper>
      <div className="space-y-12">
        <section className="max-w-3xl space-y-4">
          <h1 className="text-2xl text-green lg:text-3xl">NutriPulse Nepal</h1>
          <p className="text-muted">
            NutriPulse Nepal is a cutting-edge online dashboard offering real-time insights into Nepal's key nutrition indicators, from impact and outcomes to outputs and interventions. By tracking performance and trends, and highlighting areas needing attention, it empowers policymakers and practitioners to drive data-informed, accountable actions for nutrition improvements.
          </p>
          <p className="text-muted">Key features include:</p>
          <ul className="list-disc space-y-1 pl-5 text-muted marker:text-green">
            <li>Monitoring of essential child nutrition indicators</li>
            <li>Tracking of crucial maternal health metrics</li>
            <li>Regional performance analysis across provinces</li>
            <li>Progress tracking towards national health goals</li>
            <li>Direct communication channel with health authorities</li>
          </ul>
        </section>

        <section className="border-t border-line pt-10">
          <SectionHeading label="child nutrition indicators" onInfo={() => openInfo(childNutritionInfo)}>
            Child Nutrition Indicators
          </SectionHeading>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <IndicatorChart title="Weight & Height Measured" data={getMonthlySeries('Weight & Height Measured')} />
            <IndicatorChart title="Treated for Malnutrition" data={getMonthlySeries('Treated for Malnutrition')} />
            <IndicatorChart title="Counseling Sessions" data={getMonthlySeries('Counseling Sessions')} />
          </div>
        </section>

        <div className="grid grid-cols-1 gap-x-8 gap-y-12 border-t border-line pt-10 lg:grid-cols-12">
          <section className="lg:col-span-8">
            <SectionHeading label="maternal nutrition indicators" onInfo={() => openInfo(maternalNutritionInfo)}>
              Maternal Nutrition Indicators
            </SectionHeading>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <IndicatorChart title="IFA During ANC" data={getMonthlySeries('IFA During ANC')} />
              <IndicatorChart title="Nutrition Counseling" data={getMonthlySeries('Nutrition Counseling')} />
              <IndicatorChart title="Weight Monitoring" data={getMonthlySeries('Weight Monitoring')} />
            </div>
          </section>

          <section className="lg:col-span-4">
            <h2 className="mb-5 text-xl text-green lg:text-2xl">Monthly Highlights</h2>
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
          <SectionHeading label="impact indicators" onInfo={() => openInfo(childNutritionInfo)}>
            Impact Indicators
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
          <SectionHeading label="input indicators" onInfo={() => openInfo(childNutritionInfo)}>
            Input Indicators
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

        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <p className="whitespace-pre-line text-muted">{modalContent}</p>
        </Modal>
      </div>
    </PageWrapper>
  );
};

export default Index;
