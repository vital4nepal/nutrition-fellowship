import en from '../../i18n/en.js';
import { t } from '../../i18n/index.js';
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
import InfoTip from '../components/ui/info-tip';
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
import { monthlyProgressInfo, cumulativeValuesInfo, annualTargetProgressInfo } from '../data/infoContent';
import { useIsMobile } from '../hooks/use-mobile';
import { axisLabel, axisTick, chartColors, tooltipStyle } from '../lib/chartColors';

// The monthly data uses the original English names as lookup keys.
const indicatorLabels = ['outputChildrenMeasured', 'outputAcuteMalnutrition', 'outputCounselingSessionsProvided', 'outputIfaTablets', 'outputPregnancyCounseling', 'outputPregnantWomenWeighed'];

const COLORS = [chartColors.strong, chartColors.neutral];

const Panel = ({ title, label, info, children }) => (
  <section className="border border-line bg-surface p-5 lg:p-6">
    <div className="mb-5 flex items-center gap-1">
      <h2 className="text-xl text-ink">{title}</h2>
      <InfoTip label={label}>{info}</InfoTip>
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
  usePageTitle(t('outputAnalysis'));
  const [selectedIndicator, setSelectedIndicator] = useState(en[indicatorLabels[0]]);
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
    { name: t('reached'), value: totalReached },
    { name: t('remaining'), value: Math.max(0, annualTarget - totalReached) },
  ];

  return (
    <PageWrapper title={t('outputAnalysis')}>
      <div className="space-y-8">
        <div className="w-full md:w-72">
          <Select value={selectedIndicator} onValueChange={setSelectedIndicator}>
            <SelectTrigger className="w-full" aria-label={t('indicator')}>
              <SelectValue placeholder={t('selectAnIndicator')} />
            </SelectTrigger>
            <SelectContent>
              {indicatorLabels.map((key) => (
                <SelectItem key={key} value={en[key]}>
                  {t(key)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Panel title={t('monthlyProgress')} label={t('monthlyProgressAlt')} info={monthlyProgressInfo}>
          <div className="h-[360px] lg:h-[400px]">
            <OutputChart
              data={data}
              title={t('monthlyProgress')}
              xAxisLabel={t('month')}
              yAxisLabel={t('value')}
              dataKey="month"
            />
          </div>
        </Panel>

        <Panel title={t('cumulativeValues')} label={t('cumulativeValuesAlt')} info={cumulativeValuesInfo}>
          <div className="h-[360px] lg:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart accessibilityLayer title="Cumulative Values" data={cumulativeData}margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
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
                  width={80}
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

        <Panel title={t('annualTargetProgress')} label={t('annualTargetProgressAlt')} info={annualTargetProgressInfo}>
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
                <span className="text-sm text-muted">{t('complete')}</span>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Stat label={t('annualTarget')} value={annualTarget.toLocaleString()} />
                <Stat label={t('monthlyTarget')} value={monthlyTarget.toLocaleString()} />
                <Stat label={t('totalReached')} value={totalReached.toLocaleString()} />
                <Stat label={t('remaining')} value={(annualTarget - totalReached).toLocaleString()} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border border-line bg-paper p-4">
                <div>
                  <h3 className="font-sans text-sm font-medium text-muted">{t('currentStatus')}</h3>
                  <div
                    className={`mt-1 inline-flex items-center gap-2 border px-3 py-1 text-sm font-medium ${
                      isOnTrack ? 'border-green text-green' : 'border-danger text-danger'
                    }`}
                  >
                    {isOnTrack ? <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> : <XCircle className="h-4 w-4" aria-hidden="true" />}
                    {isOnTrack ? t('onTrack') : t('offTrack')}
                  </div>
                </div>
                {!isOnTrack && (
                  <div className="flex items-center gap-2 text-danger">
                    <AlertCircle className="h-5 w-5" aria-hidden="true" />
                    <span className="text-sm font-medium">
                      {(100 - Number(percentageReached)).toFixed(1)}{t('behindTarget')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </PageWrapper>
  );
};

export default Output;
