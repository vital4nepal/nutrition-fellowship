import { t } from '../../i18n/index.js';
import React from 'react';
import { Facebook, Globe, Instagram, Linkedin, Mail, Twitter } from 'lucide-react';
import PageWrapper from '../components/layout/PageWrapper';
import { usePageTitle } from '../hooks/usePageTitle';
import { email, emailHref } from '../../data/site';

const channels = [
  { label: 'Facebook', href: 'https://www.facebook.com/nutfellowship/', Icon: Facebook },
  { label: 'Instagram', href: 'https://www.instagram.com/nutfellowship/', Icon: Instagram },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nutfellowship/', Icon: Linkedin },
  { label: 'X', href: 'https://x.com/nutfellowship', Icon: Twitter },
  { get label() { return t('websiteNutfellowshipCom'); }, href: 'https://nutfellowship.com', Icon: Globe },
];

const linkClass =
  'flex items-center gap-3 min-h-11 text-base text-ink hover:text-green transition-colors';

const Chat = () => {
  usePageTitle(t('chatWithUs'));
  return (
    <PageWrapper title={t('contactUs')}>
      <div className="max-w-xl space-y-6">
        <p className="text-base text-muted">
          {t('chatUnavailable')}
        </p>
        <a href={emailHref} className={linkClass}>
          <Mail className="h-5 w-5 text-green flex-shrink-0" aria-hidden="true" />
          <span className="break-all">{email}</span>
        </a>
        <ul>
          {channels.map(({ label, href, Icon }) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                <Icon className="h-5 w-5 text-green flex-shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </PageWrapper>
  );
};

export default Chat;
