import React, { useState } from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import OutputChart from '../components/charts/OutputChart';
import InfoButton from '../components/ui/info-button';
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { monthlyData } from '../data/monthlyData';
import Modal from '../components/ui/modal';
import { monthlyProgressInfo, cumulativeValuesInfo, annualTargetProgressInfo } from '../data/infoContent';
import { useIsMobile } from '../hooks/use-mobile';
import { axisLabel, axisTick, chartColors, tooltipStyle } from '../lib/chartColors';

const indicators = [
  'Children under five measured',
  'Acute malnutrition treatment',
  'Counseling sessions provided',
  'IFA tablets distributed',
  'Nutrition counseling (pregnant)',
  'Pregnant women weighed',
];

const COLORS = [chartColors.strong, chartColors.neutral];

const Panel = ({ title, label, onInfo, children }) => (
  <section className="border border-line bg-surface p-5 lg:p-6">
    <div className="mb-5 flex items-center gap-1">
      <h2 className="text-xl text-ink">{title}</h2>
      <InfoButton label={label} onClick={onInfo} />
    </div>
    {children}
  </section>
);

const Stat = ({ label, value }) => (
  <div className="border border-line bg-paper p-4">
    <h3 className="font-sans text-sm font-medium text-muted">{label}</h3>
    <p className="mt-1 font-serif text-2xl font-semibold text-ink">{value}</p>
  </div>
);

const Output = () => {
  usePageTitle('Output Analysis');
  const [selectedIndicator, setSelectedIndicator] = useState(indicators[0]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');
  const isMobile = useIsMobile();

  const data = monthlyData[selectedIndicator] || [];
  const cumulativeData = data.map((item, index) => ({
    month: item.month,
    value: data.slice(0, index + 1).reduce((sum, d) => sum + d.value, 0),
  }));

  const totalReached = cumulativeData[cumulativeData.length - 1]?.value || 0;
  const annualTarget = 150000;
  const monthlyTarget = 12500;
  const percentageReached = ((totalReached / annualTarget) * 100).toFixed(2);
  const isOnTrack = totalReached >= (annualTarget / 2);

  const pieData = [
    { name: 'Reached', value: totalReached },
    { name: 'Remaining', value: Math.max(0, annualTarget - totalReached) },
  ];

  const handleInfoClick = (content) => {
    setModalContent(content);
    setIsModalOpen(true);
  };

  return (
    <PageWrapper title="Output Analysis">
      <div className="space-y-8">
        <div className="w-full md:w-72">
          <Select value={selectedIndicator} onValueChange={setSelectedIndicator}>
            <SelectTrigger className="w-full" aria-label="Indicator">
              <SelectValue placeholder="Select an indicator" />
            </SelectTrigger>
            <SelectContent>
              {indicators.map((indicator) => (
                <SelectItem key={indicator} value={indicator}>
                  {indicator}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Panel title="Monthly Progress" label="monthly progress" onInfo={() => handleInfoClick(monthlyProgressInfo)}>
          <div className="h-[360px] lg:h-[400px]">
            <OutputChart
              data={data}
              title="Monthly Progress"
              xAxisLabel="Month"
              yAxisLabel="Value"
              dataKey="month"
            />
          </div>
        </Panel>

        <Panel title="Cumulative Values" label="cumulative values" onInfo={() => handleInfoClick(cumulativeValuesInfo)}>
          <div className="h-[360px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cumulativeData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke={chartColors.grid} />
                <XAxis
                  dataKey="month"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={{ stroke: chartColors.text }}
                  tickMargin={8}
                  height={56}
                  label={{ value: 'Month', position: 'insideBottom', ...axisLabel }}
                />
                <YAxis
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                  width={isMobile ? 64 : 80}
                  tickFormatter={(value) => value.toLocaleString()}
                  tickCount={isMobile ? 4 : 5}
                  label={{ value: 'Cumulative value', angle: -90, position: 'insideLeft', offset: 8, style: { textAnchor: 'middle' }, ...axisLabel }}
                />
                <Tooltip
                  {...tooltipStyle}
                  formatter={(value) => [value.toLocaleString(), 'Cumulative value']}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke={chartColors.strong}
                  strokeWidth={2.5}
                  dot={{ fill: chartColors.strong, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="Annual Target Progress" label="annual target progress" onInfo={() => handleInfoClick(annualTargetProgressInfo)}>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="relative h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={95}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={entry.name} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} formatter={(value) => value.toLocaleString()} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-serif text-2xl font-semibold text-ink">{percentageReached}%</span>
                <span className="text-sm text-muted">Complete</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Stat label="Annual Target" value={annualTarget.toLocaleString()} />
                <Stat label="Monthly Target" value={monthlyTarget.toLocaleString()} />
                <Stat label="Total Reached" value={totalReached.toLocaleString()} />
                <Stat label="Remaining" value={(annualTarget - totalReached).toLocaleString()} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper p-4">
                <div>
                  <h3 className="font-sans text-sm font-medium text-muted">Current Status</h3>
                  <div
                    className={`mt-1 inline-flex items-center gap-2 border px-3 py-1 text-sm font-medium ${
                      isOnTrack ? 'border-green text-green' : 'border-danger text-danger'
                    }`}
                  >
                    {isOnTrack ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}
                    {isOnTrack ? 'On Track' : 'Off Track'}
                  </div>
                </div>
                {!isOnTrack && (
                  <div className="flex items-center gap-2 text-danger">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                    <span className="text-sm font-medium">
                      {(100 - Number(percentageReached)).toFixed(1)}% behind target
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <p className="text-muted">{modalContent}</p>
      </Modal>
    </PageWrapper>
  );
};

export default Output;
