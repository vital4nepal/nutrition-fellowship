import { t } from '../../i18n/index.js';
import React, { useEffect } from 'react';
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

const indicatorColumns = [
  { key: 'indicator', get label() { return t('indicator'); }, className: 'w-56 font-medium' },
  { key: 'definition', get label() { return t('definition'); }, className: 'max-w-md' },
  { key: 'target', get label() { return t('target'); }, className: 'w-28' },
  { key: 'frequency', get label() { return t('frequency'); }, className: 'w-28' },
];

const methodColumns = [
  { key: 'point', get label() { return t('collectionPoint'); }, className: 'font-medium' },
  { key: 'recording', get label() { return t('recordingPerson'); } },
  { key: 'reporting', get label() { return t('reportingPerson'); } },
  { key: 'method', get label() { return t('recordingMethod'); } },
];

const maternalData = [
  {
    get indicator() { return t('maternalNutritionCounselling'); },
    get definition() { return t('numberOfVisitsWithPregnant'); },
    target: "70%",
    get frequency() { return t('monthly'); }
  },
  {
    get indicator() { return t('ifaDistribution'); },
    get definition() { return t('percentageOfPregnantWomenWho'); },
    target: "80%",
    get frequency() { return t('monthly'); }
  },
  {
    get indicator() { return t('maternalWeightMonitoring'); },
    get definition() { return t('percentageOfPregnantWomenWhose'); },
    target: "90%",
    get frequency() { return t('monthly'); }
  }
];

const childData = [
  {
    get indicator() { return t('childrenUnderFiveMeasured'); },
    get definition() { return t('numberOfChildrenUnderFive'); },
    target: "85%",
    get frequency() { return t('monthly'); }
  },
  {
    get indicator() { return t('acuteMalnutritionTreatment'); },
    get definition() { return t('numberOfChildrenWithSevere'); },
    target: "95%",
    get frequency() { return t('monthly'); }
  },
  {
    get indicator() { return t('growthMonitoring'); },
    get definition() { return t('percentageOfChildrenUnder5'); },
    target: "80%",
    get frequency() { return t('monthly'); }
  }
];

const methodsData = [
  {
    get point() { return t('communityClinics'); },
    recording: "CHCP",
    reporting: "CHCP",
    get method() { return t('maternalRegister'); }
  },
  {
    get point() { return t('homeVisits'); },
    recording: "CHCP",
    reporting: "FWA",
    get method() { return t('fwRegister'); }
  },
  {
    get point() { return t('familyWelfareCenter'); },
    recording: "FWV",
    reporting: "CHCP",
    get method() { return t('pregnantMotherRegister'); }
  }
];

const abbreviations = () => [
  [
    ['CHCP', t('communityHealthCareProvider')],
    ['FWA', t('familyWelfareAssistant')],
    ['FWV', t('familyWelfareVisitor')],
  ],
  [
    ['ANC', t('antenatalCare')],
    ['IFA', t('ironFolicAcid')],
    ['MIS', t('managementInformationSystem')],
  ],
];

// A table from the medium width up. On a phone each row becomes a card with its own labels.
const SpecTable = ({ columns, rows }) => {
  const [first, ...rest] = columns;
  return (
    <>
      <div className="hidden border border-line bg-surface md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map(({ key, label }) => (
                <TableHead key={key}>{label}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row[first.key]}>
                {columns.map(({ key, className }) => (
                  <TableCell key={key} className={className}>{row[key]}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="space-y-4 md:hidden">
        {rows.map((row) => (
          <li key={row[first.key]} className="space-y-2 border border-line bg-surface p-4">
            <h3 className="font-sans text-base font-semibold text-ink">{row[first.key]}</h3>
            <dl className="space-y-2">
              {rest.map(({ key, label }) => (
                <div key={key}>
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="text-ink">{row[key]}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
};

const TechnicalSpecs = () => {
  usePageTitle(t('technicalSpecifications'));
  useEffect(() => {
    // Scroll to top smoothly when component mounts
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <PageWrapper title={t('technicalSpecifications')}>
      <Tabs defaultValue="maternal" className="w-full">
        <TabsList aria-label={t('specification')}>
          <TabsTrigger value="maternal">{t('maternalIndicators')}</TabsTrigger>
          <TabsTrigger value="child">{t('childIndicators')}</TabsTrigger>
          <TabsTrigger value="methods">{t('dataCollectionMethods')}</TabsTrigger>
        </TabsList>

        <TabsContent value="maternal">
          <SpecTable columns={indicatorColumns} rows={maternalData} />
        </TabsContent>

        <TabsContent value="child">
          <SpecTable columns={indicatorColumns} rows={childData} />
        </TabsContent>

        <TabsContent value="methods" className="space-y-8">
          <SpecTable columns={methodColumns} rows={methodsData} />
          <section className="border border-line bg-surface p-5 lg:p-6">
            <h2 className="mb-4 text-lg text-ink">{t('abbreviations')}</h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
              {abbreviations().map((group) => (
                <div key={group[0][0]} className="space-y-2">
                  {group.map(([short, long]) => (
                    <p key={short}>
                      <span className="font-medium">{short}:</span> {long}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </TabsContent>
      </Tabs>
    </PageWrapper>
  );
};

export default TechnicalSpecs;
