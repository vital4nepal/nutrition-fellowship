import React from 'react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { Mail, MapPin } from 'lucide-react';

const leadTeam = [
  { name: 'Pragya', role: 'Project Lead' },
  { name: 'Ishan', role: 'Lead Developer' },
  { name: 'Raju', role: 'Advisor' },
];

const devTeam = [
  { name: 'Binam', role: 'Developer' },
  { name: 'Sonu', role: 'Developer' },
];

const whatWeDo = [
  {
    title: 'Data Integration',
    text: "We collect and integrate nutrition data from various sources across Nepal's 77 districts, providing a comprehensive view of the nation's nutritional status.",
  },
  {
    title: 'Analysis & Insights',
    text: 'Our platform analyzes trends, identifies areas of concern, and generates actionable insights to support evidence-based decision making.',
  },
  {
    title: 'Capacity Building',
    text: 'We work with local health authorities to build capacity in data collection, analysis, and utilization for improved nutrition outcomes.',
  },
];

// No photos exist, so the initial stands in. The name below carries the meaning.
const TeamMember = ({ name, role }) => (
  <div className="flex items-center gap-4">
    <div
      aria-hidden="true"
      className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-meadow font-serif text-xl font-semibold text-deep"
    >
      {name.charAt(0)}
    </div>
    <div>
      <h3 className="font-sans font-semibold text-ink">{name}</h3>
      <p className="text-muted">{role}</p>
    </div>
  </div>
);

const Section = ({ title, children }) => (
  <section className="border-t border-line pt-8">
    <h2 className="mb-5 text-xl text-green lg:text-2xl">{title}</h2>
    {children}
  </section>
);

const About = () => {
  usePageTitle('About Us');
  return (
    <PageWrapper title="About Us">
      <div className="max-w-4xl space-y-10">
        <Section title="Our Mission">
          <p className="mb-6 text-muted">
            NutriPulse Nepal is dedicated to improving nutrition outcomes across Nepal through data-driven insights and actionable intelligence. Our mission is to empower policymakers, health workers, and stakeholders with real-time nutrition data to make informed decisions and drive positive change in community health.
          </p>
          <h2 className="mb-3 text-xl text-green lg:text-2xl">Our Vision</h2>
          <p className="text-muted">
            We envision a Nepal where every child and mother has access to optimal nutrition, supported by evidence-based interventions and community-driven initiatives. Through our innovative dashboard, we aim to bridge the gap between data collection and action, fostering a healthier future for all Nepalese citizens.
          </p>
        </Section>

        <Section title="What We Do">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {whatWeDo.map(({ title, text }) => (
              <div key={title} className="border border-line bg-surface p-5">
                <h3 className="mb-2 text-lg text-ink">{title}</h3>
                <p className="text-muted">{text}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Our Team">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {leadTeam.map((member) => (
              <TeamMember key={member.name} {...member} />
            ))}
          </div>

          <h3 className="mb-4 mt-8 text-lg text-ink">Development Team</h3>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {devTeam.map((member) => (
              <TeamMember key={member.name} {...member} />
            ))}
          </div>
        </Section>

        <Section title="Contact Us">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-green" aria-hidden="true" />
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">Email</h3>
                <p className="text-muted">nutfellowship@gmail.com</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-green" aria-hidden="true" />
              <div>
                <h3 className="font-sans text-base font-semibold text-ink">Address</h3>
                <p className="text-muted">Kathmandu, Nepal</p>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </PageWrapper>
  );
};

export default About;
