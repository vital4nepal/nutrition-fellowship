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
  { key: 'indicator', label: 'Indicator', className: 'w-56 font-medium' },
  { key: 'definition', label: 'Definition', className: 'max-w-md' },
  { key: 'target', label: 'Target', className: 'w-28' },
  { key: 'frequency', label: 'Frequency', className: 'w-28' },
];

const methodColumns = [
  { key: 'point', label: 'Collection Point', className: 'font-medium' },
  { key: 'recording', label: 'Recording Person' },
  { key: 'reporting', label: 'Reporting Person' },
  { key: 'method', label: 'Recording Method' },
];

const maternalData = [
  {
    indicator: "Maternal Nutrition Counselling",
    definition: "Number of visits with pregnant and lactating women up to two years after birth with a counselling session on maternal nutrition divided by the total number of visits",
    target: "70%",
    frequency: "Monthly"
  },
  {
    indicator: "IFA Distribution",
    definition: "Percentage of pregnant women who received 180 IFA tablets during their pregnancy period",
    target: "80%",
    frequency: "Monthly"
  },
  {
    indicator: "Maternal Weight Monitoring",
    definition: "Percentage of pregnant women whose weight was monitored during ANC visits",
    target: "90%",
    frequency: "Monthly"
  }
];

const childData = [
  {
    indicator: "Children Under Five Measured",
    definition: "Number of children under five years whose growth was monitored in the reporting period",
    target: "85%",
    frequency: "Monthly"
  },
  {
    indicator: "Acute Malnutrition Treatment",
    definition: "Number of children with severe acute malnutrition who received appropriate treatment",
    target: "95%",
    frequency: "Monthly"
  },
  {
    indicator: "Growth Monitoring",
    definition: "Percentage of children under 5 years who had their height/length measured",
    target: "80%",
    frequency: "Monthly"
  }
];

const methodsData = [
  {
    point: "Community Clinics",
    recording: "CHCP",
    reporting: "CHCP",
    method: "Maternal Register"
  },
  {
    point: "Home Visits",
    recording: "CHCP",
    reporting: "FWA",
    method: "FW Register"
  },
  {
    point: "Family Welfare Center",
    recording: "FWV",
    reporting: "CHCP",
    method: "Pregnant Mother Register"
  }
];

const abbreviations = [
  [
    ['CHCP', 'Community Health Care Provider'],
    ['FWA', 'Family Welfare Assistant'],
    ['FWV', 'Family Welfare Visitor'],
  ],
  [
    ['ANC', 'Antenatal Care'],
    ['IFA', 'Iron Folic Acid'],
    ['MIS', 'Management Information System'],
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
  usePageTitle('Technical Specifications');
  useEffect(() => {
    // Scroll to top smoothly when component mounts
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <PageWrapper title="Technical Specifications">
      <Tabs defaultValue="maternal" className="w-full">
        <TabsList aria-label="Specification">
          <TabsTrigger value="maternal">Maternal Indicators</TabsTrigger>
          <TabsTrigger value="child">Child Indicators</TabsTrigger>
          <TabsTrigger value="methods">Data Collection Methods</TabsTrigger>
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
            <h2 className="mb-4 text-lg text-ink">Abbreviations</h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-2 md:grid-cols-2">
              {abbreviations.map((group) => (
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
