import { t } from '../../i18n/index.js';
import React, { useState } from "react";
import PageWrapper from "../components/layout/PageWrapper";
import { usePageTitle } from "../hooks/usePageTitle";
import { Button } from "../components/ui/button";
import { Mail, Download } from "lucide-react";
import { Select, SelectTrigger, SelectContent, SelectItem } from "../components/ui/select";
import { Card } from "../components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table";
import { useToast } from "../hooks/use-toast";
import { downloadFailed } from "../lib/downloadFailed";
import { useData } from "../context/DataContext";
import { regions } from '../data/regionsData';
import { authorityEmails } from '../data/authorities';
import { whaTargets } from '../data/whaTargets';
import { historicalData } from '../data/historicalData';
import { NDHS_URL } from '../../data/ndhs';
import MetricCard from "../components/charts/MetricCard";
import OutputChart from "../components/charts/OutputChart";
import MapLegend from "../components/maps/MapLegend";
import NepalMap from "../components/maps/NepalMap";

const countryFacts = [
  { get label() { return t('population'); }, value: '29,164,578' },
  { get label() { return t('provinces'); }, value: '7' },
  { get label() { return t('districts'); }, value: '77' },
  { get label() { return t('municipalities'); }, value: '293' },
  { get label() { return t('ruralMunicipalities'); }, value: '460' },
  { get label() { return t('totalHouseholds'); }, value: '6,660,841' },
];

const tabs = [
  { value: 'stunting', get label() { return t('stunting'); } },
  { value: 'wasting', get label() { return t('wasting'); } },
  { value: 'anemia', get label() { return t('anemia'); } },
  { value: 'breastfeeding', get label() { return t('breastfeeding'); } },
];

const Panel = ({ title, children, action }) => (
  <section className="border-t border-line pt-8">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl text-green lg:text-2xl">{title}</h2>
      {action}
    </div>
    {children}
  </section>
);

const Fact = ({ label, value }) => (
  <div>
    <p className="text-sm text-muted">{label}</p>
    <p className="mt-1 font-serif text-lg font-semibold text-ink">{value}</p>
  </div>
);

// The province map component takes the province number, not the name.
const RegionVisualization = ({ region }) => {
  // Extract province number from region name if available
  const getProvinceNumber = () => {
    if (region.name.includes('Province')) {
      const match = region.name.match(/Province\s*(\d+)/i);
      return match ? parseInt(match[1]) : 1;
    } else if (region.name === 'Bagmati') {
      return 3;
    } else if (region.name === 'Gandaki') {
      return 4;
    } else if (region.name === 'Lumbini') {
      return 5;
    } else if (region.name === 'Karnali') {
      return 6;
    } else if (region.name === 'Sudurpashchim') {
      return 7;
    }
    return 1; // Default to Province 1 if not found
  };

  return (
    <div className="w-full h-full">
      <NepalMap type="province" province={getProvinceNumber()} />
      <MapLegend />
    </div>
  );
};

// WHA Target Profile
const WhaTargetProfile = ({ indicator }) => {
  const targetData = whaTargets.find(target => target.indicator.toLowerCase() === indicator.toLowerCase());

  // Same series as the Impact page, so both pages show one trend.
  const trendData = historicalData[indicator.toLowerCase()].map(
    ({ year, value }) => ({ name: String(year), value })
  );

  // Move from the current value by the annual rate for each year after 2022.
  // The rate is a drop, except for an indicator whose target is above its current value.
  const direction = targetData.target2030 < targetData.current ? -1 : 1;
  const rises = direction === 1;
  const projectionData = [2022, 2024, 2026, 2028, 2030].map((year) => ({
    name: String(year),
    value: Number((targetData.current + direction * targetData.annualReduction * (year - 2022)).toFixed(1)),
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title={t('currentRate')} value={`${targetData.current}%`} subtitle="Latest measurement" />
        <MetricCard title={t('target2030Alt')} value={`${targetData.target2030}%`} subtitle="WHO target" />
        <MetricCard title={rises ? t('annualIncrease') : t('annualReduction')} value={`${targetData.annualReduction}%`} subtitle="Current rate" />
        <MetricCard title={rises ? t('requiredIncrease') : t('requiredReduction')} value={`${targetData.requiredReduction}%`} subtitle="To meet target" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h3 className="mb-4 text-lg text-ink">{t('historicalTrend')}</h3>
          <div className="h-72">
            <OutputChart
              data={trendData}
              title={t('historicalData')}
              xAxisLabel="Year"
              yAxisLabel="Value (%)"
            />
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="mb-4 text-lg text-ink">{t('projectionTo2030')} ({t('target')}: {targetData.target2030}%)</h3>
          <div className="h-72">
            <OutputChart
              data={projectionData}
              referenceValue={targetData.target2030}
              title={t('projectedData')}
              xAxisLabel="Year"
              yAxisLabel="Value (%)"
            />
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="mb-4 text-lg text-ink">{t('provincialDistribution')}</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('province')}</TableHead>
              <TableHead className="text-right">{t('stunting')}</TableHead>
              <TableHead className="text-right">{t('wasting')}</TableHead>
              <TableHead className="text-right">{t('anemiaInWomen')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {regions.map(({ name, stats }) => (
              <TableRow key={name}>
                <TableCell className="font-medium">{name}</TableCell>
                <TableCell className="text-right">{stats.stunting}</TableCell>
                <TableCell className="text-right">{stats.wasting}</TableCell>
                <TableCell className="text-right">{stats.womenAnemia}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className="mt-4 text-sm text-muted">
          Source:{' '}
          <a href={NDHS_URL} target="_blank" rel="noopener noreferrer" className="text-green underline underline-offset-2 hover:text-deep">
            Nepal Demographic and Health Survey 2022
          </a>
        </p>
      </Card>
    </div>
  );
};

const Profile = () => {
  usePageTitle(t('profile'));
  const data = useData();
  const { toast } = useToast();
  const [selectedRegion, setSelectedRegion] = useState(regions[0]);
  const [activeWhaTab, setActiveWhaTab] = useState("stunting");

  const handleEmailAuthority = (region) => {
    const subject = `Nutrition Program Concerns - ${region}`;
    const body = `Dear Authority,\n\nI would like to bring to your attention the current nutrition indicators for ${region}...`;

    // Open Gmail compose in a new tab
    const to = encodeURIComponent(authorityEmails[region]);
    const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.open(gmailComposeUrl, "_blank");
  };

  const handleDownloadReport = async () => {
    try {
      const { generateReport } = await import('../lib/reportGenerator');
      generateReport(data);
    } catch {
      toast(downloadFailed);
    }
  };

  return (
    <PageWrapper title={t('profile')}>
      <div className="space-y-10">
        <Panel
          title={t('countryProfile')}
          action={
            <Button onClick={handleDownloadReport} className="w-full sm:w-auto">
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('downloadReport')}
            </Button>
          }
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {countryFacts.map(({ label, value }) => (
              <Card key={label} className="p-4">
                <Fact label={label} value={value} />
              </Card>
            ))}
          </div>
        </Panel>

        <Panel title={t('nationalOverview')}>
          <div className="border border-line">
            <NepalMap type="nepal" />
          </div>
          <MapLegend />
        </Panel>

        <Panel title={t('provincialProfile')}>
          <div className="mb-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="w-full sm:w-64">
              <Select onValueChange={(value) => setSelectedRegion(regions.find((r) => r.name === value))}>
                <SelectTrigger className="w-full" aria-label={t('province')}>
                  <span>{selectedRegion.name}</span>
                </SelectTrigger>
                <SelectContent>
                  {regions.map((region) => (
                    <SelectItem key={region.name} value={region.name}>
                      {region.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              onClick={() => handleEmailAuthority(selectedRegion.name)}
            >
              <Mail className="h-4 w-4" aria-hidden="true" /> {t('contactAuthority')}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Card className="p-6 lg:col-span-5">
              <h3 className="mb-4 text-lg text-ink">{selectedRegion.name}</h3>
              <div className="grid grid-cols-2 gap-6">
                <Fact label={t('population')} value={selectedRegion.stats.population} />
                <Fact label={t('districts')} value={selectedRegion.stats.districts} />
                <Fact label={t('stuntingRate')} value={selectedRegion.stats.stunting} />
                <Fact label={t('healthFacilities')} value={selectedRegion.stats.facilities} />
              </div>
            </Card>

            <Card className="p-4 lg:col-span-7">
              <RegionVisualization region={selectedRegion} />
            </Card>
          </div>
        </Panel>

        <Panel title={t('whaTargetProfiles')}>
          <p className="mb-6 text-muted">{t('trackWhaProgress')}</p>
          <Tabs value={activeWhaTab} onValueChange={setActiveWhaTab}>
            <TabsList aria-label={t('indicator')}>
              {tabs.map((tab) => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {tabs.map((tab) => (
              <TabsContent key={tab.value} value={tab.value}>
                <WhaTargetProfile indicator={tab.value} />
              </TabsContent>
            ))}
          </Tabs>
        </Panel>
      </div>
    </PageWrapper>
  );
};

export default Profile;
