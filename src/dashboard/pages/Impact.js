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
import InfoButton from '../components/ui/info-button';
import { historicalData } from '../data/historicalData';
import { whaTargets } from '../data/whaTargets';
import Modal from '../components/ui/modal';
import { whaTargetsInfo, indicatorDetailsInfo } from '../data/infoContent';

const START_YEAR = historicalData.stunting[0].year;

const tabs = [
  { value: 'stunting', label: 'Stunting' },
  { value: 'wasting', label: 'Wasting' },
  { value: 'anemia', label: 'Anemia' },
  { value: 'breastfeeding', label: 'Breastfeeding' },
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
      <div className="relative h-4 border border-line bg-surface">
        <div
          className="h-full bg-chart-pos-strong transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
        <div className="absolute -top-1 -bottom-1 right-0 w-0.5 bg-ink" aria-hidden="true" />
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 text-sm text-muted">
        <span>{START_YEAR}: {start}%</span>
        <span className="font-medium text-ink">Now: {current}%</span>
        <span>Target 2030: {target}%</span>
      </div>
    </div>
  );
};

const Panel = ({ title, label, onInfo, children }) => (
  <section className="border border-line bg-surface p-5 lg:p-6">
    <div className="mb-5 flex items-center gap-1">
      <h2 className="text-xl text-ink">{title}</h2>
      {onInfo && <InfoButton label={label} onClick={onInfo} />}
    </div>
    {children}
  </section>
);

const Impact = () => {
  usePageTitle('Impact Analysis');
  const [activeTab, setActiveTab] = useState('stunting');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState('');

  const getProgressData = (tab) => {
    const row = whaTargets.find((t) => t.indicator.toLowerCase() === tab) ?? whaTargets[0];
    const series = historicalData[row.indicator.toLowerCase()];
    return { start: series[0].value, current: row.current, target: row.target2030 };
  };

  const offTrack = whaTargets.filter((t) => t.status !== 'On Track');
  const onTrack = whaTargets.filter((t) => t.status === 'On Track');

  const handleInfoClick = (content) => {
    setModalContent(content);
    setIsModalOpen(true);
  };

  return (
    <PageWrapper title="Impact Analysis">
      <div className="space-y-8">
        <Panel title="WHA Targets on Nutrition" label="WHA targets" onInfo={() => handleInfoClick(whaTargetsInfo)}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Indicator</TableHead>
                <TableHead className="text-right">Target 2030</TableHead>
                <TableHead className="text-right">Current</TableHead>
                <TableHead className="text-right">Annual Rate of Reduction</TableHead>
                <TableHead className="text-right">Required Rate</TableHead>
                <TableHead className="text-right">Status</TableHead>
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

        <Panel title="Indicator Details" label="indicator details" onInfo={() => handleInfoClick(indicatorDetailsInfo)}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList aria-label="Indicator">
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <div className="flex w-full flex-col gap-6 md:flex-row">
                  <div className="min-w-0 flex-1 border border-line bg-paper p-5">
                    <h3 className="mb-6 text-lg text-ink">Current Progress</h3>
                    <ProgressBar {...getProgressData(tab.value)} />
                  </div>
                  <div className="min-w-0 flex-1 border border-line bg-paper p-5">
                    <h3 className="mb-4 text-lg text-ink">Historical Trend</h3>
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

        <Panel title="Remarks">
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <p className="text-muted">{modalContent}</p>
      </Modal>
    </PageWrapper>
  );
};

export default Impact;
