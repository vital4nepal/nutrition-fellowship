import { t } from '../../i18n/index.js';
import React, { useState } from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import OutputChart from '../components/charts/OutputChart';
import InfoTip from '../components/ui/info-tip';
import { historicalData } from '../data/historicalData';
import { whaTargets } from '../data/whaTargets';
import { whaTargetsInfo, indicatorDetailsInfo } from '../data/infoContent';

const START_YEAR = historicalData.stunting[0].year;

const tabs = [
  { value: 'stunting', get label() { return t('stunting'); } },
  { value: 'wasting', get label() { return t('wasting'); } },
  { value: 'anemia', get label() { return t('anemia'); } },
  { value: 'breastfeeding', get label() { return t('breastfeeding'); } },
];

// Share of the distance from the start value to the target that is covered.
// The sign of (target - start) handles both lower-is-better and higher-is-better.
const progressShare = (start, current, target) =>
  Math.min(Math.max(((current - start) / (target - start)) * 100, 0), 100);

const ProgressBar = ({ start, current, target }) => {
  const percentage = progressShare(start, current, target);

  return (
    <div className="space-y-3">
      <p>
        <span className="font-semibold">{Math.round(percentage)}%</span> of the way from the {START_YEAR} value to the 2030 target
      </p>
      <div className="h-4 border border-line bg-surface">
        <div
          className="h-full bg-chart-pos-strong transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 text-sm text-muted">
        <span>{START_YEAR}: {start}%</span>
        <span className="font-medium text-ink">{t('now')} {current}%</span>
        <span>{t('target2030')} {target}%</span>
      </div>
    </div>
  );
};

const Panel = ({ title, label, info, children }) => (
  <section className="border border-line bg-surface p-5 lg:p-6">
    <div className="mb-5 flex items-center gap-1">
      <h2 className="text-xl text-ink">{title}</h2>
      {info && <InfoTip label={label}>{info}</InfoTip>}
    </div>
    {children}
  </section>
);

const Impact = () => {
  usePageTitle(t('impactAnalysis'));
  const [activeTab, setActiveTab] = useState('stunting');

  const getProgressData = (tab) => {
    const row = whaTargets.find((t) => t.indicator.toLowerCase() === tab) ?? whaTargets[0];
    const series = historicalData[row.indicator.toLowerCase()];
    return { start: series[0].value, current: row.current, target: row.target2030 };
  };

  const offTrack = whaTargets.filter((t) => t.status !== 'On Track');
  const onTrack = whaTargets.filter((t) => t.status === 'On Track');

  return (
    <PageWrapper title={t('impactAnalysis')}>
      <div className="space-y-8">
        <Panel title={t('whaTargetsOnNutrition')} label={t('whaTargets')} info={whaTargetsInfo}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('indicator')}</TableHead>
                <TableHead className="text-right">{t('target2030Alt')}</TableHead>
                <TableHead className="text-right">{t('current')}</TableHead>
                <TableHead className="text-right">{t('annualRateOfReduction')}</TableHead>
                <TableHead className="text-right">{t('requiredRate')}</TableHead>
                <TableHead className="text-right">{t('statusAlt')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {whaTargets.map((target) => (
                <TableRow key={target.indicator}>
                  <TableCell className="font-medium">{target.indicator}</TableCell>
                  <TableCell className="text-right">{target.target2030}%</TableCell>
                  <TableCell className="text-right">{target.current}%</TableCell>
                  <TableCell className="text-right">{target.annualReduction}%</TableCell>
                  <TableCell className="text-right">{target.requiredReduction}%</TableCell>
                  <TableCell className="text-right">
                    <span className={target.status === 'On Track' ? 'font-medium text-green' : 'font-medium text-danger'}>
                      {target.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>

        <Panel title={t('indicatorDetails')} label={t('indicatorDetailsAlt')} info={indicatorDetailsInfo}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList aria-label={t('indicator')}>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <div className="flex w-full flex-col gap-6 md:flex-row">
                  <div className="flex min-w-0 flex-1 flex-col border border-line bg-paper p-5">
                    <h3 className="mb-6 text-lg text-ink">{t('currentProgress')}</h3>
                    {/* The bar sits in the middle of the card, level with the trend chart beside it. */}
                    <div className="flex flex-1 flex-col justify-center">
                      <ProgressBar {...getProgressData(tab.value)} />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 border border-line bg-paper p-5">
                    <h3 className="mb-4 text-lg text-ink">{t('historicalTrend')}</h3>
                    <div className="h-[280px]">
                      <OutputChart
                        data={historicalData[tab.value]}
                        dataKey="year"
                        title={tab.label}
                        xAxisLabel="Year"
                        yAxisLabel="Value (%)"
                        barSize={40}
                      />
                    </div>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </Panel>

        <Panel title={t('remarks')}>
          <ul className="list-disc space-y-2 pl-5 text-muted marker:text-green">
            <li>All four indicators have moved toward their 2030 targets since {START_YEAR}</li>
            <li>On Track: {onTrack.map((t) => t.indicator).join(', ')}</li>
            {offTrack.map((t) => (
              <li key={t.indicator}>
                Off Track: {t.indicator} annual rate is {t.annualReduction}%, required rate is {t.requiredReduction}%
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </PageWrapper>
  );
};

export default Impact;
