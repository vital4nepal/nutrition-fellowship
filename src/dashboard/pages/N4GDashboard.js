import { t } from '../../i18n/index.js';
import React, { useState } from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Download, ExternalLink, ChevronDown, ChevronUp, FileText, ArrowLeft, X } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar, ResponsiveContainer } from 'recharts';
import { axisLabel, axisTick, chartColors, tooltipStyle } from '../lib/chartColors';

const linkClass = 'text-green underline underline-offset-2 hover:text-deep';

// A pie of the three commitment states. The legend is in the page, next to the chart.
const PieChart = ({ data, colors, size = 150, label }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <g transform={`translate(${size / 2}, ${size / 2})`}>
        {data.map((item, index) => {
          const angle = (item.value / total) * 360;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          currentAngle = endAngle;

          const startRad = (startAngle * Math.PI) / 180;
          const endRad = (endAngle * Math.PI) / 180;

          const x1 = Math.sin(startRad) * (size / 2);
          const y1 = -Math.cos(startRad) * (size / 2);
          const x2 = Math.sin(endRad) * (size / 2);
          const y2 = -Math.cos(endRad) * (size / 2);

          const largeArcFlag = angle > 180 ? 1 : 0;

          const pathData = [
            `M 0 0`,
            `L ${x1} ${y1}`,
            `A ${size / 2} ${size / 2} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            `Z`
          ].join(' ');

          return (
            <path
              key={item.name}
              d={pathData}
              fill={colors[index % colors.length]}
              stroke={chartColors.surface}
              strokeWidth="2"
            />
          );
        })}
      </g>
    </svg>
  );
};

// N4G Commitment data
const commitmentData = {
  total: 32,
  met: 15,
  onTrack: 15,
  notMet: 2,
  themes: [
    {
      name: 'Political and Governance',
      commitments: 5,
      met: 2,
      onTrack: 3,
      notMet: 0
    },
    {
      name: 'Policy',
      commitments: 8,
      met: 4,
      onTrack: 3,
      notMet: 1
    },
    {
      name: 'Financial',
      commitments: 6,
      met: 3,
      onTrack: 2,
      notMet: 1
    },
    {
      name: 'Operational',
      commitments: 7,
      met: 3,
      onTrack: 4,
      notMet: 0
    },
    {
      name: 'Monitoring, Reporting and Research',
      commitments: 6,
      met: 3,
      onTrack: 3,
      notMet: 0
    }
  ]
};

// One color per state. Dark green, light green and orange stay apart in lightness too.
const STATUS_COLORS = {
  Met: chartColors.strong,
  'On Track': chartColors.positive,
  'Not Met': chartColors.negativeStrong,
};
const STATUS_ORDER = ['Met', 'On Track', 'Not Met'];

// Short names so the bar chart labels fit.
const SHORT_NAMES = {
  'Monitoring, Reporting and Research': 'Monitoring and Research',
};

const progressPercent = (theme) => Math.round(((theme.met + theme.onTrack) / theme.commitments) * 100);

const themeSummaries = {
  'Political and Governance': (theme) => (
    <>
      <p>This theme focuses on establishing effective governance structures for nutrition interventions in Nepal. It includes commitments related to high-level coordination mechanisms, policy development, and provincial implementation frameworks.</p>
      <p className="mt-3">Major achievements include the creation of the National Nutrition Council and development of a multi-sector nutrition plan, leading to <span className="font-medium">{progressPercent(theme)}%</span> overall progress.</p>
    </>
  ),
  Financial: (theme) => (
    <>
      <p>This theme addresses the financial aspects of nutrition programming in Nepal. It includes commitments related to budget allocation, nutrition-specific funding codes, and sustainable financing mechanisms.</p>
      <p className="mt-3">Key progress includes a 35% increase in nutrition budget allocation and establishment of dedicated budget codes, resulting in <span className="font-medium">{progressPercent(theme)}%</span> overall progress.</p>
    </>
  ),
  Policy: (theme) => (
    <>
      <p>This theme covers the policy framework necessary for effective nutrition interventions. It includes commitments on food security policy, fortification standards, and regulatory frameworks for nutrition.</p>
      <p className="mt-3">Significant achievements include the National Food Security Policy approval, though challenges remain in implementation. Overall progress stands at <span className="font-medium">{progressPercent(theme)}%</span>.</p>
    </>
  ),
};

const defaultSummary = (theme) => (
  <>
    <p>This theme focuses on {theme.name.toLowerCase()} aspects of nutrition interventions in Nepal. It includes various commitments to improve nutritional outcomes through targeted approaches.</p>
    <p className="mt-3">Overall progress stands at <span className="font-medium">{progressPercent(theme)}%</span> with {theme.met} commitments fully met.</p>
  </>
);

const Swatch = ({ status }) => (
  <span aria-hidden="true" className="h-3 w-3 shrink-0" style={{ backgroundColor: STATUS_COLORS[status] }} />
);

// A section that opens and closes. The button carries the state for screen readers.
const Disclosure = ({ title, open, onToggle, children }) => (
  <Card>
    <h2 className="font-sans">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center justify-between gap-3 px-5 py-3 text-left text-lg font-medium text-ink transition-colors hover:text-green"
      >
        <span className="flex items-center gap-3">
          <FileText className="h-5 w-5 shrink-0 text-green" aria-hidden="true" />
          {title}
        </span>
        {open ? <ChevronUp className="h-5 w-5 shrink-0" aria-hidden="true" /> : <ChevronDown className="h-5 w-5 shrink-0" aria-hidden="true" />}
      </button>
    </h2>
    {open && <div className="space-y-4 border-t border-line p-5 text-ink">{children}</div>}
  </Card>
);

const N4GDashboard = () => {
  usePageTitle(t('trackingNutritionForGrowthN4G'));
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTheme, setSelectedTheme] = useState(null);
  const [expandedSections, setExpandedSections] = useState({
    introduction: false,
    whaTargets: false,
    reviewProcess: false
  });
  const [showPdfViewer, setShowPdfViewer] = useState(false);
  const [pdfUrl, setPdfUrl] = useState('');

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Calculate percentages
  const metPercentage = Math.round((commitmentData.met / commitmentData.total) * 100);
  const onTrackPercentage = Math.round((commitmentData.onTrack / commitmentData.total) * 100);
  const notMetPercentage = Math.round((commitmentData.notMet / commitmentData.total) * 100);

  const statusData = [
    { name: 'Met', value: commitmentData.met },
    { name: 'On Track', value: commitmentData.onTrack },
    { name: 'Not Met', value: commitmentData.notMet }
  ];

  const themesBarData = commitmentData.themes.map(theme => ({
    name: SHORT_NAMES[theme.name] ?? theme.name,
    fullName: theme.name,
    Met: theme.met,
    'On Track': theme.onTrack,
    'Not Met': theme.notMet
  }));

  const handlePrintPDF = () => {
    try {
      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text('Tracking Nutrition for Growth (N4G) commitments of Nepal', 14, 20);

      doc.setFontSize(12);
      doc.text(`Total ${commitmentData.total} commitments`, 14, 30);
      doc.text(`${commitmentData.met} commitments met (${metPercentage}%)`, 14, 36);
      doc.text(`${commitmentData.onTrack} commitments on track (${onTrackPercentage}%)`, 14, 42);
      doc.text(`${commitmentData.notMet} commitments not met (${notMetPercentage}%)`, 14, 48);
      doc.text(`Overall, ${metPercentage}% of Commitments have been met in the past 4 years`, 14, 54);

      const tableData = commitmentData.themes.map(theme => [
        theme.name,
        theme.commitments,
        theme.met,
        theme.onTrack,
        theme.notMet,
        `${progressPercent(theme)}%`
      ]);

      autoTable(doc, {
        head: [['Theme', 'Total', 'Met', 'On Track', 'Not Met', 'Progress']],
        body: tableData,
        startY: 60
      });

      doc.save('N4G_Commitments_Nepal.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const handleOpenPdf = (url) => {
    setPdfUrl(url);
    setShowPdfViewer(true);
  };

  return (
    <PageWrapper>
      <div className="space-y-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="max-w-3xl">
            <h1 className="text-2xl text-green lg:text-3xl">
              Tracking Nutrition for Growth (N4G) commitments of Nepal
            </h1>
            <p className="mt-2 text-muted">
              Interactive tool to visualize progress, challenges and priorities
            </p>
          </div>
          <Button onClick={handlePrintPDF} variant="outline" className="shrink-0">
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('printInPDF')}
          </Button>
        </div>

        {showPdfViewer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t('pdfDocument')}
              tabIndex={-1}
              ref={(node) => node?.focus()}
              onKeyDown={(event) => event.key === 'Escape' && setShowPdfViewer(false)}
              className="flex h-full max-h-[90vh] w-full max-w-5xl flex-col border border-line bg-surface outline-none"
            >
              <div className="flex items-center justify-between border-b border-line pl-4">
                <h3 className="font-sans text-base font-medium">{t('pdfDocument')}</h3>
                <Button variant="ghost" size="icon" onClick={() => setShowPdfViewer(false)} aria-label={t('close')}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex-1 overflow-hidden">
                <iframe src={pdfUrl} className="h-full w-full" title={t('pdfViewer')} />
              </div>
              <div className="flex justify-between gap-3 border-t border-line p-3">
                <Button variant="outline" onClick={() => setShowPdfViewer(false)}>
                  {t('close')}
                </Button>
                <Button variant="outline" onClick={() => window.open(pdfUrl, '_blank')}>
                  {t('openInNewTab')} <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList aria-label={t('n4gSections')}>
            <TabsTrigger value="overview">{t('overview')}</TabsTrigger>
            <TabsTrigger value="themes">{t('commitmentThemes')}</TabsTrigger>
            <TabsTrigger value="resources">{t('resources')}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Disclosure title={t('number1Introduction')} open={expandedSections.introduction} onToggle={() => toggleSection('introduction')}>
              <p>
                The Government of Nepal has committed to the Nutrition for Growth (N4G) Summit 2021,
                Tokyo, pledges to combat prevailing malnutrition in all its forms in Nepal through the
                implementation of the Multi-sector Nutrition Plan (MSNP).
              </p>
              <p>
                This dashboard tracks the progress of 32 commitments across five thematic areas:
                Political and Governance, Policy, Financial, Operational, and Monitoring, Reporting and Research.
              </p>
              <p>
                Malnutrition remains a significant public health challenge in Nepal, with approximately 36% of children under five suffering from stunting and 10% from wasting. The economic cost of malnutrition is estimated at 2-3% of Nepal's GDP annually. Through the N4G commitments, Nepal aims to reduce stunting to below 20% by 2030, reduce anemia in women of reproductive age by 50%, and increase exclusive breastfeeding rates to at least 65%.
              </p>
              <p>
                This dashboard serves as a transparent accountability tool for tracking progress on these commitments. It provides stakeholders, policymakers, and the public with up-to-date information on implementation status, challenges, and achievements across all thematic areas. The data is updated quarterly based on reports from relevant ministries and implementing partners.
              </p>
              <Button variant="outline" onClick={() => handleOpenPdf('http://localhost:8080/docs/n4g-introduction.pdf')}>
                <FileText className="h-4 w-4" aria-hidden="true" />
                Introduction (PDF)
              </Button>
            </Disclosure>

            <Disclosure title="2. World Health Assembly & SDG targets on Nutrition" open={expandedSections.whaTargets} onToggle={() => toggleSection('whaTargets')}>
              <p>
                Nepal has aligned its N4G commitments with the World Health Assembly (WHA) global nutrition targets for 2025 and the Sustainable Development Goals (SDGs) for 2030. These international frameworks provide benchmarks for measuring progress and ensuring alignment with global nutrition priorities.
              </p>
              <h3 className="font-sans text-base font-semibold">WHA Targets (by 2025):</h3>
              <ul className="list-disc space-y-1 pl-5 marker:text-green">
                <li>40% reduction in the number of children under 5 who are stunted</li>
                <li>50% reduction of anemia in women of reproductive age</li>
                <li>30% reduction in low birth weight</li>
                <li>No increase in childhood overweight</li>
                <li>Increase the rate of exclusive breastfeeding in the first 6 months to at least 50%</li>
                <li>Reduce and maintain childhood wasting to less than 5%</li>
              </ul>
              <h3 className="font-sans text-base font-semibold">SDG Targets (by 2030):</h3>
              <ul className="list-disc space-y-1 pl-5 marker:text-green">
                <li>SDG 2.1: End hunger and ensure access to safe, nutritious and sufficient food</li>
                <li>SDG 2.2: End all forms of malnutrition, including stunting and wasting in children under 5</li>
                <li>SDG 3.1: Reduce maternal mortality</li>
                <li>SDG 3.2: End preventable deaths of newborns and children under 5</li>
              </ul>
              <p>
                Nepal's progress toward these targets is monitored through regular national surveys, including the Nepal Demographic and Health Survey (NDHS) and Multiple Indicator Cluster Surveys (MICS). The data from these surveys informs policy adjustments and resource allocation to accelerate progress.
              </p>
              <a
                href="https://www.npc.gov.np"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex min-h-11 items-center gap-1 ${linkClass}`}
              >
                {t('visitNPCWebsite')} <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </Disclosure>

            <Disclosure title={t('number3ReviewProcess')} open={expandedSections.reviewProcess} onToggle={() => toggleSection('reviewProcess')}>
              <p>
                The review process for N4G commitments follows a structured approach to ensure accuracy, transparency, and accountability in tracking progress. The process involves multiple stakeholders and occurs on a quarterly and annual basis.
              </p>
              <h3 className="font-sans text-base font-semibold">Quarterly Review Process:</h3>
              <ol className="list-decimal space-y-2 pl-5 marker:text-green">
                <li><span className="font-medium">Data Collection:</span> Implementing ministries and partners submit progress reports using standardized templates</li>
                <li><span className="font-medium">Data Verification:</span> Technical committee validates submitted data against established indicators</li>
                <li><span className="font-medium">Progress Assessment:</span> Status of each commitment is evaluated as "Met," "On Track," or "Not Met"</li>
                <li><span className="font-medium">Dashboard Update:</span> Verified data is uploaded to this dashboard for public access</li>
              </ol>
              <h3 className="font-sans text-base font-semibold">Annual Review Process:</h3>
              <ol className="list-decimal space-y-2 pl-5 marker:text-green">
                <li><span className="font-medium">Comprehensive Analysis:</span> In-depth review of all commitments and their impact</li>
                <li><span className="font-medium">Stakeholder Consultation:</span> Multi-sectoral meeting to discuss challenges and solutions</li>
                <li><span className="font-medium">Report Publication:</span> Annual progress report published and disseminated</li>
                <li><span className="font-medium">Strategy Adjustment:</span> Implementation strategies revised based on findings</li>
              </ol>
              <p>
                The review process is overseen by the National Planning Commission in coordination with the Ministry of Health and Population. Independent verification is conducted by technical partners to ensure objectivity in assessment. All review findings are made publicly available through this dashboard and official government publications.
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button variant="outline">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  {t('downloadReviewGuidelines')}
                </Button>
                <p className="text-sm text-muted">
                  {t('usefulLinksAlt')} <a href="https://www.npc.gov.np" className={linkClass}>www.npc.gov.np</a>
                </p>
              </div>
            </Disclosure>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="p-5 lg:p-6">
                <h2 className="mb-5 text-xl text-ink">{t('statusOfTheCommitments')}</h2>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="w-full sm:w-3/5">
                    <ul className="mb-4 space-y-2">
                      <li className="flex items-center gap-2">
                        <Swatch status="Met" />
                        <span>{commitmentData.met} commitments met ({metPercentage}%)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Swatch status="On Track" />
                        <span>{commitmentData.onTrack} commitments on track ({onTrackPercentage}%)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Swatch status="Not Met" />
                        <span>{commitmentData.notMet} commitments not met ({notMetPercentage}%)</span>
                      </li>
                    </ul>
                    <div className="space-y-3 text-ink">
                      <p>Overall, {metPercentage}% of Commitments have been met in the past 4 years</p>
                      <p>The Government of Nepal has made significant progress in meeting its Nutrition for Growth (N4G) commitments, with {metPercentage + onTrackPercentage}% of commitments either met or on track.</p>
                    </div>
                  </div>
                  <PieChart
                    data={statusData}
                    colors={STATUS_ORDER.map((status) => STATUS_COLORS[status])}
                    size={200}
                    label={`Status of the ${commitmentData.total} commitments: ${commitmentData.met} met, ${commitmentData.onTrack} on track, ${commitmentData.notMet} not met`}
                  />
                </div>
              </Card>

              <Card className="p-5 lg:p-6">
                <h2 className="mb-5 text-xl text-ink">{t('commitmentThemes')}</h2>
                <div className="h-[380px] w-full">
                  <ResponsiveContainer width="100%" height="100%" minWidth={280} minHeight={300}>
                    <BarChart
                      data={themesBarData}
                      margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
                      barSize={36}
                      layout="vertical"
                    >
                      <CartesianGrid horizontal={false} stroke={chartColors.grid} />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={axisTick}
                        tickLine={false}
                        axisLine={{ stroke: chartColors.text }}
                        height={52}
                        label={{ value: 'Number of commitments', position: 'insideBottom', ...axisLabel }}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={axisTick}
                        tickLine={false}
                        axisLine={false}
                        width={116}
                      />
                      <Tooltip
                        {...tooltipStyle}
                        formatter={(value) => [`${value} commitments`, '']}
                        labelFormatter={(label) => {
                          const theme = themesBarData.find(t => t.name === label);
                          return theme ? theme.fullName : label;
                        }}
                      />
                      <Legend wrapperStyle={{ paddingTop: 8, fontSize: 15 }} />
                      {STATUS_ORDER.map((status) => (
                        <Bar key={status} dataKey={status} stackId="a" fill={STATUS_COLORS[status]} name={status} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="themes">
            {selectedTheme ? (
              <Card className="p-5 lg:p-6">
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <Button variant="outline" onClick={() => setSelectedTheme(null)}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    {t('back')}
                  </Button>
                  <h2 className="text-xl text-ink">{t('themeDetails')} <span className="text-green">{selectedTheme}</span></h2>
                </div>

                {commitmentData.themes.filter(t => t.name === selectedTheme).map((theme) => (
                  <div key={theme.name} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="border border-line bg-paper p-4">
                      <h3 className="mb-3 border-b border-line pb-2 font-sans text-base font-semibold">{t('summary')}</h3>
                      <dl className="mb-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                        <dt className="font-medium text-muted">{t('total')}</dt>
                        <dd className="text-right">{theme.commitments} {t('commitments')}</dd>
                        <dt className="font-medium text-muted">{t('status')}</dt>
                        <dd className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
                          <span className="inline-flex items-center gap-1"><Swatch status="Met" />{theme.met} {t('met')}</span>
                          <span className="inline-flex items-center gap-1"><Swatch status="On Track" />{theme.onTrack} {t('onTrackAlt')}</span>
                          <span className="inline-flex items-center gap-1"><Swatch status="Not Met" />{theme.notMet} {t('notMet')}</span>
                        </dd>
                      </dl>

                      {theme.name === 'Political and Governance' && (
                        <p className="mb-4 border-t border-line pt-3">
                          <span className="font-medium text-muted">{t('goal')} </span>
                          Strengthen the mechanism for improved nutrition governance and accountability from 2022 to 2030
                        </p>
                      )}

                      <div className="border-t border-line pt-3 text-muted">
                        {(themeSummaries[theme.name] ?? defaultSummary)(theme)}
                      </div>
                    </div>

                    <div className="flex flex-col border border-line bg-paper p-4">
                      <h3 className="mb-3 border-b border-line pb-2 font-sans text-base font-semibold">{t('statusBreakdown')}</h3>
                      <div className="flex flex-1 items-center justify-center py-3">
                        <PieChart
                          data={[
                            { name: 'Met', value: theme.met },
                            { name: 'On Track', value: theme.onTrack },
                            { name: 'Not Met', value: theme.notMet }
                          ]}
                          colors={STATUS_ORDER.map((status) => STATUS_COLORS[status])}
                          size={150}
                          label={`${theme.name}: ${theme.met} met, ${theme.onTrack} on track, ${theme.notMet} not met`}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                        {[
                          ['Met', theme.met],
                          ['On Track', theme.onTrack],
                          ['Not Met', theme.notMet],
                        ].map(([status, count]) => (
                          <div key={status}>
                            <div className="mb-1 flex items-center justify-center gap-1">
                              <Swatch status={status} />
                              <span className="text-sm font-medium">{status}</span>
                            </div>
                            <span>{Math.round((count / theme.commitments) * 100)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </Card>
            ) : (
              <Card className="p-5 lg:p-6">
                <h2 className="mb-5 text-xl text-ink">{t('commitmentThemes')}</h2>
                <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {commitmentData.themes.map((theme, index) => {
                    const progress = progressPercent(theme);
                    return (
                      <li key={theme.name}>
                        <button
                          type="button"
                          onClick={() => setSelectedTheme(theme.name)}
                          className="flex h-full w-full flex-col border border-line bg-surface p-4 text-left transition-colors hover:border-green"
                        >
                          <span className="font-serif text-lg font-semibold text-ink">{index + 1}. {theme.name}</span>
                          <span className="mt-1 text-muted">
                            {theme.commitments} commitments ({theme.met} met, {theme.onTrack} on track, {theme.notMet} not met)
                          </span>
                          {theme.name === 'Political and Governance' && (
                            <span className="mt-1 text-muted">
                              <span className="font-medium">{t('goal')}</span> Strengthen the mechanism for improved nutrition governance and accountability from 2022 to 2030
                            </span>
                          )}
                          <span className="mt-3 flex justify-between text-sm text-muted">
                            <span>Progress</span>
                            <span>{progress}%</span>
                          </span>
                          <span className="mt-1 flex h-3 w-full border border-line bg-paper">
                            <span className="h-full" style={{ width: `${(theme.met / theme.commitments) * 100}%`, backgroundColor: STATUS_COLORS.Met }} />
                            <span className="h-full" style={{ width: `${(theme.onTrack / theme.commitments) * 100}%`, backgroundColor: STATUS_COLORS['On Track'] }} />
                          </span>
                          <span className="mt-3 font-medium text-green underline underline-offset-2">{t('viewDetails')}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="resources">
            <Card className="p-5 lg:p-6">
              <h2 className="mb-5 text-xl text-ink">{t('usefulResources')}</h2>
              <div className="space-y-6">
                <div>
                  <h3 className="mb-2 font-sans text-base font-semibold">{t('documentsAlt')}</h3>
                  <ul>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      <button
                        type="button"
                        onClick={() => handleOpenPdf('http://localhost:8080/docs/n4g-introduction.pdf')}
                        className={`min-h-11 text-left ${linkClass}`}
                      >
                        {t('introduction')}
                      </button>
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      <a href="#" className={`flex min-h-11 items-center ${linkClass}`}>
                        {t('technicalSpecifications')}
                      </a>
                    </li>
                    <li className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                      <a href="#" className={`flex min-h-11 items-center ${linkClass}`}>
                        {t('methodologyGuide')}
                      </a>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="mb-2 font-sans text-base font-semibold">{t('governmentResources')}</h3>
                  <ul>
                    <li>
                      <a
                        href="https://www.npc.gov.np"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-11 items-center ${linkClass}`}
                      >
                        {t('nationalPlanningCommission')}
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://mohp.gov.np"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-11 items-center ${linkClass}`}
                      >
                        {t('ministryOfHealthAndPopulation')}
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 font-sans text-base font-semibold">{t('internationalStandardsTargets')}</h3>
                  <ul>
                    <li>
                      <a
                        href="https://www.who.int/initiatives/nutrition-for-growth"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-11 items-center ${linkClass}`}
                      >
                        {t('worldHealthAssemblySDGTargetsOnNutrition')}
                      </a>
                    </li>
                    <li>
                      <a
                        href="https://nutritionforgrowth.org/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-11 items-center ${linkClass}`}
                      >
                        {t('nutritionForGrowthN4GSummit')}
                      </a>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 font-sans text-base font-semibold">{t('contactInformation')}</h3>
                  <p>
                    {t('forMoreInformationPleaseContact')} <a href="mailto:nutrifellowship@nutrifellowship.com" className={linkClass}>nutrifellowship@nutrifellowship.com</a>
                  </p>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PageWrapper>
  );
};

export default N4GDashboard;
